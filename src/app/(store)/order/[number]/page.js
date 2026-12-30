import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { getContent } from "@/lib/content";
import { getCustomer } from "@/lib/auth";
import { collection } from "@/lib/db";
import { fmtDateTime, inr, statusLabel } from "@/lib/format";
import { privateMeta } from "@/lib/seo";
import Img from "@/components/img";
import { Totals } from "@/components/store/totals";

export const generateMetadata = () => privateMeta("Your Order");

const STEPS = ["placed", "confirmed", "packed", "shipped", "delivered"];

export default async function Order({ params, searchParams }) {
  const [{ number }, q] = await Promise.all([params, searchParams]);
  const [order, customer, c] = await Promise.all([(await collection("orders")).findOne({ number: String(number) }), getCustomer(), getContent("checkout")]);
  // Open to whoever holds the private link, or the signed-in customer who placed it.
  const allowed = order && ((typeof q.key === "string" && q.key === order.key) || (customer && order.customerId === customer._id));
  if (!allowed) notFound();
  const at = STEPS.indexOf(order.status);
  const a = order.address;
  const payText = order.payment === "cod" ? "Cash on delivery" : "Online payment";
  const paid = { pending: order.payment === "cod" ? "" : "not completed", paid: "paid", refunded: "refunded" }[order.paymentStatus];
  return (
    <div className="wrap max-w-[1080px] pt-10 pb-[calc(4.5vw+4rem)] lg:pt-14">
      <h1 className="display text-[clamp(2.3rem,4vw,3.8rem)]">{q.placed ? c.success.heading : `Order ${order.number}`}</h1>
      {q.placed && <p className="mt-3 max-w-[60ch] text-lg text-ink/85">{c.success.text}</p>}
      <p className="mt-3 text-muted">Order <b className="text-ink">{order.number}</b>, placed {fmtDateTime(order.createdAt)}</p>

      {at >= 0 ? (
        <ol className="mt-9 grid grid-cols-5">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === at ? "step" : undefined} className="relative text-center text-[13px] sm:text-[15px]">
              {i > 0 && <span className={`absolute top-4 right-1/2 h-0.5 w-full ${i <= at ? "bg-forest" : "bg-line"}`} aria-hidden />}
              <span className={`relative mx-auto mb-2 grid size-8 place-items-center rounded-full ${i <= at ? "bg-forest text-white" : "border border-line bg-cream"}`}>{i <= at && <Check size={16} aria-hidden />}</span>
              <span className={i === at ? "font-semibold" : "text-muted"}>{statusLabel(s)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-7 rounded-xl bg-sand px-5 py-4 font-medium">{statusLabel(order.status)}</p>
      )}

      {order.tracking?.number && (
        <p className="mt-7 rounded-xl bg-blush px-5 py-4">
          {order.tracking.courier || "Courier"} tracking number: <b>{order.tracking.number}</b>
          {order.tracking.url && <a href={order.tracking.url} target="_blank" rel="noopener noreferrer" className="ml-3 text-copper underline underline-offset-4">Track parcel</a>}
        </p>
      )}

      <div className="mt-10 grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="mb-2 text-xl font-semibold">Items</h2>
          <ul className="divide-y divide-line/70">
            {order.lines.map((l) => (
              <li key={l.productId + l.variantId} className="flex items-center gap-4 py-4">
                <span className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-blush"><Img image={l.image} alt="" sizes="80px" className={l.image.cover ? "object-cover" : "object-contain p-1.5"} /></span>
                <span className="flex-1"><Link href={`/product/${l.slug}`} className="font-display text-xl font-medium">{l.name}</Link><span className="block text-[15px] text-muted">{l.variant} × {l.qty}</span></span>
                <span className="font-medium tabular-nums">{inr(l.total)}</span>
              </li>
            ))}
          </ul>
        </section>
        <aside className="space-y-6 self-start rounded-2xl bg-blush p-6">
          <Totals quote={order} checkout />
          <div>
            <h2 className="font-semibold">Payment</h2>
            <p>{payText}{paid && `, ${paid}`}</p>
          </div>
          <div>
            <h2 className="font-semibold">Delivering to</h2>
            <address className="leading-relaxed not-italic">{a.name}<br />{a.line1}{a.line2 && <><br />{a.line2}</>}<br />{a.city}, {a.state} {a.pincode}<br />{a.phone}</address>
          </div>
        </aside>
      </div>
      <Link href="/shop" className="btn-forest mt-10">Continue shopping</Link>
    </div>
  );
}
