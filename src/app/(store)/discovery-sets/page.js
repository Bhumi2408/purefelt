import Link from "next/link";
import { getContent, getSettings } from "@/lib/content";
import { getProductsBySlugs, listProducts, toCard } from "@/lib/products";
import { JsonLd, breadcrumbs, faqLd, pageMeta } from "@/lib/seo";
import Img from "@/components/img";
import { Icon } from "@/components/icons";
import { Arrow, Eyebrow, Faq, RuledHeading } from "@/components/store/bits";
import { Price, ProductCard } from "@/components/store/product-card";
import AddCard from "@/components/store/add-card";

export const generateMetadata = () => pageMeta("discovery");

export default async function DiscoverySets() {
  const [c, shop, s, sets] = await Promise.all([getContent("discovery"), getContent("shop"), getSettings(), listProducts({ type: "set" })]);
  const [main] = (await getProductsBySlugs(c.hero.product)).map(toCard);
  const rest = sets.map(toCard).filter((p) => p.id !== main?.id);
  return (
    <>
      <JsonLd data={breadcrumbs(s.siteUrl, [["Home", "/"], ["Discovery Sets", "/discovery-sets"]])} />
      {c.faq.enabled && <JsonLd data={faqLd(c.faq.items)} />}

      <section className="relative overflow-hidden bg-blush">
        <div className="relative aspect-[16/10] overflow-hidden md:absolute md:inset-0 md:aspect-auto">
          <Img image={c.hero.background} eager className="object-cover object-[28%_40%] md:object-[75%_45%]" />
        </div>
        <div className="wrap relative flex items-center py-10 md:min-h-[clamp(480px,38vw,720px)] md:justify-end">
          <div className="md:w-[41%] lg:w-[36%]">
            <Eyebrow rule>{c.hero.eyebrow}</Eyebrow>
            <h1 className="display mt-4 text-[clamp(2.4rem,3.7vw,4.2rem)] whitespace-pre-line">{c.hero.heading}</h1>
            <p className="mt-4 text-base leading-relaxed text-ink/90 lg:text-lg">{c.hero.text}</p>
            {main && (
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                <AddCard p={main} label={c.hero.buttonLabel} soldOut={shop.labels.soldOut} />
                <Link href={`/product/${main.slug}`} className="inline-flex items-center gap-2 py-2 font-medium underline underline-offset-4">{c.hero.detailsLabel}</Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {c.inside.enabled && (
        <section className="bg-cream py-14 lg:py-16">
          <RuledHeading>{c.inside.heading}</RuledHeading>
          <ul className="wrap mt-10 grid gap-9 md:grid-cols-3">
            {c.inside.items.map((i, k) => (
              <li key={k} className="flex gap-5 md:flex-col md:items-center md:text-center">
                <span className="grid size-[72px] shrink-0 place-items-center rounded-full bg-sand text-cocoa lg:size-[92px]"><Icon name={i.icon} size={36} /></span>
                <div>
                  <h3 className="text-lg font-semibold">{i.title}</h3>
                  <p className="mt-1 max-w-[34ch] leading-relaxed text-ink/80">{i.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {main && (
        <section aria-label={main.name} className="bg-cream pb-14 lg:pb-16">
          <div className="wrap">
            <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 gap-y-4 rounded-2xl bg-blush p-4 sm:flex-nowrap sm:p-5">
              <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-cream"><Img image={main.image} sizes="96px" className={main.image.cover ? "object-cover" : "object-contain p-1.5"} /></div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-[25px] leading-tight font-medium"><Link href={`/product/${main.slug}`}>{main.name}</Link></h2>
                <p className="mt-1 text-muted">{main.subtitle}</p>
              </div>
              <div className="flex w-full items-center justify-between gap-6 sm:w-auto">
                <Price price={main.price} compareAt={main.compareAt} className="text-2xl" />
                <AddCard p={main} label={c.hero.buttonLabel} soldOut={shop.labels.soldOut} />
              </div>
            </div>
          </div>
        </section>
      )}

      {c.steps.enabled && (
        <section className="bg-blush">
          <div className="grid items-stretch md:grid-cols-2">
            <div className="relative min-h-64 overflow-hidden md:rounded-tr-[38%_60%]">
              <Img image={c.steps.image} sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="px-5 py-12 sm:px-8 lg:py-20 lg:pr-[max(3rem,calc((100vw-1400px)/2+3rem))] lg:pl-16">
              <h2 className="display text-[clamp(2.1rem,3.2vw,3.3rem)]">{c.steps.heading}</h2>
              <ol className="mt-7 space-y-6">
                {c.steps.items.map((i, k) => (
                  <li key={k} className="grid grid-cols-[44px_1fr] gap-2">
                    <span className="display text-[32px] leading-none text-copper" aria-hidden>{k + 1}</span>
                    <div>
                      <h3 className="text-lg font-semibold">{i.title}</h3>
                      <p className="mt-1 max-w-[52ch] leading-relaxed text-ink/85">{i.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              {c.steps.buttonLabel && <Link href={c.steps.buttonHref || "/shop"} className="btn-outline mt-8">{c.steps.buttonLabel} <Arrow /></Link>}
            </div>
          </div>
        </section>
      )}

      {c.more.enabled && rest.length > 0 && (
        <section className="pt-14">
          <RuledHeading sub={c.more.subheading}>{c.more.heading}</RuledHeading>
          <div className="wrap mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => <ProductCard key={p.id} p={p} label={shop.labels.addToBag} soldOut={shop.labels.soldOut} />)}
          </div>
        </section>
      )}

      {c.faq.enabled && <Faq heading={c.faq.heading} items={c.faq.items} />}
      <div className="h-[4.5vw]" />
    </>
  );
}
