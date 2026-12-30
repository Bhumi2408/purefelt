"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BadgePercent, ExternalLink, FileText, Image as ImageGlyph, LayoutDashboard, LogOut, Mail, Menu, MessageSquare, Package, PanelsTopLeft, Search, Settings, ShoppingCart, Star, UserCog, Users, X } from "lucide-react";
import { adminLogout } from "@/lib/actions/admin";

const GROUPS = [
  ["", [["/admin", "Dashboard", LayoutDashboard]]],
  ["Store", [["/admin/orders", "Orders", ShoppingCart, "orders"], ["/admin/products", "Products", Package], ["/admin/coupons", "Discounts", BadgePercent], ["/admin/customers", "Customers", Users], ["/admin/reviews", "Reviews", Star, "reviews"]]],
  ["Website", [["/admin/content", "Text & images", PanelsTopLeft], ["/admin/pages", "Policies & pages", FileText], ["/admin/media", "Media", ImageGlyph], ["/admin/seo", "SEO", Search]]],
  ["Inbox", [["/admin/messages", "Messages", MessageSquare, "messages"], ["/admin/subscribers", "Newsletter", Mail]]],
  ["Setup", [["/admin/settings", "Settings", Settings], ["/admin/team", "Team & password", UserCog]]],
];

export default function Sidebar({ counts, name }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const on = (href) => (href === "/admin" ? path === href : path.startsWith(href));
  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between bg-footer px-4 py-3 text-cream lg:hidden">
        <span className="text-[15px] font-semibold tracking-wide">PUREFELT Admin</span>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu" className="grid size-10 place-items-center">{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      <aside className={`${open ? "flex" : "hidden"} fixed inset-x-0 top-16 bottom-0 z-30 w-full flex-col overflow-y-auto bg-footer px-3 py-5 text-cream lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0`}>
        <p className="hidden px-3 pb-3 text-[17px] font-semibold tracking-wide lg:block">PUREFELT</p>
        <nav aria-label="Admin" className="flex-1">
          {GROUPS.map(([label, links]) => (
            <div key={label} className="mb-4">
              {label && <p className="px-3 pb-1 text-[13px] text-cream/55">{label}</p>}
              {links.map(([href, text, Glyph, count]) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={on(href) ? "page" : undefined} className="flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] text-cream/85 transition-colors hover:bg-white/8 aria-[current=page]:bg-white/14 aria-[current=page]:font-medium aria-[current=page]:text-white">
                  <Glyph size={18} strokeWidth={1.7} aria-hidden /> {text}
                  {counts[count] > 0 && <span className="ml-auto rounded-full bg-[#f3c9ae] px-2 text-[13px] font-semibold text-cocoa tabular-nums">{counts[count]}</span>}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="space-y-1 border-t border-white/15 pt-3 text-[15px]">
          <a href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-cream/85 hover:bg-white/8"><ExternalLink size={18} strokeWidth={1.7} aria-hidden /> View website</a>
          <form action={adminLogout}><button className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-cream/85 hover:bg-white/8"><LogOut size={18} strokeWidth={1.7} aria-hidden /> Sign out<span className="ml-auto truncate text-[13px] text-cream/55">{name}</span></button></form>
        </div>
      </aside>
    </>
  );
}
