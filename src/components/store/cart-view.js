"use client";

import Link from "next/link";
import { useState } from "react";
import { inr } from "@/lib/format";
import { useShop } from "./bag";
import { BagLine } from "./bag-drawer";
import { Coupon, Totals } from "./totals";
import { useQuote } from "./use-quote";

export const readCoupon = () => {
  try {
    return sessionStorage.getItem("pf_code") || "";
  } catch {
    return "";
  }
};
export const keepCoupon = (code) => {
  try {
    sessionStorage.setItem("pf_code", code);
  } catch {}
};

export function EmptyBag({ c }) {
  return (
    <div className="mx-auto max-w-md py-24 text-center">
      <h1 className="display text-4xl">{c.emptyTitle}</h1>
      <p className="mt-3 mb-7 text-muted">{c.emptyText}</p>
      <Link href="/shop" className="btn-forest">{c.emptyButton}</Link>
    </div>
  );
}

export default function CartView({ c }) {
  const { setQty } = useShop();
  const [coupon, setCouponState] = useState("");
  const { quote, failed, notice, bag, ready } = useQuote(coupon, "");
  const setCoupon = (v) => { setCouponState(v); keepCoupon(v); };
  if (!ready) return <div className="min-h-[50vh]" />;
  if (!bag.length) return <EmptyBag c={c} />;
  const live = (i) => quote?.lines.find((l) => l.productId === i.productId && l.variantId === i.variantId);
  const away = quote?.freeShippingAbove ? quote.freeShippingAbove - (quote.subtotal - quote.discount) : 0;
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
      <div>
        <h1 className="display text-[clamp(2.4rem,4vw,3.8rem)]">{c.heading}</h1>
        {notice && <p role="status" className="mt-4 rounded-lg bg-sand px-4 py-3">{notice}</p>}
        <ul className="mt-3 divide-y divide-line/70">
          {bag.map((i) => <BagLine key={i.productId + i.variantId} item={i} price={live(i)?.price} max={live(i)?.stock} onQty={(q) => setQty(i, q)} />)}
        </ul>
      </div>
      <aside className="space-y-5 rounded-2xl bg-blush p-6 lg:sticky lg:top-28 lg:p-8" aria-label="Order summary">
        {away > 0 && <p className="text-[15px]">Add {inr(away)} more for free delivery.</p>}
        <Coupon quote={quote} coupon={coupon} setCoupon={setCoupon} />
        {quote ? <Totals quote={quote} /> : <p className="py-10 text-center text-muted">{failed ? "We could not load prices. Please refresh the page." : "Checking prices…"}</p>}
        <Link href="/checkout" className="btn-forest min-h-12 w-full text-base">{c.checkoutButton}</Link>
        <Link href="/shop" className="block text-center text-[15px] font-medium underline underline-offset-4">Continue shopping</Link>
      </aside>
    </div>
  );
}
