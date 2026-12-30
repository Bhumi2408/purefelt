import Link from "next/link";
import { Download } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { ORDER_STATUSES, fmtDateTime, inr, statusLabel } from "@/lib/format";
import { escapeRegex, int, str } from "@/lib/validate";
import { Badge, Pager, Table, Td, Title, input, orderTone, plain } from "@/components/admin/ui";

export const metadata = { title: "Orders" };
const SIZE = 25;

export default async function Orders({ searchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = ORDER_STATUSES.some((s) => s.value === sp.status) ? sp.status : "";
  const q = str(sp.q, 80);
  const page = int(sp.page, 1, 10000);
  const filter = status ? { status } : {};
  if (q) filter.$or = ["number", "email", "phone", "address.name"].map((k) => ({ [k]: { $regex: escapeRegex(q), $options: "i" } }));
  const col = await collection("orders");
  const [orders, total] = await Promise.all([col.find(filter).sort({ createdAt: -1 }).skip((page - 1) * SIZE).limit(SIZE).toArray(), col.countDocuments(filter)]);
  const url = (next) => `/admin/orders?${new URLSearchParams(Object.entries({ status, q, ...next }).filter(([, v]) => v))}`;
  return (
    <>
      <Title action={<a download href="/api/admin/export/orders" className={plain}><Download size={16} aria-hidden /> Export CSV</a>}>Orders</Title>
      <form className="mb-4 flex flex-wrap gap-3">
        <input name="q" type="search" defaultValue={q} placeholder="Order number, name, email or phone" aria-label="Search orders" className={`${input} max-w-sm`} />
        <select name="status" defaultValue={status} aria-label="Status" className={`${input} !w-auto cursor-pointer`}><option value="">All statuses</option>{ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
        <button className={plain}>Search</button>
      </form>
      <Table head={["Order", "Customer", "Placed", "Status", "Payment", "Total"]} count={orders.length} empty={q || status ? "No orders match this search." : "No orders yet. They will show up here as soon as someone buys."}>
        {orders.map((o) => (
          <tr key={o._id} className="hover:bg-[#fbfaf8]">
            <Td><Link href={`/admin/orders/${o._id}`} className="font-medium underline underline-offset-4">{o.number}</Link>{o.warning && <span className="ml-2"><Badge tone="red">Needs attention</Badge></span>}</Td>
            <Td>{o.address.name}<span className="block text-sm text-[#6d665d]">{o.address.city}</span></Td>
            <Td className="whitespace-nowrap">{fmtDateTime(o.createdAt)}</Td>
            <Td><Badge tone={orderTone[o.status]}>{statusLabel(o.status)}</Badge></Td>
            <Td><Badge tone={{ paid: "green", refunded: "grey" }[o.paymentStatus] || "amber"}>{o.payment === "cod" ? "COD" : "Online"}, {o.paymentStatus === "pending" ? "unpaid" : o.paymentStatus}</Badge></Td>
            <Td className="tabular-nums">{inr(o.total)}</Td>
          </tr>
        ))}
      </Table>
      <Pager page={page} total={total} size={SIZE} href={(p) => url({ page: String(p) })} />
    </>
  );
}
