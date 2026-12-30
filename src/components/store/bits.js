import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import Img from "../img";

export const Arrow = () => <ArrowRight size={17} strokeWidth={1.6} className="arrow" aria-hidden />;

export function Eyebrow({ children, rule }) {
  if (!children) return null;
  return (
    <p className="eyebrow flex items-center gap-4">
      {children}
      {rule && <span className="h-px w-16 bg-cocoa/60 lg:w-20" aria-hidden />}
    </p>
  );
}

/** Centred heading with a thin line on each side. */
export function RuledHeading({ children, sub, as: Tag = "h2" }) {
  return (
    <div className="wrap text-center">
      <div className="flex items-center justify-center gap-6 lg:gap-11">
        <span className="hidden h-px w-24 bg-cocoa/50 sm:block lg:w-28" aria-hidden />
        <Tag className="display text-[clamp(2rem,3vw,3.1rem)]">{children}</Tag>
        <span className="hidden h-px w-24 bg-cocoa/50 sm:block lg:w-28" aria-hidden />
      </div>
      {sub && <p className="mt-2 text-xs font-medium tracking-[0.28em] uppercase">{sub}</p>}
    </div>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map(([label, href], i) => (
          <li key={label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {href && i < items.length - 1 ? <Link href={href} className="hover:text-ink hover:underline hover:underline-offset-4">{label}</Link> : <span aria-current="page" className="text-ink">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Accordion({ title, children, open }) {
  return (
    <details open={open} className="group border-b border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={19} strokeWidth={1.5} className="shrink-0 text-copper transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="pb-5 leading-relaxed whitespace-pre-line text-ink/80">{children}</div>
    </details>
  );
}

export function Faq({ heading, items }) {
  if (!items.length) return null;
  return (
    <section className="wrap max-w-[860px] py-14 lg:py-20">
      <h2 className="display mb-6 text-center text-[clamp(2rem,3vw,2.9rem)]">{heading}</h2>
      {items.map((f, i) => (
        <Accordion key={i} title={f.question} open={i === 0}>{f.answer}</Accordion>
      ))}
    </section>
  );
}

/** Banner for inner pages: words on the left, cut-out or arch image on the right. */
export function PageBanner({ c, children }) {
  return (
    <section className="relative overflow-hidden bg-blush">
      <Img image={c.background} alt="" eager className="object-cover" />
      <div className="wrap relative grid items-end gap-6 sm:grid-cols-[1.1fr_1fr]">
        <div className="self-center py-12 lg:py-16">
          <Eyebrow rule>{c.eyebrow}</Eyebrow>
          <h1 className="display mt-4 text-[clamp(2.4rem,4.4vw,4.6rem)] whitespace-pre-line">{c.heading}</h1>
          <p className="mt-4 max-w-[46ch] text-base leading-relaxed whitespace-pre-line text-ink/90 lg:text-lg">{c.text}</p>
          {children}
        </div>
        {c.image?.src && (
          <div className="relative mt-7 hidden h-[clamp(210px,23vw,340px)] sm:block">
            <Img image={c.image} eager sizes="45vw" className="object-contain object-[70%_100%]" />
          </div>
        )}
      </div>
    </section>
  );
}
