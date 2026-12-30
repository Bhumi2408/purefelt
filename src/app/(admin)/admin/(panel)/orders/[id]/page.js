import Link from "next/link";
import { notFound } from "next/navigation";
import { Printer } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { fmtDateTime, inr, statusLabel } from "@/lib/format";
import { OrderForm, PaymentButtons } from "@/components/admin/forms";
import { Thumb } from "@/components/admin/media-picker";
import { Badge, Title, card, orderTone, plain } from "@/components/admin/ui";

export const metadata = { title: "Order" };

export default async function OrderDetail({ params }) {
  await requireAdmin();
  const order = await (await collection("orders")).findOne({ _id: (await params).id });
  if (!order) notFound();
  const a = order.address;
  const row = (label, value) => <div className="flex justify-between py-1"><dt>{label}</dt><dd className="tabular-nums">{value}</dd></div>;
  return (
    <>
      <Title back={["Orders", "/admin/orders"]} text={fmtDateTime(order.createdAt)} action={<Link href={`/admin/invoice/${order._id}`} target="_blank" className={plain}><Printer size={16} aria-hidden /> Print invoice</Link>}>
        {order.number} <span className="ml-2 align-middle"><Badge tone={orderTone[order.status]}>{statusLabel(order.status)}</Badge></span>
      </Title>
      {order.warning && <p role="alert" className="mb-5 rounded-lg bg-[#fbe4e0] px-4 py-3 text-[15px] text-[#8a1f11]">{order.warning}</p>}
      <div className="grid items-start gap-5 xl:grid-cols-[1.7fr_1fr]">
        <div className="space-y-5">
          <section className={`${card} p-5`}>
            <h2 className="mb-2 text-base font-semibold">Items</h2>
            <ul className="divide-y divide-[#efece7]">
              {order.lines.map((l) => <li key={l.productId + l.variantId} className="flex items-center gap-4 py-3 text-[15px]"><Thumb src={l.image.src} className="size-14 rounded-md" /><span className="flex-1"><Link href={`/admin/products/${l.productId}`} className="font-medium hover:underline">{l.name}</Link><span className="block text-sm text-[#6d665d]">{l.variant}{l.sku && `, ${l.sku}`}</span></span><span className="text-[#6d665d] tabular-nums">{inr(l.price)} × {l.qty}</span><span className="w-24 text-right font-medium tabular-nums">{inr(l.total)}</span></li>)}
            </ul>
            <dl className="mt-3 ml-auto max-w-72 border-t border-[#efece7] pt-3 text-[15px]">
              {row("Subtotal", inr(order.subtotal))}
              {order.discount > 0 && row(`Discount (${order.coupon})`, `−${inr(order.discount)}`)}
              {row("Delivery", order.shipping ? inr(order.shipping) : "Free")}
              {order.codFee > 0 && row("COD fee", inr(order.codFee))}
              <div className="mt-1 flex justify-between border-t border-[#efece7] pt-2 text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums">{inr(order.total)}</dd></div>
            </dl>
          </section>
          <div className="grid gap-5 md:grid-cols-2">
            <section className={`${card} p-5 text-[15px]`}>
              <h2 className="mb-2 text-base font-semibold">Customer</h2>
              <p><a href={`mailto:${order.email}`} className="underline underline-offset-4">{order.email}</a><br /><a href={`tel:+91${order.phone}`} className="underline underline-offset-4">{order.phone}</a></p>
              <address className="mt-3 leading-relaxed not-italic">{a.name}<br />{a.line1}{a.line2 && <><br />{a.line2}</>}<br />{a.city}, {a.state} {a.pincode}</address>
              {order.note && <p className="mt-3 rounded-lg bg-[#fbedcf] px-3 py-2">Customer note: {order.note}</p>}
            </section>
            <section className={`${card} p-5 text-[15px]`}>
              <h2 className="mb-2 text-base font-semibold">Payment</h2>
              <p className="mb-1">{order.payment === "cod" ? "Cash on delivery" : "Online (Razorpay)"}</p>
              <p className="mb-4"><Badge tone={{ paid: "green", refunded: "grey" }[order.paymentStatus] || "amber"}>{{ pending: "Not paid", paid: "Paid", refunded: "Refunded" }[order.paymentStatus]}</Badge></p>
              {order.razorpay?.paymentId && <p className="mb-4 text-sm break-all text-[#6d665d]">Payment ID {order.razorpay.paymentId}</p>}
              {order.status !== "pending_payment" && <PaymentButtons order={{ _id: order._id, paymentStatus: order.paymentStatus }} />}
            </section>
          </div>
          <section className={`${card} p-5`}>
            <h2 className="mb-3 text-base font-semibold">History</h2>
            <ol className="space-y-2 text-[15px]">{[...order.timeline].reverse().map((t, i) => <li key={i} className="flex flex-wrap gap-x-3"><b className="font-medium">{statusLabel(t.status)}</b><span className="text-[#6d665d]">{fmtDateTime(t.at)}{t.note && `. ${t.note}`}</span></li>)}</ol>
          </section>
        </div>
        <OrderForm key={order.status} order={{ _id: order._id, status: order.status, tracking: order.tracking, adminNote: order.adminNote }} />
      </div>
    </>
  );
}
