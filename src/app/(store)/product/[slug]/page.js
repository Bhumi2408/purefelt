import { notFound, permanentRedirect } from "next/navigation";
import { findRedirect, getContent, getSettings } from "@/lib/content";
import { CATEGORIES, FAMILIES } from "@/lib/content-schema";
import { getProduct, getReviews, listProducts, toCard } from "@/lib/products";
import { fmtDate } from "@/lib/format";
import { JsonLd, breadcrumbs, buildMeta, productLd } from "@/lib/seo";
import Img from "@/components/img";
import { Icon } from "@/components/icons";
import { Accordion, Breadcrumbs, RuledHeading } from "@/components/store/bits";
import Gallery from "@/components/store/gallery";
import BuyBox from "@/components/store/buy-box";
import ReviewForm from "@/components/store/review-form";
import { ProductCard, Stars } from "@/components/store/product-card";

export async function generateStaticParams() {
  return (await listProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return buildMeta({ path: `/product/${p.slug}`, seo: p.seo, title: `${p.name} ${p.subtitle}`, description: p.short, image: p.images?.[0] });
}

const STAGES = [["top", "Top notes"], ["heart", "Heart notes"], ["base", "Base notes"]];

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) {
    const r = await findRedirect(`/product/${slug}`);
    if (r) permanentRedirect(r.to);
    notFound();
  }
  const [c, shop, s, reviews, all] = await Promise.all([getContent("product"), getContent("shop"), getSettings(), getReviews(p._id), listProducts()]);
  const l = c.labels;
  const others = all.filter((x) => x._id !== p._id);
  const near = (x) => (x.family && x.family === p.family) + (x.category && x.category === p.category);
  const related = others.sort((a, b) => near(b) - near(a)).slice(0, 3).map(toCard);
  const cat = CATEGORIES.find((x) => x.value === p.category);
  const crumbs = [["Home", "/"], p.type === "set" ? ["Discovery Sets", "/discovery-sets"] : ["Shop", "/shop"], ...(cat ? [[cat.label, `/shop/${cat.value}`]] : []), [p.name, `/product/${p.slug}`]];
  const stages = STAGES.map(([k, label]) => [label, (p.notes || []).filter((n) => n.stage === k)]).filter(([, n]) => n.length);
  const family = FAMILIES.find((f) => f.value === p.family)?.label;

  return (
    <>
      <JsonLd data={productLd(s, p, reviews)} />
      <JsonLd data={breadcrumbs(s.siteUrl, crumbs)} />
      <div className="wrap pt-7 lg:pt-9"><Breadcrumbs items={crumbs} /></div>

      <section className="wrap grid gap-8 pt-6 pb-14 lg:grid-cols-[1.08fr_1fr] lg:gap-14">
        <Gallery images={p.images?.length ? p.images : []} name={p.name} badge={p.badge} />
        <div className="lg:py-4">
          <p className="eyebrow">{[cat && `For ${cat.label}`.replace("For Unisex", "Unisex"), family].filter(Boolean).join(" · ") || "PUREFELT"}</p>
          <h1 className="display mt-3 text-[clamp(2.6rem,4.4vw,4.4rem)]">{p.name}</h1>
          <p className="mt-1 text-lg text-muted">{p.subtitle}</p>
          {p.rating?.count > 0 && (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-[15px] underline-offset-4 hover:underline">
              <Stars value={p.rating.avg} size={17} /> {p.rating.avg} ({p.rating.count})
            </a>
          )}
          <p className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-ink/90">{p.short}</p>
          <BuyBox
            l={l}
            lowStockAt={s.lowStockAt}
            product={{ id: p._id, slug: p.slug, name: p.name, subtitle: p.subtitle, image: p.images?.[0] || { src: "", alt: "" }, variants: p.variants }}
          />
          {c.trust.enabled && (
            <ul className="mt-8 grid gap-4 rounded-2xl bg-blush px-5 py-5 xs:grid-cols-3">
              {c.trust.items.map((t, i) => (
                <li key={i} className="flex items-center gap-3 xs:flex-col xs:text-center">
                  <Icon name={t.icon} size={28} className="shrink-0 text-copper" />
                  <span className="text-sm leading-snug"><b className="block font-semibold">{t.title}</b>{t.text}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6">
            {p.description && (
              <Accordion title={l.descriptionTitle} open><div className="prose-pf whitespace-normal" dangerouslySetInnerHTML={{ __html: p.description }} /></Accordion>
            )}
            {(p.details || []).map((d, i) => <Accordion key={i} title={d.title}>{d.body}</Accordion>)}
            {c.care.enabled && <Accordion title={c.care.heading}>{c.care.text}</Accordion>}
            {c.shipping.enabled && <Accordion title={c.shipping.heading}>{c.shipping.text}</Accordion>}
          </div>
        </div>
      </section>

      {stages.length > 0 && (
        <section className="bg-blush py-14 lg:py-16">
          <h2 className="display text-center text-[clamp(2rem,3vw,3rem)]">{l.notesTitle}</h2>
          <div className="wrap mt-8 flex flex-wrap justify-center gap-x-14 gap-y-10">
            {stages.map(([label, notes]) => (
              <div key={label} className="text-center">
                <h3 className="text-sm text-muted">{label}</h3>
                <ul className="mt-3 flex flex-wrap justify-center gap-6">
                  {notes.map((n, i) => (
                    <li key={i}>
                      {n.image?.src && <span className="relative mx-auto mb-3 block size-28 overflow-hidden rounded-full"><Img image={n.image} sizes="112px" className="object-cover" /></span>}
                      <span className="font-display text-2xl">{n.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="reviews" className="wrap scroll-mt-28 py-14 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-14">
          <div>
            <h2 className="display text-[clamp(2rem,3vw,3rem)]">{l.reviewsTitle}</h2>
            {p.rating?.count > 0 && <p className="mt-3 flex items-center gap-3 text-lg"><Stars value={p.rating.avg} size={20} /> {p.rating.avg} out of 5</p>}
            <ReviewForm productId={p._id} name={p.name} />
          </div>
          {reviews.length ? (
            <ul className="divide-y divide-line">
              {reviews.map((r) => (
                <li key={r._id} className="py-6 first:pt-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Stars value={r.rating} />
                    {r.title && <b className="font-semibold">{r.title}</b>}
                  </div>
                  <p className="mt-2 leading-relaxed whitespace-pre-line">{r.text}</p>
                  <p className="mt-2 text-sm text-muted">{r.name}, {fmtDate(r.createdAt)}{r.verified && " · Verified purchase"}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="self-center text-muted lg:text-center">{l.noReviews}</p>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="pb-[calc(4.5vw+3.5rem)]">
          <RuledHeading sub={l.relatedSubtitle}>{l.relatedTitle}</RuledHeading>
          <div className="wrap mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => <ProductCard key={r.id} p={r} label={shop.labels.addToBag} soldOut={shop.labels.soldOut} />)}
          </div>
        </section>
      )}
    </>
  );
}
