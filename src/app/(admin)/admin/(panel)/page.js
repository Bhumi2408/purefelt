import Link from "next/link";
import { CircleAlert } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/content";
import { collection } from "@/lib/db";
import { fmtDateTime, inr, statusLabel } from "@/lib/format";
import { mailReady } from "@/lib/mail";
import { onlineReady } from "@/lib/razorpay";
import SalesChart from "@/components/admin/sales-chart";
import { Badge, Table, Td, Title, card, orderTone } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };

const DAY = 864e5;
const dayKey = (d) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const LIVE = { status: { $nin: ["pending_payment", "cancelled", "returned"] } };

async function load() {
  const orders = await collection("orders");
  const products = await collection("products");
  const s = await getSettings();
  const now = Date.now();
  const since = new Date(now - 30 * DAY);
  const [byDay, before, toShip, recent, low] = await Promise.all([
    orders.aggregate([{ $match: { ...LIVE, createdAt: { $gte: since } } }, { $group: { _id: { $dateToString: { date: "$createdAt", format: "%Y-%m-%d", timezone: "Asia/Kolkata" } }, total: { $sum: "$total" }, count: { $sum: 1 } } }]).toArray(),
    orders.aggregate([{ $match: { ...LIVE, createdAt: { $gte: new Date(now - 60 * DAY), $lt: since } } }, { $group: { _id: null, total: { $sum: "$total" } } }]).toArray(),
    orders.countDocuments({ status: { $in: ["placed", "confirmed", "packed"] } }),
    orders.find().sort({ createdAt: -1 }).limit(6).toArray(),
    products.aggregate([{ $match: { status: "active" } }, { $unwind: "$variants" }, { $match: { "variants.stock": { $lte: s.lowStockAt } } }, { $sort: { "variants.stock": 1 } }, { $limit: 8 }, { $project: { name: 1, label: "$variants.label", stock: "$variants.stock" } }]).toArray(),
  ]);
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now - (29 - i) * DAY);
    const hit = byDay.find((x) => x._id === dayKey(d));
    return { key: dayKey(d), label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }), total: hit?.total || 0, count: hit?.count || 0 };
  });
  return { s, days, before: before[0]?.total || 0, toShip, recent, low };
}

export default async function Dashboard({ searchParams }) {
  await requireAdmin();
  const { denied } = await searchParams;
  const { s, days, before, toShip, recent, low } = await load();
  const sales = days.reduce((n, d) => n + d.total, 0);
  const count = days.reduce((n, d) => n + d.count, 0);
  const change = before ? Math.round(((sales - before) / before) * 100) : null;
  const tiles = [
    ["Sales, last 30 days", inr(sales), change === null ? "" : `${change >= 0 ? "Up" : "Down"} ${Math.abs(change)}% on the 30 days before`],
    ["Orders, last 30 days", count, ""],
    ["Average order", inr(count ? Math.round(sales / count) : 0), ""],
    ["Waiting to ship", toShip, ""],
  ];
  const setup = [
    [/localhost|127\.0\.0\.1/.test(s.siteUrl), "Add your real website address", "/admin/seo"],
    [!s.email, "Add your contact email, phone and address", "/admin/settings"],
    [!onlineReady(), "Add Razorpay keys to accept online payments", "/admin/settings"],
    [!mailReady(), "Add email (SMTP) details to send order emails", "/admin/settings"],
  ].filter(([todo]) => todo);

  return (
    <>
      <Title>Dashboard</Title>
      {denied && <p role="alert" className="mb-5 rounded-lg bg-[#fbedcf] px-4 py-3 text-[15px] text-[#6b4500]">Only an owner can change that.</p>}
      {setup.length > 0 && (
        <section className={`${card} mb-5 p-5`}>
          <h2 className="flex items-center gap-2 text-base font-semibold"><CircleAlert size={18} className="text-[#a56a00]" aria-hidden /> Before you launch</h2>
          <ul className="mt-3 grid gap-x-8 gap-y-2 text-[15px] md:grid-cols-2">{setup.map(([, label, href]) => <li key={label}><Link href={href} className="underline decoration-[#cfc8bd] underline-offset-4 hover:decoration-ink">{label}</Link></li>)}</ul>
        </section>
      )}
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {tiles.map(([label, value, note]) => <div key={label} className={`${card} p-4 sm:p-5`}><dt className="text-[14.5px] text-[#6d665d]">{label}</dt><dd className="mt-1.5 text-[24px] font-semibold tracking-[-0.02em] sm:text-[28px]">{value}</dd>{note && <dd className="mt-1 text-sm text-[#6d665d]">{note}</dd>}</div>)}
      </dl>
      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[2fr_1fr]">
        <section className={`${card} p-5`}><h2 className="mb-1 text-base font-semibold">Sales by day</h2><SalesChart days={days} /></section>
        <section className={`${card} p-5`}>
          <h2 className="mb-3 text-base font-semibold">Low stock</h2>
          {low.length ? <ul className="divide-y divide-[#efece7]">{low.map((p) => <li key={p._id + p.label}><Link href={`/admin/products/${p._id}`} className="flex justify-between gap-3 py-2.5 text-[15px] hover:underline"><span>{p.name}, {p.label}</span><Badge tone={p.stock ? "amber" : "red"}>{p.stock ? `${p.stock} left` : "Sold out"}</Badge></Link></li>)}</ul> : <p className="text-[15px] text-[#6d665d]">Everything is well stocked.</p>}
        </section>
      </div>
      <div className="mt-7 mb-3 flex items-center justify-between"><h2 className="text-base font-semibold">Recent orders</h2><Link href="/admin/orders" className="text-[15px] underline underline-offset-4">All orders</Link></div>
      <Table head={["Order", "Customer", "Placed", "Status", "Total"]} count={recent.length} empty="No orders yet.">
        {recent.map((o) => (
          <tr key={o._id} className="hover:bg-[#fbfaf8]">
            <Td><Link href={`/admin/orders/${o._id}`} className="font-medium underline underline-offset-4">{o.number}</Link></Td>
            <Td>{o.address.name}</Td><Td className="whitespace-nowrap">{fmtDateTime(o.createdAt)}</Td><Td><Badge tone={orderTone[o.status]}>{statusLabel(o.status)}</Badge></Td><Td className="tabular-nums">{inr(o.total)}</Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
