import "server-only";
import { randomBytes } from "node:crypto";
import { collection, newId } from "./db";
import { getSettings } from "./content";
import { round2 } from "./format";
import { int, str } from "./validate";
import { onlineReady } from "./razorpay";

const HOLD_MINUTES = 30;

/** Finds a coupon and works out its discount, or explains why it does not apply. */
async function applyCoupon(codeInput, subtotal) {
  const code = str(codeInput, 40).toUpperCase();
  if (!code) return { discount: 0 };
  const c = await (await collection("coupons")).findOne({ code });
  if (!c || !c.active) return { discount: 0, error: "This code is not valid." };
  if (c.expiresAt && new Date(c.expiresAt) < new Date()) return { discount: 0, error: "This code has expired." };
  if (c.usageLimit && c.used >= c.usageLimit) return { discount: 0, error: "This code has been fully used." };
  if (c.minOrder && subtotal < c.minOrder) return { discount: 0, error: `Add items worth ₹${c.minOrder} or more to use this code.` };
  let discount = c.type === "percent" ? (subtotal * c.value) / 100 : c.value;
  if (c.type === "percent" && c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
  return { code, discount: round2(Math.min(discount, subtotal)) };
}

/**
 * Prices a bag from the database. Prices sent by the browser are never used:
 * it only tells us which variant and how many.
 */
export async function priceCart(items, { coupon, payment } = {}) {
  const wanted = new Map();
  for (const i of Array.isArray(items) ? items.slice(0, 40) : []) {
    const key = `${str(i?.productId, 40)}|${str(i?.variantId, 40)}`;
    wanted.set(key, Math.min(20, (wanted.get(key) || 0) + int(i?.qty, 0, 20)));
  }
  const ids = [...new Set([...wanted.keys()].map((k) => k.split("|")[0]))];
  const products = await (await collection("products")).find({ _id: { $in: ids }, status: "active" }).toArray();

  const lines = [];
  let changed = false;
  for (const [key, qtyWanted] of wanted) {
    const [productId, variantId] = key.split("|");
    const product = products.find((p) => p._id === productId);
    const variant = product?.variants.find((v) => v.id === variantId);
    const qty = Math.min(qtyWanted, Math.max(0, variant?.stock || 0));
    if (qty !== qtyWanted) changed = true;
    if (!qty) continue;
    lines.push({
      productId, variantId, qty,
      name: product.name, slug: product.slug, subtitle: product.subtitle || "", variant: variant.label, sku: variant.sku || "",
      image: product.images?.[0] || { src: "", alt: product.name },
      price: variant.price, compareAt: variant.compareAt || 0, stock: variant.stock, total: round2(variant.price * qty),
    });
  }

  const s = await getSettings();
  const subtotal = round2(lines.reduce((sum, l) => sum + l.total, 0));
  const c = await applyCoupon(coupon, subtotal);
  const afterDiscount = subtotal - c.discount;
  const shipping = !lines.length || !s.shippingFee || (s.freeShippingAbove && afterDiscount >= s.freeShippingAbove) ? 0 : s.shippingFee;
  const codFee = payment === "cod" && lines.length ? s.codFee || 0 : 0;
  const total = round2(afterDiscount + shipping + codFee);
  return {
    lines, subtotal, discount: c.discount, coupon: c.code || "", couponError: c.error || "",
    shipping, codFee, total, changed,
    freeShippingAbove: s.shippingFee ? s.freeShippingAbove : 0,
    methods: {
      cod: Boolean(s.codEnabled && (!s.codMaxOrder || total <= s.codMaxOrder)),
      online: Boolean(s.onlineEnabled && onlineReady() && total >= 1),
    },
  };
}

/** Takes stock for every line, or for none of them. */
async function reserveStock(lines) {
  const products = await collection("products");
  const taken = [];
  for (const l of lines) {
    const r = await products.updateOne(
      { _id: l.productId, variants: { $elemMatch: { id: l.variantId, stock: { $gte: l.qty } } } },
      { $inc: { "variants.$.stock": -l.qty, sold: l.qty } }
    );
    if (!r.modifiedCount) {
      await returnStock(taken);
      return false;
    }
    taken.push(l);
  }
  return true;
}

async function returnStock(lines) {
  const products = await collection("products");
  for (const l of lines) {
    await products.updateOne({ _id: l.productId, "variants.id": l.variantId }, { $inc: { "variants.$.stock": l.qty, sold: -l.qty } });
  }
}

/** Claims one use of a coupon without letting it go past its limit. */
async function claimCoupon(code) {
  const r = await (await collection("coupons")).updateOne(
    { code, active: true, $or: [{ usageLimit: { $in: [0, null] } }, { $expr: { $lt: ["$used", "$usageLimit"] } }] },
    { $inc: { used: 1 } }
  );
  return r.modifiedCount === 1;
}

export async function createOrder({ items, coupon, payment, address, customerId, note, expectedTotal }) {
  await releaseExpiredOrders();
  const cart = await priceCart(items, { coupon, payment });
  if (!cart.lines.length) return { error: "Your bag is empty, or these items have sold out." };
  if (cart.couponError) return { error: cart.couponError };
  if (cart.changed || round2(expectedTotal) !== cart.total) {
    return { error: "Prices or stock changed while you were checking out. Please review the updated total and try again.", refresh: true };
  }
  if (!cart.methods[payment]) return { error: "This payment method is not available. Please choose another." };

  if (!(await reserveStock(cart.lines))) return { error: "One of your items just sold out. Please review your bag.", refresh: true };
  if (cart.coupon && !(await claimCoupon(cart.coupon))) {
    await returnStock(cart.lines);
    return { error: "This code has been fully used.", refresh: true };
  }

  const now = new Date();
  const status = payment === "cod" ? "placed" : "pending_payment";
  const order = {
    _id: newId(),
    number: "PF" + randomBytes(4).toString("hex").toUpperCase(),
    key: randomBytes(18).toString("base64url"),
    customerId: customerId || null,
    email: address.email, phone: address.phone, address, note,
    lines: cart.lines.map(({ stock: _stock, ...l }) => l),
    subtotal: cart.subtotal, discount: cart.discount, coupon: cart.coupon, shipping: cart.shipping, codFee: cart.codFee, total: cart.total,
    payment, paymentStatus: "pending", status, stockHeld: true,
    timeline: [{ status, at: now }],
    createdAt: now, updatedAt: now,
  };
  await (await collection("orders")).insertOne(order);
  return { order };
}

/** Returns stock and the coupon use for an order. Safe to call more than once. */
export async function releaseOrder(orderId) {
  const order = await (await collection("orders")).findOneAndUpdate({ _id: orderId, stockHeld: true }, { $set: { stockHeld: false } });
  if (!order) return;
  await returnStock(order.lines);
  if (order.coupon) await (await collection("coupons")).updateOne({ code: order.coupon, used: { $gt: 0 } }, { $inc: { used: -1 } });
}

export async function setStatus(orderId, status, note = "", from, { restock = true } = {}) {
  const now = new Date();
  const order = await (await collection("orders")).findOneAndUpdate(
    { _id: orderId, status: from ? { $in: from } : { $ne: status } },
    { $set: { status, updatedAt: now }, $push: { timeline: { status, at: now, note } } },
    { returnDocument: "after" }
  );
  if (order && restock && ["cancelled", "returned"].includes(status)) await releaseOrder(orderId);
  return order;
}

/** Cancels unpaid online orders whose stock hold has run out. */
export async function releaseExpiredOrders() {
  const cutoff = new Date(Date.now() - HOLD_MINUTES * 60e3);
  const stale = await (await collection("orders"))
    .find({ status: "pending_payment", createdAt: { $lt: cutoff } }, { projection: { _id: 1 } })
    .limit(50)
    .toArray();
  for (const o of stale) await setStatus(o._id, "cancelled", "Payment was not completed", ["pending_payment"]);
}

/**
 * Records a verified online payment. Called from both the browser callback and
 * the Razorpay webhook, so only the first call has any effect.
 */
export async function markPaid(razorpayOrderId, paymentId) {
  const orders = await collection("orders");
  const now = new Date();
  const before = await orders.findOneAndUpdate(
    { "razorpay.orderId": razorpayOrderId, paymentStatus: "pending" },
    { $set: { paymentStatus: "paid", "razorpay.paymentId": paymentId, paidAt: now, updatedAt: now } }
  );
  if (!before) return { order: await orders.findOne({ "razorpay.orderId": razorpayOrderId }), first: false };

  // The hold may have lapsed before the payment came through. Take the stock back if it is still there.
  let warning = "";
  if (!before.stockHeld) {
    if (await reserveStock(before.lines)) await orders.updateOne({ _id: before._id }, { $set: { stockHeld: true } });
    else warning = "Paid after the stock hold ended and an item has since sold out. Restock or refund.";
  }
  const order = await orders.findOneAndUpdate(
    { _id: before._id },
    { $set: { status: "placed", warning }, $push: { timeline: { status: "placed", at: now, note: "Payment received" } } },
    { returnDocument: "after" }
  );
  return { order, first: true };
}
