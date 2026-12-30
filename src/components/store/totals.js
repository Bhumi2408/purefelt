"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { inr } from "@/lib/format";

export function Coupon({ quote, coupon, setCoupon }) {
  const [value, setValue] = useState(coupon);
  if (quote?.coupon) {
    return (
      <p className="flex items-center justify-between rounded-lg bg-sand px-4 py-2.5 text-[15px]">
        <span><b>{quote.coupon}</b> applied</span>
        <button type="button" onClick={() => { setCoupon(""); setValue(""); }} aria-label="Remove code" className="cursor-pointer rounded p-1 hover:bg-line"><X size={16} /></button>
      </p>
    );
  }
  const apply = () => setCoupon(value.trim().toUpperCase());
  return (
    <div>
      <div className="flex gap-2">
        <input value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } }} placeholder="Discount code" aria-label="Discount code" maxLength={40} className="field py-2.5 uppercase placeholder:normal-case" />
        <button type="button" onClick={apply} disabled={!value.trim()} className="btn-outline px-5">Apply</button>
      </div>
      {coupon && quote?.couponError && <p role="alert" className="mt-2 text-sm text-red-800">{quote.couponError}</p>}
    </div>
  );
}

export function Totals({ quote, checkout }) {
  const row = "flex justify-between gap-4";
  return (
    <dl className="space-y-2.5 tabular-nums">
      <div className={row}><dt>Subtotal</dt><dd>{inr(quote.subtotal)}</dd></div>
      {quote.discount > 0 && <div className={`${row} text-copper`}><dt>Discount</dt><dd>−{inr(quote.discount)}</dd></div>}
      <div className={row}><dt>Delivery</dt><dd>{quote.shipping ? inr(quote.shipping) : "Free"}</dd></div>
      {checkout && quote.codFee > 0 && <div className={row}><dt>Cash on delivery fee</dt><dd>{inr(quote.codFee)}</dd></div>}
      <div className={`${row} border-t border-line pt-3 text-xl font-semibold`}><dt>Total</dt><dd>{inr(quote.total)}</dd></div>
    </dl>
  );
}
