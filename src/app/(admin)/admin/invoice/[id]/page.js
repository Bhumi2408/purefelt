import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/content";
import { collection } from "@/lib/db";
import { fmtDate, inr } from "@/lib/format";
import PrintButton from "@/components/admin/print-button";

export const metadata = { title: "Invoice", robots: { index: false } };

export default async function Invoice({ params }) {
  await requireAdmin();
  const [o, s] = await Promise.all([(await collection("orders")).findOne({ _id: (await params).id }), getSettings()]);
  if (!o) notFound();
  const a = o.address;
  return (
    <main className="mx-auto min-h-screen max-w-[800px] bg-white p-10 text-[14.5px] leading-relaxed text-black print:p-0">
      <PrintButton />
      <header className="flex justify-between gap-8 border-b border-black/20 pb-6">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/purefelt-logo.webp" alt={s.storeName} className="mb-3 h-20" />
          <p className="whitespace-pre-line">{[s.legalName, s.address, s.phone, s.email, s.gstin && `GSTIN ${s.gstin}`].filter(Boolean).join("\n")}</p>
        </div>
        <div className="text-right"><h1 className="text-2xl font-semibold">Invoice</h1><p>{o.number}<br />{fmtDate(o.createdAt)}<br />{o.payment === "cod" ? "Cash on delivery" : "Online payment"}</p></div>
      </header>
      <section className="py-6"><h2 className="font-semibold">Deliver to</h2><p>{a.name}<br />{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}, {a.state} {a.pincode}<br />{a.phone}</p></section>
      <table className="w-full text-left">
        <thead><tr className="border-y border-black/20"><th className="py-2">Item</th><th>Price</th><th>Qty</th><th className="text-right">Amount</th></tr></thead>
        <tbody>{o.lines.map((l) => <tr key={l.productId + l.variantId} className="border-b border-black/10"><td className="py-2">{l.name}, {l.variant}</td><td>{inr(l.price)}</td><td>{l.qty}</td><td className="text-right">{inr(l.total)}</td></tr>)}</tbody>
      </table>
      <dl className="mt-4 ml-auto w-64">
        {[["Subtotal", inr(o.subtotal)], o.discount && ["Discount", `−${inr(o.discount)}`], ["Delivery", o.shipping ? inr(o.shipping) : "Free"], o.codFee && ["COD fee", inr(o.codFee)]].filter(Boolean).map(([k, v]) => <div key={k} className="flex justify-between py-0.5"><dt>{k}</dt><dd>{v}</dd></div>)}
        <div className="mt-1 flex justify-between border-t border-black/20 pt-2 text-lg font-semibold"><dt>Total</dt><dd>{inr(o.total)}</dd></div>
      </dl>
    </main>
  );
}
