import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/content";
import { SEO_FIELDS, normalizeFields } from "@/lib/content-schema";
import { collection } from "@/lib/db";
import { PageForm } from "@/components/admin/forms";
import { Title } from "@/components/admin/ui";

export const metadata = { title: "Edit page" };

export default async function EditPage({ params }) {
  await requireAdmin();
  const { id } = await params;
  const [s, page] = await Promise.all([getSettings(), id === "new" ? { title: "", slug: "", html: "", status: "published" } : (await collection("pages")).findOne({ _id: id })]);
  if (!page) notFound();
  return (
    <>
      <Title back={["Policies & pages", "/admin/pages"]}>{page.title || "New page"}</Title>
      <PageForm key={id} siteUrl={s.siteUrl} page={{ _id: page._id, title: page.title, slug: page.slug, html: page.html, status: page.status, seo: normalizeFields(SEO_FIELDS, page.seo) }} />
    </>
  );
}
