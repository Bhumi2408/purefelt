import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getContent, getSettings } from "@/lib/content";
import { collection } from "@/lib/db";
import { PAGES } from "@/lib/content-schema";
import ContentEditor from "@/components/admin/content-editor";
import { Title } from "@/components/admin/ui";

export const metadata = { title: "Edit page" };

export default async function EditContent({ params }) {
  await requireAdmin();
  const { page } = await params;
  if (!Object.hasOwn(PAGES, page)) notFound();
  const [content, s, products] = await Promise.all([getContent(page), getSettings(), (await collection("products")).find().sort({ sort: 1 }).toArray()]);
  return (
    <>
      <Title back={["Text & images", "/admin/content"]}>{PAGES[page].label}</Title>
      <ContentEditor key={page} page={page} initial={content} siteUrl={s.siteUrl} products={products.map((p) => ({ slug: p.slug, name: p.name, status: p.status, image: p.images?.[0]?.src || "" }))} />
    </>
  );
}
