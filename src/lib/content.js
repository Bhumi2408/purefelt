import "server-only";
import { cache } from "react";
import { collection } from "./db";
import { normalizePage } from "./content-schema";
import { DEFAULT_SETTINGS } from "./settings-schema";

export const getContent = cache(async (page) => {
  const doc = await (await collection("content")).findOne({ _id: page });
  return normalizePage(page, doc?.data);
});

export const getSettings = cache(async () => {
  const doc = await (await collection("settings")).findOne({ _id: "store" });
  const merged = { ...DEFAULT_SETTINGS, ...(doc || {}) };
  delete merged._id;
  merged.siteUrl = (merged.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  return merged;
});

export const getCmsPage = cache(async (slug) =>
  (await collection("pages")).findOne({ slug: String(slug), status: "published" })
);

export const getCmsPages = cache(async () => (await collection("pages")).find({ status: "published" }).toArray());

export async function findRedirect(from) {
  return (await collection("redirects")).findOne({ from: String(from).toLowerCase() });
}
