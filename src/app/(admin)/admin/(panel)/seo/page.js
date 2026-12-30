import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getContent, getSettings } from "@/lib/content";
import { PAGES } from "@/lib/content-schema";
import { collection } from "@/lib/db";
import { deleteRedirect } from "@/lib/actions/admin";
import { RedirectForm, SeoSettings } from "@/components/admin/forms";
import { Panel } from "@/components/admin/product-form";
import { ActionButton } from "@/components/admin/use-save";
import { Badge, Table, Td, Title, plain } from "@/components/admin/ui";

export const metadata = { title: "SEO" };

const KEYS = ["allowIndexing", "siteUrl", "titleSuffix", "defaultDescription", "ogImage", "googleVerification", "bingVerification", "gaId", "gtmId", "metaPixelId", "robotsExtra"];

/** Simple checks an editor can act on. */
function check({ title, description, keywords, noindex }, suffix, images = []) {
  const issues = [];
  const full = /purefelt/i.test(title) ? title : title + suffix;
  if (noindex) issues.push("Hidden from Google");
  if (!title) issues.push("No meta title");
  else if (full.length > 65) issues.push(`Title is long (${full.length})`);
  if (!description) issues.push("No meta description");
  else if (description.length < 70) issues.push("Description is short");
  else if (description.length > 165) issues.push(`Description is long (${description.length})`);
  if (!keywords) issues.push("No focus keywords");
  const noAlt = images.filter((i) => i.src && !i.alt).length;
  if (noAlt) issues.push(`${noAlt} ${noAlt === 1 ? "photo has" : "photos have"} no alt text`);
  return issues;
}

export default async function Seo() {
  await requireAdmin();
  const s = await getSettings();
  const keys = Object.keys(PAGES).filter((k) => PAGES[k].sections.seo);
  const [contents, products, pages, redirects] = await Promise.all([
    Promise.all(keys.map(getContent)),
    (await collection("products")).find({ status: "active" }).sort({ sort: 1 }).toArray(),
    (await collection("pages")).find({ status: "published" }).sort({ title: 1 }).toArray(),
    (await collection("redirects")).find().sort({ createdAt: -1 }).toArray(),
  ]);
  const rows = [
    ...keys.map((k, i) => [PAGES[k].label, PAGES[k].path, `/admin/content/${k}`, contents[i].seo]),
    ...products.map((p) => [p.name, `/product/${p.slug}`, `/admin/products/${p._id}`, p.seo || {}, p.images]),
    ...pages.map((p) => [p.title, `/${p.slug}`, `/admin/pages/${p._id}`, { ...p.seo, keywords: p.seo?.keywords || "not needed" }]),
  ];
  return (
    <>
      <Title text="Each page has its own SEO section. This screen shows what still needs work, and holds the settings for the whole site." action={<span className="flex gap-2"><a href="/sitemap.xml" target="_blank" className={plain}>Sitemap</a><a href="/robots.txt" target="_blank" className={plain}>Robots.txt</a></span>}>SEO</Title>
      <Table head={["Page", "Address", "Check", ""]} count={rows.length}>
        {rows.map(([label, path, edit, seo, images]) => {
          const issues = check({ title: "", description: "", keywords: "", ...seo }, s.titleSuffix, images);
          return <tr key={path}><Td className="font-medium">{label}</Td><Td className="text-[#6d665d]">{path}</Td><Td>{issues.length ? <span className="flex flex-wrap gap-1.5">{issues.map((i) => <Badge key={i} tone="amber">{i}</Badge>)}</span> : <Badge tone="green">Good</Badge>}</Td><Td className="text-right"><Link href={edit} className="underline underline-offset-4">Edit</Link></Td></tr>;
        })}
      </Table>
      <div className="mt-6">
        <Panel title="Redirects" text="Send visitors and Google from an old address to a new one. Changing a product or page address adds one here automatically.">
          <RedirectForm />
          {redirects.length > 0 && <Table head={["From", "To", ""]} count={redirects.length}>{redirects.map((r) => <tr key={r._id}><Td>{r.from}</Td><Td>{r.to}</Td><Td className="text-right"><ActionButton tone="danger" action={deleteRedirect.bind(null, r._id)}>Delete</ActionButton></Td></tr>)}</Table>}
        </Panel>
      </div>
      <h2 className="mt-9 mb-4 text-xl font-semibold">Site-wide settings</h2>
      <SeoSettings settings={Object.fromEntries(KEYS.map((k) => [k, s[k]]))} />
    </>
  );
}
