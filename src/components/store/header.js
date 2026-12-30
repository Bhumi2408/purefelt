"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import Img from "../img";
import { useShop } from "./bag";

/**
 * Opens on hover with a mouse. The arrow opens and closes it by click, touch or
 * keyboard. Choosing a link, clicking elsewhere or pressing Escape closes it.
 */
function ShopMenu({ label, links }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const arrow = useRef(null);
  const timer = useRef(0);
  const show = (next, wait = 0) => {
    clearTimeout(timer.current);
    if (wait) timer.current = setTimeout(() => setOpen(next), wait);
    else setOpen(next);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const outside = (e) => !box.current?.contains(e.target) && setOpen(false);
    const escape = (e) => {
      if (e.key !== "Escape") return;
      if (box.current?.contains(document.activeElement)) arrow.current?.focus();
      setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div
      ref={box}
      className="relative flex items-center"
      onPointerEnter={(e) => e.pointerType === "mouse" && show(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && show(false, 160)}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && show(false)}
    >
      <Link href="/shop" onClick={() => show(false)} className="py-2 text-[15px] font-medium">{label}</Link>
      <button ref={arrow} type="button" onClick={() => show(!open)} aria-expanded={open} aria-controls="shop-menu" aria-label={`${label} menu`} className="-mr-2 grid size-8 cursor-pointer place-items-center">
        <ChevronDown size={15} strokeWidth={1.6} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      <div id="shop-menu" className={`absolute top-full -left-5 z-50 pt-3 transition-[opacity,visibility,translate] duration-200 ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
        <ul className="min-w-56 rounded-xl border border-line/60 bg-cream p-2 shadow-[0_18px_40px_-18px_rgba(74,26,14,.35)]">
          {links.map((l) => (
            <li key={l.label + l.href}>
              <Link href={l.href || "/"} onClick={() => show(false)} className="block rounded-lg px-4 py-2.5 text-[15px] transition-colors hover:bg-blush">{l.label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const iconBtn = "relative grid size-10 cursor-pointer place-items-center rounded-full transition-colors hover:bg-copper/10";

export default function Header({ c, announcement }) {
  const path = usePathname();
  const router = useRouter();
  const { count, ready, setOpen, wishlist } = useShop();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const input = useRef(null);
  // The phone menu joins all three lists and shows each page once.
  const menuLinks = [...c.shopLinks, ...c.leftLinks, ...c.rightLinks].filter((l, i, all) => all.findIndex((x) => x.href === l.href) === i);

  useEffect(() => {
    if (search) input.current?.focus();
  }, [search]);
  useEffect(() => {
    if (!menu && !search) return;
    const close = (e) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      setSearch(false);
    };
    window.addEventListener("keydown", close);
    document.body.style.overflow = menu ? "hidden" : "";
    return () => {
      window.removeEventListener("keydown", close);
      document.body.style.overflow = "";
    };
  }, [menu, search]);

  const active = (href) => path === href;
  const nav = (l) => (
    <Link
      key={l.label + l.href}
      href={l.href || "/"}
      aria-current={active(l.href) ? "page" : undefined}
      className="relative py-2 text-[15px] font-medium whitespace-nowrap after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-cocoa after:transition-transform hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
    >
      {l.label}
    </Link>
  );

  return (
    <>
      {announcement.enabled && announcement.text && (
        <Link href={announcement.href || "/"} className="block bg-forest px-4 py-2 text-center text-[13px] font-medium text-cream">
          {announcement.text}
        </Link>
      )}
      <header className="sticky top-0 z-40 bg-cream">
        <div className="absolute inset-0 overflow-hidden">
          <Img image={c.background} alt="" eager className="object-cover object-center" sizes="100vw" />
          <div className="absolute inset-0 bg-cream/55" />
        </div>
        <div className="wrap relative flex h-16 items-center justify-between lg:h-[92px]">
          <nav aria-label="Shop" className="hidden flex-1 items-center gap-5 lg:flex xl:gap-8">
            <ShopMenu label={c.shopLabel} links={c.shopLinks} />
            {c.leftLinks.map(nav)}
          </nav>

          <button className={`${iconBtn} -ml-2 lg:hidden`} onClick={() => setMenu(true)} aria-label="Open menu">
            <Menu size={24} strokeWidth={1.5} />
          </button>

          <Link href="/" aria-label={`${c.logo.alt || "PUREFELT"} home`} className="absolute top-1/2 left-1/2 z-10 -translate-1/2">
            <Img image={c.logo} width={1079} height={936} fill={undefined} eager sizes="130px" className="h-12 w-auto lg:h-[72px]" />
          </Link>

          <div className="flex flex-1 items-center justify-end gap-1 lg:gap-5 xl:gap-8">
            <nav aria-label="Company" className="hidden items-center gap-5 lg:flex xl:gap-8">
              {c.rightLinks.map(nav)}
            </nav>
            <div className="flex items-center sm:gap-1">
              <button className={iconBtn} onClick={() => setSearch((v) => !v)} aria-label="Search" aria-expanded={search}>
                <Search size={23} strokeWidth={1.5} />
              </button>
              <Link href="/wishlist" className={`${iconBtn} hidden sm:grid`} aria-label="Wishlist">
                <Heart size={23} strokeWidth={1.5} />
                {ready && wishlist.length > 0 && <span className="absolute top-2 right-1.5 size-2 rounded-full bg-copper" />}
              </Link>
              <Link href="/account" className={`${iconBtn} hidden sm:grid`} aria-label="Account">
                <User size={23} strokeWidth={1.5} />
              </Link>
              <button className={`${iconBtn} -mr-2`} onClick={() => setOpen(true)} aria-label={`Bag, ${ready ? count : 0} items`}>
                <ShoppingBag size={23} strokeWidth={1.5} />
                <span className="absolute top-0 right-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-copper px-1 text-[11px] font-semibold text-white tabular-nums">
                  {ready ? count : 0}
                </span>
              </button>
            </div>
          </div>
        </div>

        {search && (
          <div className="absolute inset-x-0 top-full border-t border-line/50 bg-cream shadow-lg [animation:fade-in_.2s]">
            <form
              role="search"
              className="wrap flex items-center gap-3 py-6"
              onSubmit={(e) => {
                e.preventDefault();
                const q = new FormData(e.currentTarget).get("q").toString().trim();
                if (!q) return;
                setSearch(false);
                router.push(`/shop?q=${encodeURIComponent(q)}`);
              }}
            >
              <input ref={input} name="q" type="search" maxLength={80} placeholder={c.searchPlaceholder} aria-label={c.searchPlaceholder} className="field" />
              <button className="btn-forest shrink-0">Search</button>
              <button type="button" className={`${iconBtn} shrink-0`} onClick={() => setSearch(false)} aria-label="Close search">
                <X size={22} strokeWidth={1.5} />
              </button>
            </form>
          </div>
        )}
      </header>

      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="absolute inset-0 bg-cocoa/35 [animation:fade-in_.2s]" onClick={() => setMenu(false)} aria-label="Close menu" />
          <div className="absolute inset-y-0 left-0 flex w-[84%] max-w-sm flex-col overflow-y-auto bg-cream p-6 [animation:menu-in_.28s_cubic-bezier(.2,.8,.2,1)]">
            <button autoFocus className={`${iconBtn} -ml-2`} onClick={() => setMenu(false)} aria-label="Close menu">
              <X size={24} strokeWidth={1.5} />
            </button>
            <ul className="mt-4 space-y-1">
              {menuLinks.map((l) => (
                <li key={l.label + l.href}>
                  <Link href={l.href || "/"} onClick={() => setMenu(false)} className="display block py-2 text-[27px]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex gap-6 border-t border-line pt-6 text-[15px] font-medium">
              <Link href="/account" onClick={() => setMenu(false)}>Account</Link>
              <Link href="/wishlist" onClick={() => setMenu(false)}>Wishlist</Link>
              <Link href="/track-order" onClick={() => setMenu(false)}>Track order</Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
