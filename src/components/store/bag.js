"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { saveWishlist } from "@/lib/actions/shop";
import { track } from "./track";

/** A value kept in localStorage and shared between components and tabs. */
function createStore(key) {
  const empty = [];
  const listeners = new Set();
  let raw = null;
  let value = empty;
  const emit = () => listeners.forEach((fn) => fn());
  const read = () => {
    let next = null;
    try {
      next = localStorage.getItem(key);
    } catch {}
    if (next !== raw) {
      raw = next;
      try {
        const parsed = JSON.parse(next);
        value = Array.isArray(parsed) ? parsed : empty;
      } catch {
        value = empty;
      }
    }
    return value;
  };
  return {
    read,
    readServer: () => empty,
    write(next) {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
      emit();
    },
    subscribe(fn) {
      listeners.add(fn);
      const onStorage = (e) => e.key === key && fn();
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(fn);
        window.removeEventListener("storage", onStorage);
      };
    },
  };
}

const bagStore = createStore("pf_bag");
const wishStore = createStore("pf_wishlist");
const useStore = (s) => useSyncExternalStore(s.subscribe, s.read, s.readServer);
const never = () => () => {};

const Ctx = createContext(null);
export const useShop = () => useContext(Ctx);

const same = (a, b) => a.productId === b.productId && a.variantId === b.variantId;

export function ShopProvider({ children }) {
  const bag = useStore(bagStore);
  const wishlist = useStore(wishStore);
  const ready = useSyncExternalStore(never, () => true, () => false);
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    let live = true;
    fetch("/api/me")
      .then((r) => r.json())
      .then((me) => {
        if (!live || !me.user) return;
        setUser(me.user);
        const local = wishStore.read();
        const merged = [...new Set([...me.wishlist, ...local])];
        if (merged.length !== local.length) wishStore.write(merged);
        if (merged.length !== me.wishlist.length) saveWishlist(merged);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const add = useCallback((item, qty = 1, { silent } = {}) => {
    const current = bagStore.read();
    const found = current.find((i) => same(i, item));
    const max = Math.min(20, item.stock || 20);
    bagStore.write(
      found
        ? current.map((i) => (same(i, item) ? { ...i, ...item, qty: Math.min(max, i.qty + qty) } : i))
        : [...current, { ...item, qty: Math.min(max, qty) }]
    );
    track("add_to_cart", { value: item.price * qty, items: [{ item_id: item.productId, item_name: item.name, price: item.price, quantity: qty }] });
    if (!silent) setOpen(true);
  }, []);

  const setQty = useCallback((item, qty) => {
    const current = bagStore.read();
    bagStore.write(qty < 1 ? current.filter((i) => !same(i, item)) : current.map((i) => (same(i, item) ? { ...i, qty: Math.min(20, qty) } : i)));
  }, []);

  const toggleWish = useCallback(
    (slug) => {
      const current = wishStore.read();
      const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
      wishStore.write(next);
      if (user) saveWishlist(next);
    },
    [user]
  );

  const value = useMemo(
    () => ({
      bag, wishlist, ready, open, setOpen, user, add, setQty, toggleWish,
      replaceBag: bagStore.write,
      count: bag.reduce((n, i) => n + i.qty, 0),
    }),
    [bag, wishlist, ready, open, user, add, setQty, toggleWish]
  );
  return <Ctx value={value}>{children}</Ctx>;
}

/** Turns a product card into a bag line. */
export const cardToItem = (p) => ({
  productId: p.id, variantId: p.variantId, slug: p.slug, name: p.name, subtitle: p.subtitle, variant: p.variantLabel, price: p.price, image: p.image,
});
