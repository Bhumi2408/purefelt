import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getContent } from "@/lib/content";
import { getProductsBySlugs, toCard } from "@/lib/products";
import { pageMeta } from "@/lib/seo";
import Img from "@/components/img";
import { Icon } from "@/components/icons";
import HeroVideo from "@/components/store/hero-video";
import { FeatureCard } from "@/components/store/product-card";
import { Arrow, Eyebrow, RuledHeading } from "@/components/store/bits";

export const generateMetadata = () => pageMeta("home");

// Shape of each arch, matched to the supplied artwork: width share, aspect ratio, curve height.
const ARCHES = [
  { grow: 1.48, ratio: "1508/991", curve: "74%" },
  { grow: 1.72, ratio: "1069/651", curve: "72%" },
  { grow: 1.21, ratio: "1233/994", curve: "61%" },
];

export default async function Home() {
  const c = await getContent("home");
  const products = (await getProductsBySlugs(c.collection.products)).map(toCard);
  return (
    <>
      <section className="relative flex min-h-[640px] items-end overflow-hidden bg-blush sm:min-h-[520px] sm:items-center lg:min-h-[clamp(480px,38vw,760px)]">
        <div className="absolute inset-x-0 top-0 h-[62%] overflow-hidden sm:h-full">
          <HeroVideo src={c.hero.video} poster={c.hero.poster} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-blush via-transparent via-35% to-transparent sm:bg-gradient-to-r sm:from-[#fbeee3]/95 sm:via-[#fbeee3]/65 sm:via-28% sm:to-transparent sm:to-52%" />
        </div>
        <div className="wrap relative z-10 pb-10 sm:py-14">
          <Eyebrow rule>{c.hero.eyebrow}</Eyebrow>
          <h1 className="display mt-4 text-[clamp(2.6rem,4.9vw,5.4rem)] whitespace-pre-line">{c.hero.heading}</h1>
          <p className="mt-4 text-base leading-relaxed whitespace-pre-line text-ink/90 lg:text-lg">{c.hero.text}</p>
          {c.hero.buttonLabel && (
            <Link href={c.hero.buttonHref || "/shop"} className="btn-forest mt-6">
              {c.hero.buttonLabel} <Arrow />
            </Link>
          )}
        </div>
      </section>

      {c.features.enabled && (
        <section aria-label="Why PUREFELT" className="bg-cream">
          <ul className="wrap grid grid-cols-2 gap-x-4 gap-y-6 py-6 lg:flex lg:justify-between lg:py-7">
            {c.features.items.map((f, i) => (
              <li key={i} className="flex items-center gap-3.5 lg:flex-1 lg:justify-center lg:border-l lg:border-copper/40 lg:first:border-0">
                <Icon name={f.icon} size={36} className="shrink-0 text-copper" />
                <div>
                  <h2 className="text-[15px] font-semibold leading-snug lg:text-base">{f.title}</h2>
                  <p className="text-[13px] text-ink/75 lg:text-sm">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {c.categories.enabled && (
        <section aria-label="Shop by category" className="bg-gradient-to-b from-blush to-cream pt-8 lg:pt-10">
          <div className="wrap grid grid-cols-2 items-end gap-2 lg:flex">
            {c.categories.items.map((t, i) => {
              const a = ARCHES[i % 3];
              return (
                <Link
                  key={i}
                  href={t.href || "/shop"}
                  style={{ "--grow": a.grow, aspectRatio: a.ratio, borderRadius: `50% 50% 0 0 / ${a.curve} ${a.curve} 0 0` }}
                  className={`group relative isolate block overflow-hidden text-white lg:flex-[var(--grow)_1_0%] ${i % 3 === 1 ? "order-first col-span-2 lg:order-none" : ""}`}
                >
                  <Img image={t.image} sizes="(min-width:1024px) 40vw, 100vw" className="scale-[1.025] object-cover object-bottom transition-transform duration-700 group-hover:scale-[1.06]" />
                  <span className="absolute bottom-[9%] left-[11%] block">
                    <span className="block font-display text-[clamp(1.35rem,2.55vw,2.7rem)] leading-[1.02] whitespace-pre-line">{t.title}</span>
                    <span className={`mt-3 size-9 place-items-center rounded-full border border-white/90 transition-colors group-hover:bg-white group-hover:text-cocoa sm:grid lg:mt-4 lg:size-10 ${i % 3 === 1 ? "grid" : "hidden"}`}>
                      <ArrowRight size={18} strokeWidth={1.4} aria-hidden />
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {c.collection.enabled && products.length > 0 && (
        <section className="bg-cream pt-10 pb-14 lg:pt-12">
          <RuledHeading sub={c.collection.subheading}>{c.collection.heading}</RuledHeading>
          <div className="wrap mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <FeatureCard key={p.id} p={p} label={c.collection.buttonLabel} />
            ))}
          </div>
        </section>
      )}

      {c.featured.enabled && (
        <section className="relative overflow-x-clip bg-blush">
          <div className="absolute inset-0 overflow-hidden">
            <Img image={c.featured.background} className="object-cover object-[47%_50%]" />
            <div className="absolute inset-0 bg-blush/70 md:hidden" />
          </div>
          <div className="wrap relative grid items-center gap-8 py-12 md:grid-cols-[1fr_auto] lg:min-h-[clamp(330px,24vw,460px)] lg:grid-cols-[1fr_1.05fr_1fr] lg:py-8">
            <div className="relative z-10">
              <Eyebrow rule>{c.featured.eyebrow}</Eyebrow>
              <h2 className="display mt-3 text-[clamp(2.3rem,4vw,4rem)] whitespace-pre-line">{c.featured.heading}</h2>
              <p className="mt-3 max-w-[12.8rem] text-base leading-relaxed text-ink/90 sm:max-w-none sm:whitespace-pre-line">{c.featured.text}</p>
              <Link href={c.featured.buttonHref || "/shop"} className="btn-copper mt-6">
                {c.featured.buttonLabel} <Arrow />
              </Link>
            </div>
            <div className="hidden lg:block" />
            <ul className="relative z-10 flex justify-between gap-3 md:justify-end lg:gap-6">
              {c.featured.points.map((p, i) => (
                <li key={i} className="flex flex-1 flex-col items-center gap-3 text-center md:flex-none">
                  <span className="grid size-[72px] place-items-center rounded-full bg-cream/85 text-copper lg:size-[88px]">
                    <Icon name={p.icon} size={36} />
                  </span>
                  <span className="text-[15px] leading-snug whitespace-pre-line">{p.title}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="pointer-events-none absolute top-6 -right-3 aspect-[778/1406] h-[270px] rotate-[11deg] sm:right-10 md:hidden lg:top-auto lg:right-auto lg:bottom-[1.5%] lg:left-[54%] lg:block lg:h-[106%] lg:-translate-x-1/2">
            <Img image={c.featured.bottle} sizes="300px" className="object-contain drop-shadow-[0_22px_22px_rgba(74,26,14,.28)]" />
          </div>
        </section>
      )}

      {c.discovery.enabled && (
        <section className="relative overflow-hidden bg-blush">
          <div className="relative aspect-[16/10] w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto">
            <Img image={c.discovery.background} className="object-cover object-[28%_40%] md:object-[50%_32%]" />
          </div>
          <div className="wrap relative flex min-h-0 items-center py-10 md:min-h-[clamp(340px,27vw,520px)] md:justify-end md:py-8">
            <div className="md:w-[41%]">
              <Eyebrow>{c.discovery.eyebrow}</Eyebrow>
              <h2 className="display mt-4 text-[clamp(2rem,3vw,3.2rem)]">{c.discovery.heading}</h2>
              <p className="mt-4 text-base leading-relaxed text-ink/90 lg:text-[17px]">{c.discovery.text}</p>
              <Link href={c.discovery.buttonHref || "/discovery-sets"} className="btn-copper mt-6">
                {c.discovery.buttonLabel} <Arrow />
              </Link>
            </div>
          </div>
        </section>
      )}

      {c.quiz.enabled && (
        <section className="bg-cream py-10 lg:py-6">
          <div className="wrap grid items-center gap-9 lg:grid-cols-[1fr_1.75fr] lg:gap-10">
            <div>
              <h2 className="display text-[clamp(2rem,2.7vw,2.8rem)] whitespace-pre-line">{c.quiz.heading}</h2>
              <p className="mt-3 text-base leading-relaxed whitespace-pre-line text-ink/85">{c.quiz.text}</p>
              <Link href={c.quiz.buttonHref || "/shop"} className="btn-outline mt-5">
                {c.quiz.buttonLabel} <Arrow />
              </Link>
            </div>
            <ul className="flex gap-2 px-3 py-3 sm:gap-4 lg:px-6">
              {c.quiz.tiles.map((t, i) => (
                <li key={i} className="flex-1 [transform:skewX(-9deg)_skewY(-3.5deg)]">
                  <Link href={t.href || "/shop"} className="group relative block aspect-[4/5] overflow-hidden rounded-xl sm:aspect-[1.18/1] lg:rounded-2xl">
                    <span className="absolute -inset-[14%] block [transform:skewY(3.5deg)_skewX(9deg)]">
                      <Img image={t.image} sizes="(min-width:1024px) 24vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    </span>
                    <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                    <span className="absolute inset-x-0 bottom-[11%] block text-center text-[10px] leading-snug tracking-[0.12em] text-white sm:text-[13px] [transform:skewY(3.5deg)_skewX(9deg)]">
                      <span className="block font-semibold">{t.title}</span>
                      {t.subtitle}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {c.story.enabled && (
        <section className="relative overflow-hidden bg-blush">
          <Img image={c.story.background} className="object-cover object-left" />
          <div className="absolute inset-0 bg-cream/55 md:hidden" />
          <div className="wrap relative flex items-center py-16 pb-[calc(4.5vw+4rem)] md:min-h-[clamp(360px,29vw,560px)] md:justify-end">
            <div className="md:w-[50%]">
              <Eyebrow>{c.story.eyebrow}</Eyebrow>
              <h2 className="display mt-3 text-[clamp(2rem,3vw,3.2rem)]">{c.story.heading}</h2>
              <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-ink/90">{c.story.text}</p>
              <Link href={c.story.buttonHref || "/about"} className="btn-outline mt-6">
                {c.story.buttonLabel} <Arrow />
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
