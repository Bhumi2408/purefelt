import { notFound, permanentRedirect } from "next/navigation";
import { findRedirect, getCmsPage, getCmsPages, getSettings } from "@/lib/content";
import { JsonLd, breadcrumbs, buildMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/store/bits";

/** Policy pages and any page made in the admin, then saved redirects, then a real 404. */
export async function generateStaticParams() {
  return (await getCmsPages()).map((p) => ({ slug: [p.slug] }));
}

const load = async (params) => {
  const { slug } = await params;
  return { path: "/" + slug.map(decodeURIComponent).join("/"), page: slug.length === 1 ? await getCmsPage(slug[0]) : null };
};

export async function generateMetadata({ params }) {
  const { page } = await load(params);
  return page ? buildMeta({ path: `/${page.slug}`, seo: page.seo, title: page.title }) : {};
}

export default async function CmsPage({ params }) {
  const { path, page } = await load(params);
  if (!page) {
    const r = await findRedirect(path);
    if (r) permanentRedirect(r.to);
    notFound();
  }
  const s = await getSettings();
  const crumbs = [["Home", "/"], [page.title, `/${page.slug}`]];
  return (
    <article className="wrap max-w-[860px] pt-10 pb-[calc(4.5vw+4rem)] lg:pt-14">
      <JsonLd data={breadcrumbs(s.siteUrl, crumbs)} />
      <Breadcrumbs items={crumbs} />
      <h1 className="display mt-5 text-[clamp(2.4rem,4.4vw,4.2rem)]">{page.title}</h1>
      <div className="prose-pf mt-7" dangerouslySetInnerHTML={{ __html: page.html }} />
    </article>
  );
}
