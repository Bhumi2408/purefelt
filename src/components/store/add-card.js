"use client";

import { ShoppingBag } from "lucide-react";
import { cardToItem, useShop } from "./bag";

export default function AddCard({ p, label, soldOut }) {
  const { add } = useShop();
  return (
    <button type="button" disabled={!p.inStock} onClick={() => add(cardToItem(p))} className="btn-copper min-h-12 px-8 text-base">
      <ShoppingBag size={18} strokeWidth={1.5} aria-hidden /> {p.inStock ? label : soldOut}
    </button>
  );
}
