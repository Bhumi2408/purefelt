import "server-only";
import { getContent, getSettings } from "./content";
import { PAGES } from "./content-schema";

export const absolute = (siteUrl, path) => (!path ? "" : /^https?:/i.test(path) ? path : siteUrl + encodeURI(path));

/** Builds the full Next.js metadata object for one page. */
export async function buildMeta({ path, seo = {}, title, description, image, type = "website" }) {
  const s = await getSettings();
  const base = seo.title || title || s.storeName;
  const full = base.toLowerCase().includes(s.storeName.toLowerCase()) ? base : base + s.titleSuffix;
  const desc = seo.description || description || s.defaultDescription;
  const pick = [seo.ogImage, image, s.ogImage].find((i) => i?.src);
  const url = absolute(s.siteUrl, seo.canonical || path);
  const hidden = seo.noindex || !s.allowIndexing;
  return {
    metadataBase: new URL(s.siteUrl),
    title: { absolute: full },
    description: desc,
    keywords: seo.keywords || undefined,
    alternates: { canonical: url },
    robots: hidden
      ? { index: false, follow: !seo.noindex }
      : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    openGraph: {
      type, url, title: full, description: desc, siteName: s.storeName, locale: "en_IN",
      images: pick ? [{ url: absolute(s.siteUrl, pick.src), alt: pick.alt || full }] : undefined,
    },
    twitter: { card: "summary_large_image", title: full, description: desc, images: pick ? [absolute(s.siteUrl, pick.src)] : undefined },
  };
}

/** Metadata for a page whose SEO fields live in the content editor. */
export async function pageMeta(key, extra = {}) {
  const c = await getContent(key);
  return buildMeta({ path: PAGES[key].path, seo: { ...c.seo, ...extra } });
}

export const privateMeta = (title) => buildMeta({ path: "", seo: { title, noindex: true } }).then((m) => ({ ...m, alternates: undefined }));

/** Structured data for Google rich results. `<` is escaped so content cannot close the script tag. */
export function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function breadcrumbs(siteUrl, items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(siteUrl, path) })),
  };
}

export function faqLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}

export function organizationLd(s, logo) {
  const social = [s.instagram, s.facebook, s.youtube, s.linkedin].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization", "@id": `${s.siteUrl}/#organization`, name: s.storeName, url: s.siteUrl,
        logo: absolute(s.siteUrl, logo),
        ...(s.legalName && { legalName: s.legalName }),
        ...(s.email && { email: s.email }),
        ...(s.phone && { telephone: s.phone }),
        ...(s.address && { address: { "@type": "PostalAddress", streetAddress: s.address, addressCountry: "IN" } }),
        ...(social.length && { sameAs: social }),
      },
      {
        "@type": "WebSite", "@id": `${s.siteUrl}/#website`, url: s.siteUrl, name: s.storeName,
        publisher: { "@id": `${s.siteUrl}/#organization` },
        potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${s.siteUrl}/shop?q={search_term_string}` }, "query-input": "required name=search_term_string" },
      },
    ],
  };
}

export function productLd(s, p, reviews) {
  const url = `${s.siteUrl}/product/${p.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.seo?.description || p.short,
    image: (p.images || []).map((i) => absolute(s.siteUrl, i.src)),
    brand: { "@type": "Brand", name: s.storeName },
    category: "Perfume",
    ...(p.variants[0]?.sku && { sku: p.variants[0].sku }),
    offers: p.variants.map((v) => ({
      "@type": "Offer", url, name: v.label, price: v.price, priceCurrency: "INR", itemCondition: "https://schema.org/NewCondition",
      availability: `https://schema.org/${v.stock > 0 ? "InStock" : "OutOfStock"}`,
      ...(v.sku && { sku: v.sku }),
    })),
    ...(p.rating?.count > 0 && { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating.avg, reviewCount: p.rating.count } }),
    ...(reviews.length && {
      review: reviews.slice(0, 10).map((r) => ({
        "@type": "Review", author: { "@type": "Person", name: r.name }, datePublished: new Date(r.createdAt).toISOString().slice(0, 10),
        reviewBody: r.text, reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
      })),
    }),
  };
}
