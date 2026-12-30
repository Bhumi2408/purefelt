import Link from "next/link";
import { getContent, getSettings } from "@/lib/content";
import { CATEGORIES, FAMILIES } from "@/lib/content-schema";
import { SORT_OPTIONS, listProducts, toCard } from "@/lib/products";
import { JsonLd, breadcrumbs } from "@/lib/seo";
import Img from "@/components/img";
import { ProductCard } from "./product-card";
import SortSelect from "./sort-select";
import { Arrow, PageBanner } from "./bits";

const one = (v) => (Array.isArray(v) ? v[0] : v) || "";

/** Shared by /shop and /shop/[category]. */
export default async function ShopView({ category = "", params }) {
  const q = one(params.q).slice(0, 80);
  const family = FAMILIES.some((f) => f.value === one(params.family)) ? one(params.family) : "";
  const sort = SORT_OPTIONS.some((o) => o.value === one(params.sort)) ? one(params.sort) : "featured";
  const [shop, page, s, found, everything] = await Promise.all([
    getContent("shop"), getContent(category || "shop"), getSettings(),
    listProducts({ category, family, q, sort }), listProducts({ category }),
  ]);
  const products = found.map(toCard);
  const l = shop.labels;
  const base = category ? `/shop/${category}` : "/shop";
  const families = FAMILIES.filter((f) => everything.some((p) => p.family === f.value));
  const url = (next) => {
    const sp = new URLSearchParams(Object.entries({ q, family, sort: sort === "featured" ? "" : sort, ...next }).filter(([, v]) => v));
    return base + (sp.size ? `?${sp}` : "");
  };
  const tab = (href, label, on) => (
    <Link key={href} href={href} aria-current={on ? "page" : undefined} className="rounded-full border border-copper/40 px-5 py-2 text-[15px] font-medium whitespace-nowrap transition-colors hover:bg-blush aria-[current=page]:border-forest aria-[current=page]:bg-forest aria-[current=page]:text-white">
      {label}
    </Link>
  );
  const crumbs = [["Home", "/"], ["Shop", "/shop"], ...(category ? [[CATEGORIES.find((c) => c.value === category).label, base]] : [])];

  return (
    <>
      <JsonLd data={breadcrumbs(s.siteUrl, crumbs)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${s.siteUrl}/product/${p.slug}` })) }} />
      <PageBanner c={page.banner} />

      <section className="wrap py-8 lg:py-10">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <nav aria-label="Categories" className="-mx-5 flex max-w-[100vw] gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:px-0">
            {tab("/shop", l.all, !category)}
            {CATEGORIES.map((c) => tab(`/shop/${c.value}`, c.label, c.value === category))}
          </nav>
          <SortSelect label={l.sortLabel} value={sort} options={SORT_OPTIONS.map((o) => ({ ...o, href: url({ sort: o.value === "featured" ? "" : o.value }) }))} />
        </div>

        {(families.length > 1 || family) && (
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px]">
            <span className="text-muted">{l.familyLabel}</span>
            {[{ value: "", label: l.all }, ...families].map((f) => (
              <Link key={f.value} href={url({ family: f.value })} aria-current={family === f.value ? "true" : undefined} className="py-1 underline-offset-[6px] hover:underline aria-[current=true]:font-semibold aria-[current=true]:text-copper aria-[current=true]:underline">
                {f.label}
              </Link>
            ))}
          </div>
        )}

        {q && (
          <p className="mt-6 text-lg">
            {products.length} {products.length === 1 ? "result" : "results"} for <b>“{q}”</b>
            <Link href={url({ q: "" })} className="ml-3 text-[15px] text-copper underline underline-offset-4">Clear search</Link>
          </p>
        )}

        {products.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {products.map((p, i) => <ProductCard key={p.id} p={p} label={l.addToBag} soldOut={l.soldOut} eager={i < 3} />)}
          </div>
        ) : (
          <div className="mx-auto max-w-md py-20 text-center">
            <h2 className="display text-3xl">{l.emptyTitle}</h2>
            <p className="mt-3 mb-6 text-muted">{l.emptyText}</p>
            <Link href="/shop" className="btn-forest">{l.emptyButton}</Link>
          </div>
        )}
      </section>

      {page.copy.enabled && page.copy.text && (
        <section className="wrap max-w-[820px] py-14 text-center">
          {page.copy.heading && <h2 className="display mb-4 text-[clamp(1.8rem,2.6vw,2.5rem)]">{page.copy.heading}</h2>}
          <p className="leading-relaxed whitespace-pre-line text-ink/80">{page.copy.text}</p>
        </section>
      )}
      <div className="h-[calc(4.5vw+2rem)]" />
    </>
  );
}

/** Filtered and search views point Google at the clean category URL. */
export const isFiltered = (params) => Boolean(params.q || params.family || params.sort);
