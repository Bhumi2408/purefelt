import { getCmsPages, getContent, getSettings } from "@/lib/content";
import { PAGES } from "@/lib/content-schema";
import { collection } from "@/lib/db";
import { listProducts } from "@/lib/products";
import { absolute } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap() {
  const s = await getSettings();
  if (!s.allowIndexing) return [];
  const keys = Object.keys(PAGES).filter((k) => PAGES[k].sections.seo);
  const [contents, saved, products, pages] = await Promise.all([
    Promise.all(keys.map(getContent)),
    (await collection("content")).find({}, { projection: { updatedAt: 1 } }).toArray(),
    listProducts(),
    getCmsPages(),
  ]);
  return [
    ...keys
      .filter((_, i) => !contents[i].seo.noindex)
      .map((k) => ({ url: s.siteUrl + (PAGES[k].path === "/" ? "" : PAGES[k].path), lastModified: saved.find((d) => d._id === k)?.updatedAt, priority: k === "home" ? 1 : 0.8 })),
    ...products
      .filter((p) => !p.seo?.noindex)
      .map((p) => ({ url: `${s.siteUrl}/product/${p.slug}`, lastModified: p.updatedAt, priority: 0.9, images: (p.images || []).map((i) => absolute(s.siteUrl, i.src)) })),
    ...pages.filter((p) => !p.seo?.noindex).map((p) => ({ url: `${s.siteUrl}/${p.slug}`, lastModified: p.updatedAt, priority: 0.4 })),
  ];
}
