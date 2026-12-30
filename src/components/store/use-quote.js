"use client";

import { useEffect, useState } from "react";
import { quoteBag } from "@/lib/actions/shop";
import { useShop } from "./bag";

/** Keeps live prices, stock and totals from the server in step with the bag. */
export function useQuote(coupon, payment) {
  const { bag, ready, replaceBag } = useShop();
  const [quote, setQuote] = useState(null);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState("");
  const [version, setVersion] = useState(0);
  const signature = bag.map((i) => `${i.productId}:${i.variantId}:${i.qty}`).join(",");

  useEffect(() => {
    if (!ready || !signature) return;
    let live = true;
    const items = signature.split(",").map((s) => {
      const [productId, variantId, qty] = s.split(":");
      return { productId, variantId, qty: Number(qty) };
    });
    quoteBag(items, coupon, payment)
      .then((q) => {
        if (!live) return;
        setQuote(q);
        setFailed(false);
        if (q.changed) {
          setNotice("We updated your bag because some items sold out or have less stock left.");
          replaceBag(q.lines);
        }
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [signature, coupon, payment, ready, replaceBag, version]);

  return { quote: signature ? quote : null, failed, notice, bag, ready, refresh: () => setVersion((v) => v + 1) };
}
