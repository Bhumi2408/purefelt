"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { refreshStore } from "../refresh";
import { redirect } from "next/navigation";
import { GridFSBucket, ObjectId } from "mongodb";
import { collection, getDb, newId } from "../db";
import { clientIp, createSession, endAllSessions, endSession, rateLimit, requireAdmin, sha256 } from "../auth";
import { hashPassword, verifyPassword } from "../password";
import { CATEGORIES, FAMILIES, PAGES, SEO_FIELDS, normalizeFields, normalizePage, safeUrl } from "../content-schema";
import { DEFAULT_SETTINGS } from "../settings-schema";
import { getSettings } from "../content";
import { cleanHtml } from "../html";
import { ORDER_STATUSES, slugify, statusLabel } from "../format";
import { setStatus } from "../orders";
import { sendOrderUpdate } from "../mail";
import { refreshRating } from "../products";
import { email, escapeRegex, int, money, str } from "../validate";

/** Rebuilds every public page, so a saved change is live on the next visit. */
const refreshSite = refreshStore;
const image = (v) => ({ src: safeUrl(v?.src), alt: str(v?.alt, 300), ...(v?.cover === true && { cover: true }) });

/* ---------- Sign in and team ---------- */

export async function adminLogin(_prev, form) {
  const mail = str(form.get("email"), 200).toLowerCase();
  if (!(await rateLimit(`admin:${await clientIp()}`, 10, 900))) return { error: "Too many attempts. Please wait 15 minutes.", email: mail };
  const admin = await (await collection("admins")).findOne({ email: mail });
  const password = form.get("password");
  if (!(await verifyPassword(typeof password === "string" ? password.slice(0, 200) : "", admin?.password))) {
    return { error: "That email and password do not match.", email: mail };
  }
  await createSession("admin", admin._id);
  redirect("/admin");
}

export async function adminLogout() {
  await endSession("admin");
  redirect("/admin/login");
}

export async function changeAdminPassword(data) {
  const me = await requireAdmin();
  if (!(await rateLimit(`adminpw:${me._id}`, 8, 900))) return { error: "Too many attempts. Please wait 15 minutes." };
  const admins = await collection("admins");
  const { password } = await admins.findOne({ _id: me._id });
  if (!(await verifyPassword(String(data?.current || "").slice(0, 200), password))) return { error: "Your current password is not correct." };
  const next = String(data?.next || "").slice(0, 200);
  if (next.length < 10) return { error: "Use at least 10 characters." };
  await admins.updateOne({ _id: me._id }, { $set: { password: await hashPassword(next) } });
  await endAllSessions("admin", me._id);
  await createSession("admin", me._id);
  return { ok: "Password changed." };
}

export async function addAdmin(data) {
  await requireAdmin("owner");
  const mail = email(data?.email);
  const name = str(data?.name, 80);
  const password = String(data?.password || "").slice(0, 200);
  if (!mail || !name) return { error: "Add a name and a valid email address." };
  if (password.length < 10) return { error: "Use at least 10 characters for the password." };
  try {
    await (await collection("admins")).insertOne({ _id: newId(), name, email: mail, role: data.role === "owner" ? "owner" : "staff", password: await hashPassword(password), createdAt: new Date() });
  } catch (error) {
    if (error.code === 11000) return { error: "Someone on the team already uses this email." };
    throw error;
  }
  revalidatePath("/admin/team");
  return { ok: "Team member added." };
}

export async function removeAdmin(id) {
  const me = await requireAdmin("owner");
  if (id === me._id) return { error: "You cannot remove yourself." };
  await (await collection("admins")).deleteOne({ _id: str(id, 40) });
  await endAllSessions("admin", str(id, 40));
  revalidatePath("/admin/team");
  return { ok: "Removed." };
}

/* ---------- Content ---------- */

export async function saveContent(page, data) {
  await requireAdmin();
  if (!Object.hasOwn(PAGES, String(page))) return { error: "Unknown page." };
  const clean = normalizePage(page, data);
  await (await collection("content")).updateOne({ _id: page }, { $set: { data: clean, updatedAt: new Date() } }, { upsert: true });
  refreshSite();
  return { ok: "Saved. Your changes are live.", data: clean };
}

/* ---------- Products ---------- */

export async function saveProduct(data) {
  await requireAdmin();
  const products = await collection("products");
  const id = str(data?._id, 40);
  const existing = id ? await products.findOne({ _id: id }) : null;
  if (id && !existing) return { error: "This product was deleted." };

  const name = str(data.name, 120);
  const slug = slugify(data.slug || name);
  if (!name || !slug) return { error: "Give the product a name." };
  const variants = (Array.isArray(data.variants) ? data.variants : []).slice(0, 20).map((v) => {
    const current = existing?.variants.find((x) => x.id === v.id);
    // Orders may have come in while this form was open, so apply the change in stock rather than the raw number.
    const stock = current ? Math.max(0, current.stock + int(v.stock) - int(v.loadedStock ?? current.stock)) : int(v.stock);
    return { id: current ? current.id : newId(), label: str(v.label, 60), price: money(v.price), compareAt: money(v.compareAt), stock, sku: str(v.sku, 60) };
  });
  if (!variants.length || variants.some((v) => !v.label)) return { error: "Add at least one size, and give every size a label." };
  const status = data.status === "active" ? "active" : "draft";
  if (status === "active" && variants.some((v) => v.price <= 0)) return { error: "Set a price for every size before publishing." };
  if (await products.findOne({ slug, _id: { $ne: id } })) return { error: `Another product already uses the address /product/${slug}.` };

  const pick = (list, v) => (list.some((o) => o.value === v) ? v : "");
  const doc = {
    name, slug, status, variants,
    type: data.type === "set" ? "set" : "perfume",
    subtitle: str(data.subtitle, 120), short: str(data.short, 600), description: cleanHtml(data.description),
    category: pick(CATEGORIES, data.category), family: pick(FAMILIES, data.family), badge: str(data.badge, 30), sort: int(data.sort, 0, 9999),
    tags: (Array.isArray(data.tags) ? data.tags : str(data.tags, 600).split(",")).map((t) => str(t, 40).toLowerCase()).filter(Boolean).slice(0, 30),
    images: (Array.isArray(data.images) ? data.images : []).map(image).filter((i) => i.src).slice(0, 12),
    notes: (Array.isArray(data.notes) ? data.notes : []).slice(0, 20).map((n) => ({ stage: ["top", "heart", "base"].includes(n.stage) ? n.stage : "top", name: str(n.name, 60), image: image(n.image) })).filter((n) => n.name),
    details: (Array.isArray(data.details) ? data.details : []).slice(0, 12).map((d) => ({ title: str(d.title, 100), body: str(d.body, 4000) })).filter((d) => d.title),
    seo: normalizeFields(SEO_FIELDS, data.seo),
    updatedAt: new Date(),
  };
  if (existing) {
    await products.updateOne({ _id: id }, { $set: doc });
    if (existing.slug !== slug) await addRedirect(`/product/${existing.slug}`, `/product/${slug}`);
  } else {
    doc._id = newId();
    await products.insertOne({ ...doc, sold: 0, rating: { avg: 0, count: 0 }, createdAt: new Date() });
  }
  refreshSite();
  return { ok: status === "active" ? "Saved. The product is live." : "Saved as a draft.", id: id || doc._id, product: { ...doc, _id: id || doc._id } };
}

export async function deleteProduct(id) {
  await requireAdmin();
  await (await collection("products")).deleteOne({ _id: str(id, 40) });
  await (await collection("reviews")).deleteMany({ productId: str(id, 40) });
  refreshSite();
  redirect("/admin/products");
}

/* ---------- Orders ---------- */

export async function updateOrder(id, data) {
  await requireAdmin();
  const orders = await collection("orders");
  const order = await orders.findOne({ _id: str(id, 40) });
  if (!order) return { error: "Order not found." };
  const status = str(data?.status, 30);
  const tracking = { courier: str(data?.courier, 80), number: str(data?.trackingNumber, 80), url: safeUrl(data?.trackingUrl) };
  await orders.updateOne({ _id: order._id }, { $set: { tracking, adminNote: str(data?.adminNote, 2000), updatedAt: new Date() } });

  let message = "Saved.";
  if (status && status !== order.status) {
    if (["cancelled", "returned"].includes(order.status)) return { error: "A cancelled or returned order cannot be reopened, because its stock has already been handled." };
    if (order.status === "pending_payment" && status !== "cancelled") return { error: "This order is still waiting for payment. It moves to Placed by itself once the payment arrives." };
    if (!ORDER_STATUSES.some((s) => s.value === status) || status === "pending_payment") return { error: "Choose a valid status." };
    const updated = await setStatus(order._id, status, "", [order.status], { restock: data.restock === true });
    if (!updated) return { error: "This order was changed by someone else. Refresh the page and try again." };
    message = `Marked as ${statusLabel(status).toLowerCase()}.`;
    if (data.notify) message += (await sendOrderUpdate({ ...updated, tracking }, statusLabel(status))) ? " Customer emailed." : " No email was sent, because email is not set up yet.";
    refreshSite();
  }
  revalidatePath("/admin", "layout");
  return { ok: message };
}

export async function setPaymentStatus(id, status) {
  await requireAdmin();
  if (!["pending", "paid", "refunded"].includes(status)) return { error: "Choose a valid payment status." };
  await (await collection("orders")).updateOne({ _id: str(id, 40) }, { $set: { paymentStatus: status, updatedAt: new Date(), ...(status === "paid" && { paidAt: new Date() }) } });
  revalidatePath("/admin", "layout");
  return { ok: "Payment status updated." };
}

/* ---------- Reviews, messages, subscribers, customers ---------- */

export async function setReview(id, status) {
  await requireAdmin();
  const reviews = await collection("reviews");
  const review = await reviews.findOne({ _id: str(id, 40) });
  if (!review) return { error: "Review not found." };
  if (status === "delete") await reviews.deleteOne({ _id: review._id });
  else await reviews.updateOne({ _id: review._id }, { $set: { status: status === "approved" ? "approved" : "hidden" } });
  await refreshRating(review.productId);
  refreshSite();
  return { ok: "Done." };
}

export async function setMessage(id, action) {
  await requireAdmin();
  const messages = await collection("messages");
  if (action === "delete") await messages.deleteOne({ _id: str(id, 40) });
  else await messages.updateOne({ _id: str(id, 40) }, { $set: { read: action === "read" } });
  revalidatePath("/admin", "layout");
  return { ok: "Done." };
}

export async function removeSubscriber(id) {
  await requireAdmin();
  await (await collection("subscribers")).deleteOne({ _id: str(id, 40) });
  revalidatePath("/admin/subscribers");
  return { ok: "Removed." };
}

export async function customerResetLink(id) {
  await requireAdmin();
  const customer = await (await collection("customers")).findOne({ _id: str(id, 40) });
  if (!customer) return { error: "Customer not found." };
  const token = randomBytes(32).toString("base64url");
  await (await collection("reset_tokens")).insertOne({ _id: sha256(token), customerId: customer._id, expiresAt: new Date(Date.now() + 36e5) });
  return { ok: "Link ready. It works once, for one hour.", copy: `${(await getSettings()).siteUrl}/account/reset?token=${token}` };
}

/* ---------- Coupons ---------- */

export async function saveCoupon(data) {
  await requireAdmin();
  const code = str(data?.code, 40).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const type = data?.type === "flat" ? "flat" : "percent";
  const value = money(data?.value);
  if (code.length < 3) return { error: "Use a code with at least 3 letters or numbers." };
  if (!value || (type === "percent" && value > 100)) return { error: type === "percent" ? "Enter a percentage from 1 to 100." : "Enter the discount amount." };
  // Codes run to the end of the chosen day in India.
  const expiresAt = /^\d{4}-\d{2}-\d{2}$/.test(data.expiresAt || "") ? new Date(`${data.expiresAt}T23:59:59+05:30`) : null;
  const doc = { code, type, value, minOrder: money(data.minOrder), maxDiscount: money(data.maxDiscount), usageLimit: int(data.usageLimit), expiresAt, active: data.active !== false };
  try {
    const coupons = await collection("coupons");
    if (data._id) await coupons.updateOne({ _id: str(data._id, 40) }, { $set: doc });
    else await coupons.insertOne({ _id: newId(), ...doc, used: 0, createdAt: new Date() });
  } catch (error) {
    if (error.code === 11000) return { error: "This code already exists." };
    throw error;
  }
  revalidatePath("/admin/coupons");
  return { ok: "Discount saved." };
}

export async function deleteCoupon(id) {
  await requireAdmin();
  await (await collection("coupons")).deleteOne({ _id: str(id, 40) });
  revalidatePath("/admin/coupons");
  return { ok: "Deleted." };
}

/* ---------- Media ---------- */

export async function listMedia({ kind, q, skip = 0 } = {}) {
  await requireAdmin();
  const filter = {};
  if (kind === "image" || kind === "video") filter.kind = kind;
  if (str(q, 60)) filter.$or = [{ name: { $regex: escapeRegex(str(q, 60)), $options: "i" } }, { alt: { $regex: escapeRegex(str(q, 60)), $options: "i" } }];
  return (await collection("media")).find(filter).sort({ createdAt: -1, name: 1 }).skip(int(skip)).limit(60).toArray();
}

export async function saveMediaAlt(id, alt) {
  await requireAdmin();
  await (await collection("media")).updateOne({ _id: str(id, 40) }, { $set: { alt: str(alt, 300) } });
  return { ok: "Saved." };
}

export async function deleteMedia(id) {
  await requireAdmin();
  const media = await collection("media");
  const file = await media.findOne({ _id: str(id, 40) });
  if (!file) return { ok: "Deleted." };
  if (file.builtin) return { error: "This file came with the website and cannot be deleted here." };
  const needle = JSON.stringify(file.src);
  for (const [name, label] of [["content", "a page"], ["products", "a product"], ["pages", "a custom page"], ["settings", "settings"]]) {
    for await (const doc of (await collection(name)).find()) {
      if (JSON.stringify(doc).includes(name === "pages" ? file.src : needle)) return { error: `This file is still used in ${label}${doc.name || doc.title ? ` (${doc.name || doc.title})` : doc._id && PAGES[doc._id] ? ` (${PAGES[doc._id].label})` : ""}. Replace it there first.` };
    }
  }
  await media.deleteOne({ _id: file._id });
  if (file.fileId) await new GridFSBucket(await getDb(), { bucketName: "uploads" }).delete(new ObjectId(file.fileId)).catch(() => {});
  revalidatePath("/admin/media");
  return { ok: "Deleted." };
}

/* ---------- Custom pages ---------- */

// Addresses the website already uses for something else.
const RESERVED = ["admin", "api", "media", "images", "shop", "product", "about", "contact", "discovery-sets", "find-my-fragrance", "cart", "checkout", "order", "wishlist", "account", "track-order", "home", "sitemap", "robots"];

export async function savePage(data) {
  await requireAdmin();
  const pages = await collection("pages");
  const id = str(data?._id, 40);
  const title = str(data?.title, 150);
  const slug = slugify(data?.slug || title);
  if (!title || !slug) return { error: "Give the page a title." };
  if (RESERVED.includes(slug)) return { error: `The address /${slug} is already used by the website. Choose another.` };
  if (await pages.findOne({ slug, _id: { $ne: id } })) return { error: `Another page already uses /${slug}.` };
  const doc = { title, slug, html: cleanHtml(data.html), status: data.status === "draft" ? "draft" : "published", seo: normalizeFields(SEO_FIELDS, data.seo), updatedAt: new Date() };
  let saved = id;
  if (id) {
    const before = await pages.findOneAndUpdate({ _id: id }, { $set: doc });
    if (!before) return { error: "This page was deleted." };
    if (before.slug !== slug) await addRedirect(`/${before.slug}`, `/${slug}`);
  } else {
    saved = newId();
    await pages.insertOne({ _id: saved, ...doc, createdAt: new Date() });
  }
  refreshSite();
  return { ok: "Page saved.", id: saved };
}

export async function deletePage(id) {
  await requireAdmin();
  await (await collection("pages")).deleteOne({ _id: str(id, 40) });
  refreshSite();
  redirect("/admin/pages");
}

/* ---------- SEO and settings ---------- */

async function addRedirect(from, to) {
  const redirects = await collection("redirects");
  await redirects.deleteMany({ from: to.toLowerCase() });
  await redirects.updateMany({ to: from }, { $set: { to } });
  await redirects.updateOne({ from: from.toLowerCase() }, { $set: { to }, $setOnInsert: { _id: newId(), createdAt: new Date() } }, { upsert: true });
}

export async function saveRedirect(data) {
  await requireAdmin();
  let from = str(data?.from, 300).toLowerCase().replace(/^https?:\/\/[^/]+/, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
  if (from && !from.startsWith("/")) from = "/" + from;
  const to = safeUrl(data?.to);
  if (!from || !to) return { error: "Enter the old address and the new one, for example /old-page and /shop." };
  if (from === to.toLowerCase().replace(/\/+$/, "")) return { error: "The old and new addresses are the same." };
  await addRedirect(from, to);
  refreshSite();
  return { ok: "Redirect saved." };
}

export async function deleteRedirect(id) {
  await requireAdmin();
  await (await collection("redirects")).deleteOne({ _id: str(id, 40) });
  refreshSite();
  return { ok: "Deleted." };
}

const PATTERNS = {
  gaId: [/^G-[A-Z0-9]{4,20}$/, "Google Analytics IDs look like G-XXXXXXXXXX."],
  gtmId: [/^GTM-[A-Z0-9]{4,12}$/, "Tag Manager IDs look like GTM-XXXXXXX."],
  metaPixelId: [/^\d{6,20}$/, "A Meta Pixel ID is numbers only."],
};
const URLS = ["instagram", "facebook", "youtube", "linkedin"];

/** Saves only the settings it is given, so the SEO and Settings screens can share it. */
export async function saveSettings(data) {
  await requireAdmin("owner");
  const next = {};
  for (const [key, def] of Object.entries(DEFAULT_SETTINGS)) {
    if (!data || !(key in data)) continue;
    const v = data[key];
    if (typeof def === "boolean") next[key] = v === true;
    else if (typeof def === "number") next[key] = money(v);
    else if (typeof def === "object") next[key] = image(v);
    else next[key] = key === "titleSuffix" ? String(v ?? "").slice(0, 60) : str(v, 1000);
  }
  for (const [key, [pattern, message]] of Object.entries(PATTERNS)) if (next[key] && !pattern.test(next[key])) return { error: message };
  for (const key of URLS) if (next[key] && !/^https:\/\/\S+$/i.test(next[key])) return { error: `Enter the full ${key} link, starting with https://` };
  if (next.email && !email(next.email)) return { error: "Enter a valid email address." };
  if (next.siteUrl) {
    try {
      next.siteUrl = new URL(next.siteUrl).origin;
    } catch {
      return { error: "Enter the full website address, for example https://www.example.com" };
    }
  }
  // Pasting the whole verification tag works too.
  for (const key of ["googleVerification", "bingVerification"]) if (next[key]) next[key] = /content="([^"]+)"/.exec(next[key])?.[1] || next[key];
  await (await collection("settings")).updateOne({ _id: "store" }, { $set: next }, { upsert: true });
  refreshSite();
  return { ok: "Saved." };
}
