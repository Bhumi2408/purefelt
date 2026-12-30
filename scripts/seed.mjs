/**
 * Prepares the database: starter products, policy pages and the first admin.
 * Safe to run again. It only adds what is missing and never overwrites your edits.
 *
 *   npm run seed
 */
import { MongoClient } from "mongodb";
import { randomBytes } from "node:crypto";
import { readdirSync, statSync } from "node:fs";
import sharp from "sharp";
import { hashPassword } from "../src/lib/password.js";

const client = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017");
await client.connect();
const db = client.db(process.env.MONGODB_DB || "purefelt");
const id = () => randomBytes(9).toString("hex");
const now = new Date();
const img = (name, alt) => ({ src: `/images/${name}.webp`, alt });
const seo = (title, description, keywords) => ({ title, description, keywords, canonical: "", noindex: false, ogImage: { src: "", alt: "" } });
const size = (label, price, stock, sku) => ({ id: id(), label, price, compareAt: 0, stock, sku });

const EDP50 = (stock, sku) => [size("50 mL", 4999, stock, sku)];
const products = [
  {
    slug: "gucci-flora", name: "Gucci Flora", type: "perfume", category: "women", family: "floral", status: "active", sort: 1,
    tags: ["women", "floral", "day", "occasion"], short: "A graceful floral built around white lily. Soft, luminous and easy to wear from morning on.",
    description: "<p>Gucci Flora opens like a window on a bright morning. White lily leads, soft and luminous, and stays close to the skin through the day.</p><p>Wear it to work, to lunch, or whenever you want to feel quietly put together.</p>",
    images: [img("gucci-flora-perfume-lily", "PUREFELT Gucci Flora Eau de Parfum 50 mL with white lilies"), { ...img("gucci-flora-lily-amber-oud", "Gucci Flora perfume with lily, amber and oud on satin"), cover: true }],
    notes: [{ stage: "heart", name: "White Lily" }], variants: EDP50(10, "PF-GF-50"),
    seo: seo("Gucci Flora Eau de Parfum 50 mL for Women", "Gucci Flora by PUREFELT is a graceful floral Eau de Parfum for women built around white lily. 50 mL bottle, delivered across India.", "floral perfume for women, white lily perfume"),
  },
  {
    slug: "desire", name: "Desire", type: "perfume", category: "men", family: "amber", status: "active", sort: 2,
    tags: ["men", "amber", "woody", "evening"], short: "Golden amber with a warm, magnetic glow. Made for evenings that run late.",
    description: "<p>Desire is warmth you can wear. Golden amber settles on the skin and lingers, smooth and a little mysterious.</p><p>It comes into its own after dark, on dinner plans, long drives and nights that run late.</p>",
    images: [img("desire-perfume-amber", "PUREFELT Desire Eau de Parfum 50 mL with amber resin"), img("desire-perfume-bottle", "PUREFELT Desire perfume bottle with crystal cap")],
    notes: [{ stage: "base", name: "Amber" }], variants: EDP50(10, "PF-DS-50"),
    seo: seo("Desire Eau de Parfum 50 mL for Men", "Desire by PUREFELT is a warm amber Eau de Parfum for men, made for evenings. 50 mL faceted glass bottle, delivered across India.", "amber perfume for men, evening perfume"),
  },
  {
    slug: "white-oudh", name: "White Oudh", type: "perfume", category: "unisex", family: "woody", status: "active", sort: 3,
    tags: ["unisex", "woody", "evening", "occasion"], short: "Oud, made lighter. Clean wood and soft smoke for anyone who likes depth without weight.",
    description: "<p>White Oudh takes a classic and lets the light in. Clean oud wood, a trace of smoke, and a finish that feels calm rather than heavy.</p><p>Made to be shared. It suits anyone who likes depth without weight.</p>",
    images: [img("white-oudh-perfume-oud", "PUREFELT White Oudh Eau de Parfum 50 mL with oud chips"), { ...img("oud-wood-smoke", "Oud wood with drifting smoke"), cover: true }],
    notes: [{ stage: "base", name: "Oud Wood" }], variants: EDP50(10, "PF-WO-50"),
    seo: seo("White Oudh Eau de Parfum 50 mL, Unisex", "White Oudh by PUREFELT is a clean, woody unisex Eau de Parfum with oud wood and soft smoke. 50 mL bottle, delivered across India.", "white oudh perfume, oud perfume unisex"),
  },
  // In the company profile but without photos yet, so they wait as drafts.
  { slug: "bloom", name: "Bloom", type: "perfume", category: "women", family: "floral", status: "draft", sort: 4, tags: ["women", "floral"], variants: EDP50(10, "PF-BL-50") },
  { slug: "lathaffa-khamara", name: "Lathaffa Khamara", type: "perfume", category: "men", family: "", status: "draft", sort: 5, tags: ["men"], variants: EDP50(10, "PF-LK-50") },
  { slug: "540", name: "540", type: "perfume", category: "unisex", family: "", status: "draft", sort: 6, tags: ["unisex"], variants: EDP50(10, "PF-540-50") },
  {
    slug: "discovery-set", name: "Discovery Set", subtitle: "4 × 20 mL Eau de Parfum", type: "set", category: "", family: "", status: "active", sort: 10,
    tags: ["gift", "set"], short: "Four signature fragrances in 20 mL bottles, in a slide-out sleeve made for gifting.",
    description: "<p>Four signature fragrances in 20 mL bottles, held in a warm chalk tray and finished with a sleeve that fades from deep forest to burnt copper.</p><p>Wear each one for a few days, then choose your signature. It also makes an easy gift for someone whose taste you are still learning.</p>",
    images: [{ ...img("discovery-set-gift-box", "PUREFELT discovery set box with four 20 mL perfumes"), cover: true }],
    notes: [], variants: [size("4 × 20 mL", 2499, 50, "PF-SET-4X20")],
    seo: seo("Perfume Discovery Set 4 × 20 mL", "Four PUREFELT signature perfumes in 20 mL bottles, in a luxury gift box. Find your scent or give it as a gift. Delivered across India.", "perfume gift set, discovery set"),
  },
  { slug: "tester-set", name: "Tester Set", subtitle: "6 × 8 mL Eau de Parfum", type: "set", category: "", family: "", status: "draft", sort: 11, tags: ["set"], variants: [size("6 × 8 mL", 999, 100, "PF-SET-6X8")] },
];
for (const p of products) {
  await db.collection("products").updateOne(
    { slug: p.slug },
    { $setOnInsert: { _id: id(), subtitle: "Eau de Parfum", short: "", description: "", images: [], notes: [], details: [], badge: "", sold: 0, rating: { avg: 0, count: 0 }, seo: seo("", "", ""), createdAt: now, updatedAt: now, ...p } },
    { upsert: true }
  );
}

const page = (slug, title, description, html) => ({ slug, title, html, seo: seo(title, description, "") });
const pages = [
  page("faqs", "Frequently Asked Questions", "Answers about PUREFELT perfumes, orders, payment, delivery and returns.",
    `<h2>Fragrances</h2><h3>What is Eau de Parfum?</h3><p>Eau de Parfum has a higher share of perfume oil than Eau de Toilette, so it usually lasts longer on the skin.</p><h3>How do I choose a scent online?</h3><p>Start with a <a href="/discovery-sets">discovery set</a> and wear each scent for a few days.</p><h2>Orders</h2><h3>How do I track my order?</h3><p>Go to <a href="/track-order">Track Order</a> and enter your order number with the email you used at checkout.</p><h3>Do I need an account to order?</h3><p>No. You can check out as a guest. An account keeps your orders and wishlist in one place.</p><h2>Delivery and returns</h2><p>See our <a href="/shipping-policy">shipping policy</a> and <a href="/returns-policy">returns policy</a>.</p>`),
  page("shipping-policy", "Shipping & Delivery", "How PUREFELT orders are packed, shipped and delivered across India.",
    `<h2>Where we deliver</h2><p>We deliver to addresses across India.</p><h2>Delivery charges</h2><p>Any delivery charge is shown at checkout before you place your order.</p><h2>Tracking</h2><p>Once your order ships, courier details appear on your order page. You can also use <a href="/track-order">Track Order</a>.</p><h2>Damaged parcels</h2><p>If your parcel looks damaged or tampered with, take a photo before opening it and <a href="/contact">contact us</a> straight away.</p>`),
  page("returns-policy", "Returns & Exchange", "When and how you can return or exchange a PUREFELT order.",
    `<h2>Damaged or incorrect items</h2><p>If your order arrives damaged, or is not what you ordered, <a href="/contact">contact us</a> with your order number and clear photos. We will review it and arrange a replacement or refund.</p><h2>Opened products</h2><p>For hygiene reasons, opened or used fragrances cannot be returned unless they are faulty.</p><h2>Refunds</h2><p>Approved refunds go back to the original payment method. For cash on delivery orders we will ask for your bank or UPI details.</p>`),
  page("privacy-policy", "Privacy Policy", "What personal information PUREFELT collects, why, and the choices you have.",
    `<h2>What we collect</h2><p>When you order, create an account or contact us, we collect the details you give us: your name, email, phone number, delivery address and order history.</p><h2>How we use it</h2><p>We use this information to process and deliver orders, reply to you, and send marketing emails only if you sign up for them.</p><h2>Payments</h2><p>Online payments are handled by our payment partner. We do not store your card or UPI details.</p><h2>Who we share it with</h2><p>We share only what is needed with delivery and payment partners who help us complete your order.</p><h2>Your choices</h2><p>You can ask to see, correct or delete your information at any time. <a href="/contact">Contact us</a> and we will help.</p>`),
  page("terms-and-conditions", "Terms & Conditions", "The terms that apply when you use the PUREFELT website and place an order.",
    `<h2>Orders</h2><p>An order is accepted once we confirm it. If an item is unavailable or a price was shown in error, we may cancel the order and refund any payment in full.</p><h2>Prices</h2><p>Prices are in Indian Rupees. Delivery charges, if any, are shown at checkout.</p><h2>Product use</h2><p>Fragrances are for external use only. They are flammable, so keep them away from heat, flame and children. If irritation occurs, stop using the product.</p><h2>Content</h2><p>The text, photographs and logos on this website belong to PUREFELT and may not be used without permission.</p><h2>Governing law</h2><p>These terms are governed by the laws of India.</p>`),
];
for (const p of pages) {
  await db.collection("pages").updateOne({ slug: p.slug }, { $setOnInsert: { _id: id(), status: "published", createdAt: now, updatedAt: now, ...p } }, { upsert: true });
}

// List the bundled images in the media library so they can be picked in the admin.
for (const file of readdirSync("public/images")) {
  const src = `/images/${file}`;
  if (await db.collection("media").findOne({ src })) continue;
  const isVideo = file.endsWith(".mp4");
  const meta = isVideo ? {} : await sharp(`public/images/${file}`).metadata();
  await db.collection("media").insertOne({ _id: id(), src, name: file, kind: isVideo ? "video" : "image", alt: "", width: meta.width || 0, height: meta.height || 0, size: statSync(`public/images/${file}`).size, builtin: true, createdAt: now });
}

const adminEmail = (process.env.ADMIN_EMAIL || "").toLowerCase();
if (adminEmail && process.env.ADMIN_PASSWORD && !(await db.collection("admins").countDocuments())) {
  await db.collection("admins").insertOne({ _id: id(), name: "Admin", email: adminEmail, role: "owner", password: await hashPassword(process.env.ADMIN_PASSWORD), createdAt: now });
  console.log("Admin created:", adminEmail);
}
console.log("Products:", await db.collection("products").countDocuments(), "| Pages:", await db.collection("pages").countDocuments(), "| Media:", await db.collection("media").countDocuments());
await client.close();
