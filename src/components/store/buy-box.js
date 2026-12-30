"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useShop } from "./bag";
import { QtyStepper } from "./bag-drawer";
import { Price, WishButton } from "./product-card";
import { track } from "./track";

export default function BuyBox({ product: p, l, lowStockAt }) {
  const { add } = useShop();
  const router = useRouter();
  const [id, setId] = useState((p.variants.find((v) => v.stock > 0) || p.variants[0])?.id);
  const [qty, setQty] = useState(1);
  const v = p.variants.find((x) => x.id === id) || p.variants[0];
  const price = v?.price;

  useEffect(() => {
    track("view_item", { value: price, items: [{ item_id: p.id, item_name: p.name, price }] });
  }, [p.id, p.name, price]);

  if (!v) return null;
  const inStock = v.stock > 0;
  const item = { productId: p.id, variantId: v.id, slug: p.slug, name: p.name, subtitle: p.subtitle, variant: v.label, price: v.price, image: p.image, stock: v.stock };
  const addNow = () => add(item, qty);

  return (
    <div className="mt-6">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <Price price={v.price} compareAt={v.compareAt} className="text-[28px]" />
        <span className="text-sm text-muted">{l.taxNote}</span>
      </p>

      <fieldset className="mt-5">
        <legend className="label">{l.sizeLabel}</legend>
        <div className="flex flex-wrap gap-2.5">
          {p.variants.map((x) => (
            <label key={x.id} className="cursor-pointer rounded-lg border border-line bg-white/60 px-5 py-2.5 text-[15px] font-medium transition-colors has-checked:border-forest has-checked:bg-forest has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-copper">
              <input type="radio" name="size" className="sr-only" checked={x.id === v.id} onChange={() => { setId(x.id); setQty(1); }} />
              {x.label}
            </label>
          ))}
        </div>
      </fieldset>

      {inStock && v.stock <= lowStockAt && <p className="mt-4 text-[15px] font-medium text-copper">{l.lowStock.replace("{count}", v.stock)}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {inStock && <QtyStepper min={1} qty={qty} max={Math.min(20, v.stock)} onChange={(n) => setQty(Math.max(1, n))} name={p.name} />}
        <button type="button" disabled={!inStock} onClick={addNow} className="btn-forest min-h-12 flex-1 text-base">
          <ShoppingBag size={18} strokeWidth={1.5} aria-hidden /> {inStock ? l.addToBag : l.soldOut}
        </button>
        <WishButton slug={p.slug} name={p.name} className="size-12 border border-line" />
      </div>
      {inStock && (
        <button type="button" onClick={() => { add(item, qty, { silent: true }); router.push("/checkout"); }} className="btn-outline mt-3 min-h-12 w-full text-base">
          {l.buyNow}
        </button>
      )}

      <div className="buy-bar fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-cream/95 px-5 py-3 backdrop-blur-sm lg:hidden">
        <span className="min-w-0">
          <span className="block truncate font-display text-lg leading-tight font-medium">{p.name}</span>
          <Price price={v.price} className="text-[15px]" />
        </span>
        <button type="button" disabled={!inStock} onClick={addNow} className="btn-forest shrink-0">{inStock ? l.addToBag : l.soldOut}</button>
      </div>
    </div>
  );
}
