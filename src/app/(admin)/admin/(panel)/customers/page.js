import { Download } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { customerResetLink } from "@/lib/actions/admin";
import { fmtDate, inr } from "@/lib/format";
import { escapeRegex, int, str } from "@/lib/validate";
import { ActionButton } from "@/components/admin/use-save";
import { Pager, Table, Td, Title, input, plain } from "@/components/admin/ui";

export const metadata = { title: "Customers" };
const SIZE = 30;

export default async function Customers({ searchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = str(sp.q, 80);
  const page = int(sp.page, 1, 10000);
  const rx = { $regex: escapeRegex(q), $options: "i" };
  const filter = q ? { $or: [{ name: rx }, { email: rx }, { phone: rx }] } : {};
  const col = await collection("customers");
  const [list, total] = await Promise.all([col.find(filter, { projection: { name: 1, email: 1, phone: 1, createdAt: 1 } }).sort({ createdAt: -1 }).skip((page - 1) * SIZE).limit(SIZE).toArray(), col.countDocuments(filter)]);
  const stats = await (await collection("orders")).aggregate([{ $match: { customerId: { $in: list.map((c) => c._id) }, status: { $nin: ["pending_payment", "cancelled", "returned"] } } }, { $group: { _id: "$customerId", count: { $sum: 1 }, total: { $sum: "$total" } } }]).toArray();
  return (
    <>
      <Title text="People with an account. Guest buyers appear under Orders." action={<a download href="/api/admin/export/customers" className={plain}><Download size={16} aria-hidden /> Export CSV</a>}>Customers</Title>
      <form className="mb-4 flex gap-3"><input name="q" type="search" defaultValue={q} placeholder="Name, email or phone" aria-label="Search customers" className={`${input} max-w-sm`} /><button className={plain}>Search</button></form>
      <Table head={["Customer", "Phone", "Joined", "Orders", "Spent", ""]} count={list.length} empty={q ? "No customers match this search." : "No customer accounts yet."}>
        {list.map((c) => {
          const s = stats.find((x) => x._id === c._id);
          return <tr key={c._id}><Td><b className="font-medium">{c.name}</b><span className="block text-sm text-[#6d665d]">{c.email}</span></Td><Td>{c.phone}</Td><Td className="whitespace-nowrap">{fmtDate(c.createdAt)}</Td><Td>{s?.count || 0}</Td><Td className="tabular-nums">{inr(s?.total)}</Td><Td><ActionButton tone="link" action={customerResetLink.bind(null, c._id)}>Password reset link</ActionButton></Td></tr>;
        })}
      </Table>
      <Pager page={page} total={total} size={SIZE} href={(p) => `/admin/customers?${new URLSearchParams({ ...(q && { q }), page: p })}`} />
    </>
  );
}
