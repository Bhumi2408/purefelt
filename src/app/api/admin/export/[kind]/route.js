import { getAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { fmtDateTime, statusLabel } from "@/lib/format";

const EXPORTS = {
  orders: [
    ["Order", "Date", "Status", "Payment", "Payment status", "Name", "Email", "Phone", "Address", "City", "State", "PIN", "Items", "Subtotal", "Discount", "Code", "Delivery", "COD fee", "Total"],
    (o) => [o.number, fmtDateTime(o.createdAt), statusLabel(o.status), o.payment, o.paymentStatus, o.address.name, o.email, o.phone, [o.address.line1, o.address.line2].filter(Boolean).join(", "), o.address.city, o.address.state, o.address.pincode, o.lines.map((l) => `${l.name} ${l.variant} x${l.qty}`).join("; "), o.subtotal, o.discount, o.coupon, o.shipping, o.codFee, o.total],
  ],
  customers: [["Name", "Email", "Phone", "Joined"], (c) => [c.name, c.email, c.phone, fmtDateTime(c.createdAt)]],
  subscribers: [["Email", "Joined"], (s) => [s.email, fmtDateTime(s.createdAt)]],
};

// A leading = + - or @ would run as a formula in Excel.
const cell = (v) => {
  const s = String(v ?? "");
  return `"${(typeof v !== "number" && /^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
};

export async function GET(_request, { params }) {
  if (!(await getAdmin())) return new Response("Please sign in", { status: 401 });
  const { kind } = await params;
  if (!Object.hasOwn(EXPORTS, kind)) return new Response("Not found", { status: 404 });
  const [head, row] = EXPORTS[kind];
  const docs = await (await collection(kind)).find().sort({ createdAt: -1 }).toArray();
  const csv = "\ufeff" + [head, ...docs.map(row)].map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="purefelt-${kind}.csv"`, "cache-control": "no-store" } });
}
