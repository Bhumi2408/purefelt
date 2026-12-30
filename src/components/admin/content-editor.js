"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ExternalLink, RotateCcw } from "lucide-react";
import { saveContent } from "@/lib/actions/admin";
import { PAGES, normalizeFields } from "@/lib/content-schema";
import { Fields, ProductsContext, SeoFields } from "./fields";
import { SaveBar, useSave } from "./use-save";
import { card, plain } from "./ui";

export default function ContentEditor({ page, initial, products, siteUrl }) {
  const def = PAGES[page];
  const keys = Object.keys(def.sections);
  const [data, setData] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [open, setOpen] = useState(keys[0]);
  const [version, setVersion] = useState(0);
  const { pending, message, run, setMessage } = useSave();
  const dirty = data !== saved;
  const frame = useRef(null);
  const scroll = useRef(0);

  const set = (key, value) => { setMessage(null); setData((d) => ({ ...d, [key]: value })); };
  const save = () => run(() => saveContent(page, data), (r) => { setData(r.data); setSaved(r.data); setVersion((v) => v + 1); });

  // Keep the preview at the same place after each save.
  useEffect(() => {
    const f = frame.current;
    if (!f) return;
    const restore = () => { try { f.contentWindow.scrollTo({ top: scroll.current, behavior: "instant" }); f.contentWindow.addEventListener("scroll", () => { scroll.current = f.contentWindow.scrollY; }, { passive: true }); } catch {} };
    f.addEventListener("load", restore);
    return () => f.removeEventListener("load", restore);
  }, [version]);

  return (
    <ProductsContext value={products}>
      <div className="grid items-start gap-6 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div>
          <div className="space-y-3">
            {keys.map((key) => {
              const s = def.sections[key];
              const isOpen = open === key;
              const hidden = data[key].enabled === false;
              return (
                <section key={key} className={card}>
                  <h2>
                    <button type="button" onClick={() => setOpen(isOpen ? "" : key)} aria-expanded={isOpen} className="flex w-full cursor-pointer items-center gap-3 px-5 py-4 text-left text-base font-semibold">
                      {s.label}
                      {hidden && <span className="text-sm font-normal text-[#6d665d]">Hidden</span>}
                      {data[key] !== saved[key] && <span className="size-2 rounded-full bg-copper" title="Unsaved changes" />}
                      <ChevronDown size={18} className={`ml-auto transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden />
                    </button>
                  </h2>
                  {isOpen && (
                    <div className="space-y-5 border-t border-[#efece7] px-5 pt-5 pb-6">
                      {s.seo ? <SeoFields fields={s.fields} value={data[key]} onChange={(v) => set(key, v)} url={siteUrl + (def.path === "/" ? "" : def.path)} /> : <Fields fields={s.fields} value={data[key]} onChange={(v) => set(key, v)} />}
                      <button type="button" onClick={() => window.confirm(`Put the original text and images back in “${s.label}”? Nothing changes on the site until you save.`) && set(key, normalizeFields(s.fields))} className={`${plain} text-[14px]`}><RotateCcw size={15} aria-hidden /> Restore original</button>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
          <SaveBar dirty={dirty} pending={pending} message={message} onSave={save}>
            <a href={def.path} target="_blank" rel="noreferrer" className={plain}><ExternalLink size={15} aria-hidden /> Open page</a>
          </SaveBar>
        </div>
        <div className="sticky top-6 hidden 2xl:block">
          <p className="mb-2 text-sm text-[#6d665d]">Live page. It updates each time you save.</p>
          <div className={`${card} h-[calc(100vh-110px)] overflow-hidden`}>
            <iframe ref={frame} key={version} src={def.path} title={`${def.label} preview`} className="h-[166.67%] w-[166.67%] origin-top-left scale-[.6]" />
          </div>
        </div>
      </div>
    </ProductsContext>
  );
}
