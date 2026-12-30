import Link from "next/link";
import Img from "../img";
import { SocialIcon } from "../icons";
import Newsletter from "./newsletter";

export default function Footer({ c, s }) {
  const columns = [
    [c.col1Title, c.col1Links],
    [c.col2Title, c.col2Links],
    [c.col3Title, c.col3Links],
  ];
  const social = ["instagram", "facebook", "youtube", "linkedin"].filter((k) => s[k]);
  return (
    <footer className="relative z-10 -mt-[5.2vw] overflow-hidden text-cream">
      <div className="absolute inset-x-0 top-[5vw] bottom-0 bg-footer" />
      <div className="absolute inset-x-0 top-0 aspect-[2172/455]">
        <Img image={c.background} alt="" className="object-cover object-top" sizes="100vw" />
      </div>
      <div className="wrap relative pt-[calc(5vw+3rem)] pb-6">
        <div className="grid gap-x-8 gap-y-10 lg:grid-cols-[1.35fr_2fr_1.2fr] xl:gap-x-14">
          <div className="flex items-center gap-6 self-start">
            <Img image={c.logo} width={1079} height={936} fill={undefined} sizes="130px" className="h-[84px] w-auto lg:h-[92px]" />
            <span className="h-16 w-px bg-cream/40" />
            <p className="text-[15px] leading-relaxed whitespace-pre-line text-cream/90">{c.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map(([title, links]) => (
              <nav key={title} aria-label={title}>
                <h2 className="mb-3 text-[15px] font-semibold">{title}</h2>
                <ul className="space-y-2">
                  {links.map((l) => (
                    <li key={l.label + l.href}>
                      <Link href={l.href || "/"} className="text-[14px] text-cream/80 transition-colors hover:text-cream hover:underline hover:underline-offset-4">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="lg:border-l lg:border-cream/25 lg:pl-8 xl:pl-12">
            <h2 className="text-[15px] font-semibold">{c.newsletterTitle}</h2>
            <p className="mt-2 mb-4 text-[14px] leading-relaxed text-cream/80">{c.newsletterText}</p>
            <Newsletter placeholder={c.newsletterPlaceholder} success={c.newsletterSuccess} />
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-cream/25 pt-5 text-[13px] text-cream/80">
          <p>
            {c.copyright.replace("{year}", new Date().getFullYear())}
            {s.gstin && <span className="ml-3">GSTIN {s.gstin}</span>}
          </p>
          {social.length > 0 && (
            <ul className="flex gap-4">
              {social.map((k) => (
                <li key={k}>
                  <a href={s[k]} target="_blank" rel="noopener noreferrer" aria-label={k[0].toUpperCase() + k.slice(1)} className="block p-1 hover:text-white">
                    <SocialIcon name={k} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
