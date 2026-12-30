"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { abandonPayment, confirmPayment, placeOrder } from "@/lib/actions/shop";
import { INDIAN_STATES, inr } from "@/lib/format";
import Img from "../img";
import { EmptyBag, keepCoupon, readCoupon } from "./cart-view";
import { Coupon, Totals } from "./totals";
import { track } from "./track";
import { useShop } from "./bag";
import { useQuote } from "./use-quote";

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = resolve;
    s.onerror = reject;
    document.body.appendChild(s);
  });
}

function Field({ name, label, error, className = "", ...props }) {
  return (
    <label className={className}>
      <span className="label">{label}</span>
      <input name={name} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} className="field" {...props} />
      {error && <span id={`${name}-error`} className="mt-1 block text-sm text-red-800">{error}</span>}
    </label>
  );
}

export default function CheckoutView({ c, cart, saved, storeName }) {
  const router = useRouter();
  const { replaceBag } = useShop();
  const [coupon, setCouponState] = useState(() => (typeof window === "undefined" ? "" : readCoupon()));
  const [choice, setChoice] = useState("");
  const [status, setStatus] = useState({});
  const [busy, setBusy] = useState("");
  const [done, setDone] = useState(false);
  const form = useRef(null);
  const first = useQuote(coupon, choice || "cod");
  const { quote, notice, failed, bag, ready, refresh } = first;
  const payment = choice || (quote?.methods.online ? "online" : "cod");
  const setCoupon = (v) => { setCouponState(v); keepCoupon(v); };
  const begun = useRef(false);

  useEffect(() => {
    if (!quote?.lines.length || begun.current) return;
    begun.current = true;
    track("begin_checkout", { value: quote.total, items: quote.lines.map((l) => ({ item_id: l.productId, item_name: l.name, price: l.price, quantity: l.qty })) });
  }, [quote]);

  // The default method can differ from the one first priced, so settle on it once methods are known.
  const priced = !choice && payment === "online" && quote?.codFee ? { ...quote, total: quote.total - quote.codFee, codFee: 0 } : quote;

  if (!ready || done) return <div className="grid min-h-[50vh] place-items-center text-muted">{done && "Opening your order…"}</div>;
  if (!bag.length) return <EmptyBag c={cart} />;

  const finish = ({ number, key }) => {
    setDone(true);
    track("purchase", { transaction_id: number, value: priced.total, items: priced.lines.map((l) => ({ item_id: l.productId, item_name: l.name, price: l.price, quantity: l.qty })) });
    keepCoupon("");
    replaceBag([]);
    router.replace(`/order/${number}?key=${key}&placed=1`);
  };

  async function pay(order, address) {
    try {
      await loadRazorpay();
    } catch {
      await abandonPayment(order.number, order.key);
      setBusy("");
      setStatus({ error: "The payment window could not load. Please check your connection and try again." });
      return;
    }
    const rzp = new window.Razorpay({
      key: order.razorpay.key, order_id: order.razorpay.orderId, amount: order.razorpay.amount, currency: "INR", name: storeName,
      description: `Order ${order.number}`, prefill: { name: address.name, email: address.email, contact: address.phone }, theme: { color: "#13291c" },
      handler: async (response) => {
        setBusy("Confirming your payment…");
        const r = await confirmPayment(response).catch(() => ({ error: "We could not confirm your payment. Please contact us with your order number " + order.number + "." }));
        if (r.error) { setBusy(""); setStatus({ error: r.error }); } else finish(order);
      },
      modal: {
        ondismiss: async () => {
          await abandonPayment(order.number, order.key).catch(() => {});
          setBusy("");
          setStatus({ error: "Payment was not completed. Your bag is still here when you are ready." });
          refresh();
        },
      },
    });
    setBusy("Waiting for payment…");
    rzp.open();
  }

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(form.current));
    setBusy("Placing your order…");
    setStatus({});
    let r;
    try {
      r = await placeOrder({ address: data, note: data.note, payment, coupon: quote.coupon, expectedTotal: priced.total, items: bag.map(({ productId, variantId, qty }) => ({ productId, variantId, qty })) });
    } catch {
      r = { error: "Something went wrong on our side. Your order was not placed. Please try again." };
    }
    if (r.error) {
      setBusy("");
      setStatus(r);
      if (r.refresh) refresh();
      const bad = r.errors && Object.keys(r.errors)[0];
      if (bad) form.current.elements[bad]?.focus();
      return;
    }
    if (r.razorpay) await pay(r, data);
    else finish(r);
  }

  const err = status.errors || {};
  const option = (value, title, body) =>
    quote?.methods[value] && (
      <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-line bg-white/60 px-5 py-4 transition-colors has-checked:border-forest has-checked:bg-white has-focus-visible:outline-2 has-focus-visible:outline-copper">
        <input type="radio" name="payment" value={value} checked={payment === value} onChange={() => setChoice(value)} className="size-4.5 accent-forest" />
        <span><b className="block font-semibold">{title}{value === "cod" && quote.codFee > 0 && ` (+${inr(quote.codFee)})`}</b><span className="text-[15px] text-muted">{body}</span></span>
      </label>
    );

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid items-start gap-10 lg:grid-cols-[1.45fr_1fr] lg:gap-16">
      <div>
        <h1 className="display text-[clamp(2.4rem,4vw,3.8rem)]">{c.heading}</h1>
        {notice && <p role="status" className="mt-4 rounded-lg bg-sand px-4 py-3">{notice}</p>}

        <h2 className="mt-7 mb-4 text-xl font-semibold">Contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="email" type="email" label="Email" autoComplete="email" defaultValue={saved.email} error={err.email} />
          <Field name="phone" type="tel" inputMode="numeric" label="Mobile number" autoComplete="tel-national" defaultValue={saved.phone} error={err.phone} />
        </div>

        <h2 className="mt-9 mb-4 text-xl font-semibold">Delivery address</h2>
        <div className="grid gap-4 sm:grid-cols-6">
          <Field className="sm:col-span-6" name="name" label="Full name" autoComplete="name" defaultValue={saved.name} error={err.name} />
          <Field className="sm:col-span-6" name="line1" label="House number and street" autoComplete="address-line1" defaultValue={saved.line1} error={err.line1} />
          <Field className="sm:col-span-6" name="line2" label="Area or landmark (optional)" autoComplete="address-line2" defaultValue={saved.line2} />
          <Field className="sm:col-span-2" name="pincode" inputMode="numeric" maxLength={6} label="PIN code" autoComplete="postal-code" defaultValue={saved.pincode} error={err.pincode} />
          <Field className="sm:col-span-2" name="city" label="City" autoComplete="address-level2" defaultValue={saved.city} error={err.city} />
          <label className="sm:col-span-2">
            <span className="label">State</span>
            <select name="state" autoComplete="address-level1" defaultValue={saved.state || ""} aria-invalid={Boolean(err.state)} className="field cursor-pointer">
              <option value="" disabled>Choose</option>
              {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
            {err.state && <span className="mt-1 block text-sm text-red-800">{err.state}</span>}
          </label>
          <Field className="sm:col-span-6" name="note" label="Note for us (optional)" maxLength={500} />
        </div>

        <h2 className="mt-9 mb-4 text-xl font-semibold">Payment</h2>
        <div className="grid gap-3">
          {option("online", c.onlineLabel, c.onlineText)}
          {option("cod", c.codLabel, c.codText)}
          {quote && !quote.methods.online && !quote.methods.cod && <p className="rounded-xl bg-sand px-5 py-4">No payment method is available for this order right now. Please contact us.</p>}
        </div>
      </div>

      <aside className="space-y-5 rounded-2xl bg-blush p-6 lg:sticky lg:top-28 lg:p-8" aria-label="Order summary">
        <ul className="space-y-4">
          {bag.map((i) => (
            <li key={i.productId + i.variantId} className="flex items-center gap-4">
              <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-cream"><Img image={i.image} alt="" sizes="64px" className={i.image.cover ? "object-cover" : "object-contain p-1"} /></span>
              <span className="min-w-0 flex-1"><b className="block font-display text-lg leading-tight font-medium">{i.name}</b><span className="text-sm text-muted">{i.variant} × {i.qty}</span></span>
              <span className="font-medium tabular-nums">{inr(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <Coupon quote={quote} coupon={coupon} setCoupon={setCoupon} />
        {priced ? <Totals quote={priced} checkout /> : <p className="py-8 text-center text-muted">{failed ? "We could not load prices. Please refresh the page." : "Checking prices…"}</p>}
        {status.error && <p role="alert" className="rounded-lg border border-red-800/30 bg-red-50 px-4 py-3 text-[15px] text-red-900">{status.error}</p>}
        <button disabled={Boolean(busy) || !priced?.lines.length || !quote.methods[payment]} className="btn-forest min-h-13 w-full text-base">
          {busy || (payment === "online" ? `Pay ${inr(priced?.total)}` : c.button)}
        </button>
      </aside>
    </form>
  );
}
