import Link from "next/link";
import { getContent, getSettings } from "@/lib/content";
import { JsonLd, breadcrumbs, pageMeta } from "@/lib/seo";
import Img from "@/components/img";
import { Icon } from "@/components/icons";
import { Arrow, Eyebrow, RuledHeading } from "@/components/store/bits";

export const generateMetadata = () => pageMeta("about");

const Rule = () => <span className="mt-4 mb-6 block h-px w-24 bg-copper/70" aria-hidden />;
const h2 = "display text-[clamp(2.2rem,3.4vw,3.6rem)]";
const copy = "max-w-[62ch] text-base leading-[1.75] whitespace-pre-line text-ink/90 lg:text-[17px]";

export default async function About() {
  const [c, s] = await Promise.all([getContent("about"), getSettings()]);
  return (
    <>
      <JsonLd data={breadcrumbs(s.siteUrl, [["Home", "/"], ["Our Story", "/about"]])} />

      <section className="relative overflow-hidden bg-blush">
        <div className="relative aspect-[1/.95] sm:absolute sm:inset-0 sm:aspect-auto">
          <Img image={c.hero.background} eager className="object-cover object-[82%_50%] sm:object-center" />
          <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-blush to-transparent sm:hidden" />
        </div>
        <div className="wrap relative flex pt-6 pb-10 sm:min-h-[clamp(420px,36vw,680px)] sm:items-center sm:py-0">
          <div>
            <Eyebrow rule>{c.hero.eyebrow}</Eyebrow>
            <h1 className="display mt-4 text-[clamp(2.6rem,5vw,5.4rem)] whitespace-pre-line">{c.hero.heading}</h1>
            <p className="mt-5 text-base leading-relaxed whitespace-pre-line text-ink/90 lg:text-lg">{c.hero.text}</p>
          </div>
        </div>
      </section>

      {c.who.enabled && (
        <section className="bg-cream py-10 lg:py-0">
          <div className="wrap grid items-center gap-9 md:grid-cols-2 lg:gap-16">
            <div className="relative aspect-[1597/886] overflow-hidden rounded-t-[50%_82%] lg:-mt-2">
              <Img image={c.who.image} sizes="(min-width:768px) 48vw, 100vw" className="scale-[1.02] object-cover object-bottom" />
            </div>
            <div className="lg:py-12">
              <h2 className={h2}>{c.who.heading}</h2>
              <Rule />
              <p className={copy}>{c.who.text}</p>
            </div>
          </div>
        </section>
      )}

      {c.values.enabled && (
        <section aria-label="Our values" className="bg-blush">
          <ul className="wrap grid grid-cols-2 gap-y-7 py-7 lg:grid-cols-4">
            {c.values.items.map((v, i) => (
              <li key={i} className="flex flex-col items-center gap-3 text-center lg:border-l lg:border-copper/50 lg:first:border-0">
                <Icon name={v.icon} size={38} className="text-cocoa" />
                <span className="font-medium">{v.title}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {c.philosophy.enabled && (
        <section className="bg-cream pt-10 md:py-7">
          <div className="grid items-center gap-9 md:grid-cols-[45fr_55fr] md:gap-0">
            <div className="order-2 px-5 pb-6 sm:px-8 md:order-none md:pb-0 md:pr-12 lg:pl-[max(3rem,calc((100vw-1400px)/2+3rem))]">
              <h2 className={h2}>{c.philosophy.heading}</h2>
              <Rule />
              <p className={copy}>{c.philosophy.text}</p>
            </div>
            <div className="relative ml-5 aspect-[2/1] overflow-hidden rounded-tl-[38%_78%] sm:ml-8 md:ml-0">
              <Img image={c.philosophy.image} sizes="(min-width:768px) 55vw, 100vw" className="object-cover" />
            </div>
          </div>
        </section>
      )}

      {c.promise.enabled && (
        <section className="bg-cream py-12 lg:py-14">
          <RuledHeading>{c.promise.heading}</RuledHeading>
          <ul className="wrap mt-9 grid grid-cols-2 gap-y-9 lg:grid-cols-4">
            {c.promise.items.map((v, i) => (
              <li key={i} className="flex flex-col items-center gap-4 text-center">
                <span className="grid size-[92px] place-items-center rounded-full bg-sand text-cocoa lg:size-[108px]">
                  <Icon name={v.icon} size={44} />
                </span>
                <span className="text-[17px]">{v.title}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {c.legacy.enabled && (
        <section className="relative overflow-hidden bg-blush">
          <div className="relative aspect-[1024/520] overflow-hidden md:absolute md:inset-0 md:aspect-auto">
            <Img image={c.legacy.background} className="object-cover object-[14%_50%] md:object-left" />
          </div>
          <div className="wrap relative flex items-center py-10 pb-[calc(4.5vw+3rem)] md:min-h-[clamp(320px,24vw,480px)] md:justify-end md:py-12 md:pb-[calc(4.5vw+2.5rem)]">
            <div className="md:w-[46%]">
              <h2 className={h2}>{c.legacy.heading}</h2>
              <Rule />
              <p className={copy}>{c.legacy.text}</p>
              {c.legacy.buttonLabel && (
                <Link href={c.legacy.buttonHref || "/shop"} className="btn-copper mt-6">
                  {c.legacy.buttonLabel} <Arrow />
                </Link>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
