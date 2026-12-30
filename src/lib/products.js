import "server-only";
import { cache } from "react";
import { collection } from "./db";
import { escapeRegex } from "./validate";

/** Trims a product down to what cards and the bag need. */
export function toCard(p) {
  const variants = p.variants || [];
  const first = variants.find((v) => v.stock > 0) || variants[0] || {};
  return {
    id: p._id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle || "",
    category: p.category || "",
    family: p.family || "",
    tags: p.tags || [],
    short: p.short || "",
    badge: p.badge || "",
    image: p.images?.[0] || { src: "", alt: p.name },
    variantId: first.id || "",
    variantLabel: first.label || "",
    price: first.price || 0,
    compareAt: first.compareAt || 0,
    variantCount: variants.length,
    inStock: variants.some((v) => v.stock > 0),
    rating: p.rating || { avg: 0, count: 0 },
  };
}

const SORTS = {
  featured: { sort: 1, createdAt: -1 },
  newest: { createdAt: -1 },
  "price-low": { "variants.0.price": 1 },
  "price-high": { "variants.0.price": -1 },
  name: { name: 1 },
};
export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
  { value: "name", label: "Name" },
];

export async function listProducts({ category, family, type, q, sort = "featured", limit = 100 } = {}) {
  const filter = { status: "active" };
  if (category) filter.category = String(category);
  if (family) filter.family = String(family);
  if (type) filter.type = String(type);
  const words = String(q || "").slice(0, 80).split(/\s+/).filter(Boolean).slice(0, 6);
  if (words.length) {
    filter.$and = words.map((w) => {
      const rx = { $regex: escapeRegex(w), $options: "i" };
      return { $or: ["name", "subtitle", "short", "family", "category", "tags", "notes.name"].map((k) => ({ [k]: rx })) };
    });
  }
  const order = Object.hasOwn(SORTS, sort) ? SORTS[sort] : SORTS.featured;
  return (await collection("products")).find(filter).sort(order).limit(limit).toArray();
}

export const getProduct = cache(async (slug) =>
  (await collection("products")).findOne({ slug: String(slug), status: "active" })
);

/** Keeps the order the slugs were given in, and drops anything unpublished. */
export async function getProductsBySlugs(slugs) {
  const products = await collection("products");
  const load = (list) => products.find({ slug: { $in: list }, status: "active" }).toArray();
  const wanted = slugs.map(String);
  const found = await load(wanted);
  const missing = wanted.filter((s) => !found.some((p) => p.slug === s));
  const renamed = new Map();
  if (missing.length) {
    // A product whose address changed leaves a redirect behind, so old picks and wishlists still find it.
    const moved = await (await collection("redirects")).find({ from: { $in: missing.map((s) => `/product/${s}`) } }).toArray();
    for (const r of moved) renamed.set(r.from.slice(9), r.to.replace(/^\/product\//, ""));
    if (renamed.size) found.push(...(await load([...renamed.values()])));
  }
  return wanted.map((s) => found.find((p) => p.slug === (renamed.get(s) || s))).filter(Boolean);
}

export async function getReviews(productId, limit = 30) {
  return (await collection("reviews")).find({ productId, status: "approved" }).sort({ createdAt: -1 }).limit(limit).toArray();
}

export async function refreshRating(productId) {
  const [r] = await (await collection("reviews"))
    .aggregate([
      { $match: { productId, status: "approved" } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ])
    .toArray();
  const rating = r ? { avg: Math.round(r.avg * 10) / 10, count: r.count } : { avg: 0, count: 0 };
  await (await collection("products")).updateOne({ _id: productId }, { $set: { rating } });
}
