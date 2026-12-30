"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Star } from "lucide-react";
import Img from "../img";
import { inr } from "@/lib/format";
import { cardToItem, useShop } from "./bag";

export function WishButton({ slug, name, className = "" }) {
  const { wishlist, toggleWish, ready } = useShop();
  const on = ready && wishlist.includes(slug);
  return (
    <button
      type="button"
      onClick={() => toggleWish(slug)}
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      className={`grid size-10 cursor-pointer place-items-center rounded-full text-cocoa transition-colors hover:bg-copper/10 ${className}`}
    >
      <Heart size={22} strokeWidth={1.4} className={on ? "fill-copper text-copper" : ""} />
    </button>
  );
}

export function Price({ price, compareAt, className = "" }) {
  return (
    <span className={`font-semibold tabular-nums ${className}`}>
      {inr(price)}
      {compareAt > price && <s className="ml-2 text-[.82em] font-normal text-muted">{inr(compareAt)}</s>}
    </span>
  );
}

export function Stars({ value, size = 15 }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} strokeWidth={1.3} className={n <= Math.round(value) ? "fill-copper text-copper" : "text-line"} aria-hidden />
      ))}
    </span>
  );
}

function AddButton({ p, label, soldOut, className = "" }) {
  const { add } = useShop();
  return (
    <button type="button" disabled={!p.inStock} onClick={() => add(cardToItem(p))} className={`btn-forest min-h-10 px-3.5 text-sm whitespace-nowrap ${className}`} aria-label={`${p.inStock ? label : soldOut}: ${p.name}`}>
      <ShoppingBag size={17} strokeWidth={1.5} aria-hidden />
      {p.inStock ? label : soldOut}
    </button>
  );
}

/** Wide card used on the home page: bottle on the left, details on the right. */
export function FeatureCard({ p, label, soldOut = "Sold Out" }) {
  return (
    <article className="group relative grid grid-cols-[52%_1fr] items-center overflow-hidden rounded-2xl bg-gradient-to-br from-blush to-[#fbf1ea]">
      <WishButton slug={p.slug} name={p.name} className="absolute top-2 right-2 z-10" />
      <Link href={`/product/${p.slug}`} className="relative block aspect-[1/1.18] self-end" tabIndex={-1} aria-hidden>
        <Img image={p.image} alt="" sizes="(min-width:1024px) 240px, 50vw" className={`transition-transform duration-500 group-hover:scale-[1.03] ${p.image.cover ? "object-cover" : "object-contain object-bottom p-2 pb-1"}`} />
      </Link>
      <div className="py-6 pr-4 pl-2">
        <h3 className="pr-7 font-display text-[23px] font-medium leading-tight tracking-[-0.01em] sm:max-lg:pr-0 min-[1440px]:pr-0">
          <Link href={`/product/${p.slug}`}>{p.name}</Link>
        </h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-ink/80">
          {p.subtitle}
          <br />
          {p.variantLabel}
        </p>
        <Price price={p.price} compareAt={p.compareAt} className="mt-2 mb-3 block text-lg" />
        <AddButton p={p} label={label} soldOut={soldOut} />
      </div>
    </article>
  );
}

/** Upright card used in the shop and in related products. */
export function ProductCard({ p, label = "Add to Bag", soldOut = "Sold Out", eager }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-gradient-to-b from-blush to-[#fbf1ea]">
      {p.badge && <span className="absolute top-4 left-4 z-10 rounded-full bg-cocoa px-3 py-1 text-xs font-medium text-cream">{p.badge}</span>}
      <WishButton slug={p.slug} name={p.name} className="absolute top-2.5 right-2.5 z-10" />
      <Link href={`/product/${p.slug}`} className="relative block aspect-[1/1.02] overflow-hidden" tabIndex={-1} aria-hidden>
        <Img image={p.image} alt="" eager={eager} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className={`transition-transform duration-500 group-hover:scale-[1.03] ${p.image.cover ? "object-cover" : "object-contain p-6"}`} />
      </Link>
      <div className="flex flex-1 flex-col px-5 pt-1 pb-5 sm:px-6 sm:pb-6">
        <h3 className="font-display text-2xl font-medium leading-tight">
          <Link href={`/product/${p.slug}`}>{p.name}</Link>
        </h3>
        <p className="mt-1 text-[15px] text-muted">{p.subtitle}{p.variantLabel && !p.subtitle.includes(p.variantLabel) ? `, ${p.variantLabel}` : ""}</p>
        {p.rating.count > 0 && (
          <p className="mt-2 flex items-center gap-2 text-sm text-muted"><Stars value={p.rating.avg} /> {p.rating.count}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
          <Price price={p.price} compareAt={p.compareAt} className="text-lg" />
          {p.variantCount > 1 ? (
            <Link href={`/product/${p.slug}`} className="btn-forest min-h-10 px-4 text-sm">Choose size</Link>
          ) : (
            <AddButton p={p} label={label} soldOut={soldOut} />
          )}
        </div>
      </div>
    </article>
  );
}
