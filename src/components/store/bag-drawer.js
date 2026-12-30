"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import Img from "../img";
import { inr } from "@/lib/format";
import { useShop } from "./bag";

export function QtyStepper({ qty, onChange, max = 20, min = 0, name = "item" }) {
  const b = "grid size-9 cursor-pointer place-items-center rounded-md transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-35";
  return (
    <div className="inline-flex items-center rounded-lg border border-line bg-white/60">
      <button type="button" className={b} disabled={qty <= min} onClick={() => onChange(qty - 1)} aria-label={qty === 1 && !min ? `Remove ${name}` : `One less ${name}`}>
        {qty === 1 && !min ? <Trash2 size={15} strokeWidth={1.5} /> : <Minus size={15} strokeWidth={1.7} />}
      </button>
      <span className="min-w-7 text-center text-[15px] font-medium tabular-nums" aria-live="polite">{qty}</span>
      <button type="button" className={b} disabled={qty >= max} onClick={() => onChange(qty + 1)} aria-label={`One more ${name}`}>
        <Plus size={15} strokeWidth={1.7} />
      </button>
    </div>
  );
}

export function BagLine({ item, onQty, max, price }) {
  return (
    <li className="flex gap-4 py-5">
      <Link href={`/product/${item.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-blush">
        <Img image={item.image} sizes="96px" className={item.image.cover ? "object-cover" : "object-contain p-1.5"} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-3">
          <Link href={`/product/${item.slug}`} className="font-display text-[19px] font-medium leading-tight">{item.name}</Link>
          <span className="font-semibold whitespace-nowrap tabular-nums">{inr((price ?? item.price) * item.qty)}</span>
        </div>
        <p className="mt-1 mb-3 text-sm text-muted">{item.variant}</p>
        <QtyStepper qty={item.qty} max={max} onChange={onQty} name={item.name} />
      </div>
    </li>
  );
}

export default function BagDrawer({ c }) {
  const { open, setOpen, bag, setQty } = useShop();
  useEffect(() => {
    if (!open) return;
    const close = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", close);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);
  if (!open) return null;

  const subtotal = bag.reduce((n, i) => n + i.price * i.qty, 0);
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={c.heading}>
      <button className="absolute inset-0 bg-cocoa/35 [animation:fade-in_.2s]" onClick={() => setOpen(false)} aria-label="Close bag" />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-cream shadow-2xl [animation:drawer-in_.3s_cubic-bezier(.2,.8,.2,1)]">
        <div className="flex items-center justify-between px-6 pt-6 pb-3">
          <h2 className="display text-[30px]">{c.heading}</h2>
          <button autoFocus onClick={() => setOpen(false)} className="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-copper/10" aria-label="Close bag">
            <X size={22} strokeWidth={1.5} />
          </button>
        </div>
        {bag.length ? (
          <>
            <ul className="flex-1 divide-y divide-line/60 overflow-y-auto px-6">
              {bag.map((i) => (
                <BagLine key={i.productId + i.variantId} item={i} onQty={(q) => setQty(i, q)} />
              ))}
            </ul>
            <div className="border-t border-line px-6 py-5">
              <p className="mb-4 flex justify-between text-lg font-semibold">
                <span>Subtotal</span>
                <span className="tabular-nums">{inr(subtotal)}</span>
              </p>
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn-forest w-full">{c.checkoutButton}</Link>
              <Link href="/cart" onClick={() => setOpen(false)} className="mt-2 block py-2 text-center text-[15px] font-medium underline underline-offset-4">View bag</Link>
            </div>
          </>
        ) : (
          <div className="grid flex-1 place-content-center justify-items-center gap-3 px-8 text-center">
            <ShoppingBag size={40} strokeWidth={1} className="text-copper" aria-hidden />
            <p className="display text-2xl">{c.emptyTitle}</p>
            <p className="mb-3 text-muted">{c.emptyText}</p>
            <Link href="/shop" onClick={() => setOpen(false)} className="btn-forest">{c.emptyButton}</Link>
          </div>
        )}
      </div>
    </div>
  );
}
