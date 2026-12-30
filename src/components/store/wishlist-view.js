"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getCards } from "@/lib/actions/shop";
import { useShop } from "./bag";
import { ProductCard } from "./product-card";

export default function WishlistView({ c, labels }) {
  const { wishlist, ready } = useShop();
  const [cards, setCards] = useState(null);
  const key = wishlist.join(",");
  useEffect(() => {
    if (!key) return;
    let live = true;
    getCards(key.split(",")).then((r) => live && setCards(r)).catch(() => live && setCards([]));
    return () => {
      live = false;
    };
  }, [key]);
  const shown = (cards || []).filter((p) => wishlist.includes(p.slug));
  const loading = !ready || (key && !cards);
  return (
    <>
      <h1 className="display text-center text-[clamp(2.4rem,4vw,3.8rem)]">{c.heading}</h1>
      {loading ? (
        <p className="py-24 text-center text-muted">Loading…</p>
      ) : shown.length ? (
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => <ProductCard key={p.id} p={p} label={labels.addToBag} soldOut={labels.soldOut} />)}
        </div>
      ) : (
        <div className="py-16 text-center">
          <p className="text-xl font-medium">{c.emptyTitle}</p>
          <p className="mt-2 mb-7 text-muted">{c.emptyText}</p>
          <Link href="/shop" className="btn-forest">Explore fragrances</Link>
        </div>
      )}
    </>
  );
}
