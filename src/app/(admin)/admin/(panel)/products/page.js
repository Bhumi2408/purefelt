import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { inr } from "@/lib/format";
import { Thumb } from "@/components/admin/media-picker";
import { Badge, Table, Td, Title, primary } from "@/components/admin/ui";

export const metadata = { title: "Products" };

export default async function Products() {
  await requireAdmin();
  const products = await (await collection("products")).find().sort({ sort: 1, createdAt: -1 }).toArray();
  return (
    <>
      <Title action={<Link href="/admin/products/new" className={primary}><Plus size={17} aria-hidden /> Add product</Link>}>Products</Title>
      <Table head={["Product", "Status", "Category", "Price", "Stock", "Sold"]} count={products.length} empty="No products yet. Add your first one.">
        {products.map((p) => {
          const prices = p.variants.map((v) => v.price);
          const stock = p.variants.reduce((n, v) => n + v.stock, 0);
          return (
            <tr key={p._id} className="hover:bg-[#fbfaf8]">
              <Td><Link href={`/admin/products/${p._id}`} className="flex min-w-52 items-center gap-3 font-medium hover:underline"><Thumb src={p.images?.[0]?.src} className="size-12 shrink-0 rounded-md" /><span>{p.name}<span className="block text-sm font-normal text-[#6d665d]">{p.variants.map((v) => v.label).join(", ")}</span></span></Link></Td>
              <Td><Badge tone={p.status === "active" ? "green" : "grey"}>{p.status === "active" ? "Live" : "Draft"}</Badge></Td>
              <Td className="capitalize">{p.type === "set" ? "Set" : p.category || "None"}</Td>
              <Td className="whitespace-nowrap tabular-nums">{inr(Math.min(...prices))}{Math.max(...prices) > Math.min(...prices) && ` – ${inr(Math.max(...prices))}`}</Td>
              <Td className="tabular-nums">{stock ? stock : <Badge tone="red">Sold out</Badge>}</Td>
              <Td className="tabular-nums">{p.sold || 0}</Td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
