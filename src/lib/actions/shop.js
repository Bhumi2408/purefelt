"use server";

import { refreshStore } from "../refresh";
import { after } from "next/server";
import { collection, newId } from "../db";
import { clientIp, getCustomer, rateLimit } from "../auth";
import { createOrder, markPaid, priceCart, releaseOrder, setStatus } from "../orders";
import { createRazorpayOrder, publicKey, verifyPayment } from "../razorpay";
import { sendContact, sendOrderPlaced } from "../mail";
import { getProductsBySlugs, toCard } from "../products";
import { INDIAN_STATES } from "../format";
import { email, int, phone, pincode, str } from "../validate";

const BUSY = { error: "Too many attempts. Please wait a few minutes and try again." };

export async function quoteBag(items, coupon, payment) {
  return priceCart(items, { coupon: str(coupon, 40), payment: str(payment, 10) });
}

function readAddress(a = {}) {
  const address = {
    name: str(a.name, 80), email: email(a.email), phone: phone(a.phone), line1: str(a.line1, 160), line2: str(a.line2, 160),
    city: str(a.city, 60), state: INDIAN_STATES.includes(a.state) ? a.state : "", pincode: pincode(a.pincode),
  };
  const errors = {};
  if (address.name.length < 2) errors.name = "Enter your full name";
  if (!address.email) errors.email = "Enter a valid email address";
  if (!address.phone) errors.phone = "Enter a 10-digit mobile number";
  if (address.line1.length < 4) errors.line1 = "Enter your house number and street";
  if (!address.city) errors.city = "Enter your city";
  if (!address.state) errors.state = "Choose your state";
  if (!address.pincode) errors.pincode = "Enter a 6-digit PIN code";
  return { address, errors };
}

export async function placeOrder(input) {
  if (!(await rateLimit(`order:${await clientIp()}`, 15, 600))) return BUSY;
  const { address, errors } = readAddress(input?.address);
  if (Object.keys(errors).length) return { error: "Please check the highlighted fields.", errors };
  const payment = input.payment === "online" ? "online" : "cod";
  const customer = await getCustomer();
  const result = await createOrder({
    items: input.items, coupon: str(input.coupon, 40), payment, address, customerId: customer?._id,
    note: str(input.note, 500), expectedTotal: Number(input.expectedTotal),
  });
  if (result.error) return result;
  const { order } = result;

  if (customer) {
    await (await collection("customers")).updateOne({ _id: customer._id }, { $set: { address } });
  }
  refreshStore();
  const reply = { number: order.number, key: order.key };
  if (payment === "cod") {
    after(() => sendOrderPlaced(order));
    return reply;
  }

  try {
    const rzp = await createRazorpayOrder(order);
    await (await collection("orders")).updateOne({ _id: order._id }, { $set: { razorpay: { orderId: rzp.id } } });
    return { ...reply, razorpay: { key: publicKey(), orderId: rzp.id, amount: rzp.amount } };
  } catch (error) {
    console.error(error);
    await setStatus(order._id, "cancelled", "Online payment could not be started");
    return { error: "We could not start the online payment. Please try again or choose another method." };
  }
}

export async function confirmPayment(input) {
  const orderId = str(input?.razorpay_order_id, 60);
  const paymentId = str(input?.razorpay_payment_id, 60);
  if (!verifyPayment(orderId, paymentId, str(input?.razorpay_signature, 200))) {
    return { error: "We could not verify this payment. If money was deducted, please contact us with your order number." };
  }
  const { order, first } = await markPaid(orderId, paymentId);
  if (first) after(() => sendOrderPlaced(order));
  return { ok: true };
}

/** The customer closed the payment window. The key proves the order is theirs. */
export async function abandonPayment(number, key) {
  const order = await (await collection("orders")).findOne({ number: str(number, 20), key: str(key, 60), status: "pending_payment" });
  if (!order) return;
  await setStatus(order._id, "cancelled", "Payment window closed", ["pending_payment"]);
  await releaseOrder(order._id);
  refreshStore();
}

export async function findOrder(_prev, form) {
  const mail = email(form.get("email"));
  if (!(await rateLimit(`track:${await clientIp()}`, 20, 600))) return BUSY;
  const order = mail && (await (await collection("orders")).findOne({ number: str(form.get("number"), 20).toUpperCase(), email: mail }));
  if (!order) return { error: "We could not find an order with that number and email. Please check both and try again." };
  return { url: `/order/${order.number}?key=${order.key}` };
}

export async function subscribe(_prev, form) {
  const mail = email(form.get("email"));
  if (!mail) return { error: "Enter a valid email address." };
  if (!(await rateLimit(`sub:${await clientIp()}`, 10, 3600))) return BUSY;
  await (await collection("subscribers")).updateOne({ email: mail }, { $setOnInsert: { _id: newId(), createdAt: new Date() } }, { upsert: true });
  return { ok: true };
}

export async function sendMessage(_prev, form) {
  // A hidden field that people never see. Only bots fill it in.
  if (str(form.get("website"))) return { ok: true };
  const message = {
    name: str(form.get("name"), 80), email: email(form.get("email")), phone: str(form.get("phone"), 20),
    subject: str(form.get("subject"), 120), message: str(form.get("message"), 4000),
  };
  if (!message.name || !message.email || message.message.length < 5) {
    return { error: "Please add your name, a valid email address and a message.", values: message };
  }
  if (!(await rateLimit(`msg:${await clientIp()}`, 5, 3600))) return { ...BUSY, values: message };
  await (await collection("messages")).insertOne({ _id: newId(), ...message, read: false, createdAt: new Date() });
  after(() => sendContact(message));
  return { ok: true };
}

export async function submitReview(_prev, form) {
  const productId = str(form.get("productId"), 40);
  const values = { name: str(form.get("name"), 60), title: str(form.get("title"), 100), text: str(form.get("text"), 2000), rating: int(form.get("rating"), 0, 5) };
  if (!values.rating) return { error: "Please choose a star rating.", values };
  if (!values.name || values.text.length < 5) return { error: "Please add your name and a few words.", values };
  if (!(await rateLimit(`review:${await clientIp()}`, 5, 3600))) return { ...BUSY, values };
  if (!(await (await collection("products")).findOne({ _id: productId, status: "active" }))) return { error: "This product is no longer available.", values };
  const customer = await getCustomer();
  const bought = customer && (await (await collection("orders")).findOne({ customerId: customer._id, status: "delivered", "lines.productId": productId }));
  await (await collection("reviews")).insertOne({
    _id: newId(), productId, ...values, customerId: customer?._id || null, verified: Boolean(bought), status: "pending", createdAt: new Date(),
  });
  return { ok: true };
}

export async function getCards(slugs) {
  const list = Array.isArray(slugs) ? slugs.slice(0, 60).map((s) => str(s, 100)) : [];
  return (await getProductsBySlugs(list)).map(toCard);
}

export async function saveWishlist(slugs) {
  const customer = await getCustomer();
  if (!customer || !Array.isArray(slugs)) return;
  await (await collection("customers")).updateOne({ _id: customer._id }, { $set: { wishlist: slugs.slice(0, 60).map((s) => str(s, 100)) } });
}
