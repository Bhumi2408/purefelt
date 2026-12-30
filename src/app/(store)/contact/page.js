import Link from "next/link";
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getContent, getSettings } from "@/lib/content";
import { JsonLd, breadcrumbs, faqLd, pageMeta } from "@/lib/seo";
import Img from "@/components/img";
import { Icon } from "@/components/icons";
import { Eyebrow, Faq } from "@/components/store/bits";
import ContactForm from "@/components/store/contact-form";

export const generateMetadata = () => pageMeta("contact");

export default async function Contact() {
  const [c, s] = await Promise.all([getContent("contact"), getSettings()]);
  const rows = [
    s.email && [Mail, s.email, `mailto:${s.email}`],
    s.phone && [Phone, s.phone, `tel:${s.phone.replace(/[^\d+]/g, "")}`],
    s.whatsapp && [MessageCircle, "Chat on WhatsApp", `https://wa.me/${s.whatsapp.replace(/\D/g, "")}`],
    s.address && [MapPin, s.address],
    c.details.hours && [Clock, c.details.hours],
  ].filter(Boolean);
  return (
    <>
      <JsonLd data={breadcrumbs(s.siteUrl, [["Home", "/"], ["Contact", "/contact"]])} />
      {c.faq.enabled && <JsonLd data={faqLd(c.faq.items)} />}

      <section className="relative overflow-hidden bg-blush">
        <Img image={c.hero.background} alt="" eager className="object-cover object-left" />
        <div className="absolute inset-0 bg-cream/45 md:hidden" />
        <div className="wrap relative flex items-center py-14 md:min-h-[clamp(320px,27vw,500px)] md:justify-end">
          <div className="md:w-[54%]">
            <Eyebrow rule>{c.hero.eyebrow}</Eyebrow>
            <h1 className="display mt-4 text-[clamp(2.5rem,4.4vw,4.6rem)] whitespace-pre-line">{c.hero.heading}</h1>
            <p className="mt-4 text-base leading-relaxed whitespace-pre-line text-ink/90 lg:text-lg">{c.hero.text}</p>
          </div>
        </div>
      </section>

      <section className="wrap py-12 lg:py-20">
        <div className="grid overflow-hidden rounded-[28px] bg-[#fffaf6] shadow-[0_30px_70px_-40px_rgba(74,26,14,.45)] lg:grid-cols-[1fr_1.45fr]">
          <div className="relative isolate order-last flex min-h-[460px] flex-col justify-end overflow-hidden bg-cocoa p-7 text-cream sm:p-9 lg:order-none lg:p-10">
            <Img image={c.details.image} sizes="(min-width:1024px) 40vw, 100vw" className="-z-10 object-cover object-[52%_50%]" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#2c0f07] via-[#2c0f07]/75 via-45% to-transparent" />
            <h2 className="display text-[34px] text-cream">{c.details.heading}</h2>
            {c.details.text && <p className="mt-2 max-w-[40ch] leading-relaxed text-cream/90">{c.details.text}</p>}
            <ul className="mt-5 divide-y divide-cream/20 border-t border-cream/20">
              {rows.map(([Glyph, label, href]) => (
                <li key={label} className="flex gap-4 py-3.5">
                  <Glyph size={21} strokeWidth={1.4} className="mt-0.5 shrink-0" aria-hidden />
                  {href ? <a href={href} className="underline-offset-4 hover:underline">{label}</a> : <span className="whitespace-pre-line">{label}</span>}
                </li>
              ))}
              {c.details.links.map((l) => (
                <li key={l.label + l.href}>
                  <Link href={l.href || "/"} className="group flex items-center gap-4 py-3.5">
                    <Icon name={l.icon} size={21} className="shrink-0" />
                    <span className="flex-1">{l.label}</span>
                    <ArrowRight size={17} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="p-6 py-9 sm:p-10 lg:p-14"><ContactForm f={c.form} /></div>
        </div>
      </section>

      {c.faq.enabled && <div className="bg-blush pb-[4.5vw]"><Faq heading={c.faq.heading} items={c.faq.items} /></div>}
    </>
  );
}
