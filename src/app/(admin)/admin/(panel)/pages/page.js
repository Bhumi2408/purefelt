import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { Badge, Table, Td, Title, primary } from "@/components/admin/ui";

export const metadata = { title: "Policies & pages" };

export default async function Pages() {
  await requireAdmin();
  const pages = await (await collection("pages")).find().sort({ title: 1 }).toArray();
  return (
    <>
      <Title text="Policies, FAQs and any extra page you want to write. Link to them from the footer under Text & images." action={<Link href="/admin/pages/new" className={primary}><Plus size={17} aria-hidden /> Add page</Link>}>Policies & pages</Title>
      <Table head={["Page", "Address", "Status", "Updated"]} count={pages.length} empty="No pages yet.">
        {pages.map((p) => <tr key={p._id} className="hover:bg-[#fbfaf8]"><Td><Link href={`/admin/pages/${p._id}`} className="font-medium underline underline-offset-4">{p.title}</Link></Td><Td className="text-[#6d665d]">/{p.slug}</Td><Td><Badge tone={p.status === "published" ? "green" : "grey"}>{p.status === "published" ? "Live" : "Draft"}</Badge></Td><Td className="whitespace-nowrap">{fmtDate(p.updatedAt)}</Td></tr>)}
      </Table>
    </>
  );
}
