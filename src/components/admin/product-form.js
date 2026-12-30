"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { deleteProduct, saveProduct } from "@/lib/actions/admin";
import { CATEGORIES, FAMILIES, SEO_FIELDS, normalizeFields } from "@/lib/content-schema";
import { slugify } from "@/lib/format";
import { ImageInput, ListInput, Row, SeoFields } from "./fields";
import RichText from "./rich-text";
import { ActionButton, SaveBar, useSave } from "./use-save";
import { card, input, plain } from "./ui";

const T = (label, o) => ({ type: "text", label, default: "", ...o });
const DETAIL = { title: T("Heading"), body: { type: "textarea", label: "Text", default: "" } };
const blankImage = { src: "", alt: "" };
const load = (p) => ({ ...p, tags: (p.tags || []).join(", "), variants: p.variants.map((v) => ({ ...v, loadedStock: v.stock })), seo: normalizeFields(SEO_FIELDS, p.seo) });

export function Panel({ title, text, children }) {
  return <section className={`${card} p-5 sm:p-6`}><h2 className="text-base font-semibold">{title}</h2>{text && <p className="mt-1 text-[14.5px] text-[#6d665d]">{text}</p>}<div className="mt-5 space-y-5">{children}</div></section>;
}

export default function ProductForm({ product, siteUrl }) {
  const router = useRouter();
  const [p, setP] = useState(() => load(product));
  const [saved, setSaved] = useState(p);
  const { pending, message, run, setMessage } = useSave();
  const set = (patch) => { setMessage(null); setP((x) => ({ ...x, ...patch })); };
  const text = (key, label, o = {}) => (
    <Row label={label} hint={o.hint} id={key}>
      {o.rows ? <textarea id={key} rows={o.rows} value={p[key]} onChange={(e) => set({ [key]: e.target.value })} className={input} /> : <input id={key} value={p[key]} onChange={(e) => set({ [key]: e.target.value })} placeholder={o.placeholder} type={o.type || "text"} className={input} />}
    </Row>
  );
  const choose = (key, label, options) => (
    <Row label={label} id={key}><select id={key} value={p[key]} onChange={(e) => set({ [key]: e.target.value })} className={`${input} cursor-pointer`}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Row>
  );
  const variant = (i, patch) => set({ variants: p.variants.map((v, k) => (k === i ? { ...v, ...patch } : v)) });
  const save = () => run(() => saveProduct(p), (r) => { const next = load(r.product); setP(next); setSaved(next); if (!p._id) router.replace(`/admin/products/${r.id}`); });
  const path = `/product/${p.slug || slugify(p.name) || "…"}`;

  return (
    <>
      <div className="grid items-start gap-5 xl:grid-cols-[1.8fr_1fr]">
        <div className="space-y-5">
          <Panel title="Details">
            {text("name", "Name")}
            {text("subtitle", "Subtitle", { placeholder: "Eau de Parfum" })}
            {text("short", "Short description", { rows: 3, hint: "Shown beside the photos and in search." })}
            <RichText label="Full description" value={p.description} onChange={(description) => set({ description })} />
          </Panel>

          <Panel title="Photos" text="The first photo is used on cards and in the bag.">
            {p.images.map((img, i) => (
              <div key={i} className="space-y-1">
                <ImageInput label={i ? `Photo ${i + 1}` : "Main photo"} cover value={{ ...blankImage, ...img }} onChange={(v) => set({ images: v.src ? p.images.map((x, k) => (k === i ? v : x)) : p.images.filter((_, k) => k !== i) })} />
                {i > 0 && <button type="button" onClick={() => set({ images: [img, ...p.images.filter((_, k) => k !== i)] })} className="cursor-pointer text-[14px] underline underline-offset-4">Make this the main photo</button>}
              </div>
            ))}
            {p.images.length < 12 && <ImageInput key={p.images.length} label="Add a photo" value={blankImage} onChange={(v) => v.src && set({ images: [...p.images, v] })} />}
          </Panel>

          <Panel title="Sizes, price and stock">
            {p.variants.map((v, i) => (
              <div key={v.id || i} className="grid grid-cols-2 gap-3 rounded-lg border border-[#e4e0da] bg-[#fbfaf8] p-3.5 md:grid-cols-[1.1fr_1fr_1fr_.8fr_1.2fr_auto]">
                {[["label", "Size", "50 mL"], ["price", "Price (₹)", "0", "number"], ["compareAt", "Old price (₹)", "Optional", "number"], ["stock", "Stock", "0", "number"], ["sku", "SKU", "Optional"]].map(([k, l, ph, type]) => (
                  <Row key={k} label={l} id={`${k}${i}`}><input id={`${k}${i}`} type={type || "text"} min={0} value={type && k === "compareAt" && !v[k] ? "" : v[k]} placeholder={ph} onChange={(e) => variant(i, { [k]: e.target.value })} className={input} /></Row>
                ))}
                <button type="button" disabled={p.variants.length === 1} onClick={() => set({ variants: p.variants.filter((_, k) => k !== i) })} aria-label={`Remove size ${v.label}`} className="mb-0.5 grid size-10 cursor-pointer place-items-center self-end rounded-lg hover:bg-[#efebe4] disabled:opacity-30"><Trash2 size={17} /></button>
              </div>
            ))}
            <button type="button" className={plain} onClick={() => set({ variants: [...p.variants, { label: "", price: "", compareAt: 0, stock: 0, sku: "" }] })}><Plus size={16} aria-hidden /> Add size</button>
          </Panel>

          <Panel title="Fragrance notes" text="Shown as top, heart and base notes. Empty groups stay hidden.">
            {p.notes.map((n, i) => {
              const edit = (patch) => set({ notes: p.notes.map((x, k) => (k === i ? { ...x, ...patch } : x)) });
              return (
                <div key={i} className="space-y-3 rounded-lg border border-[#e4e0da] p-3.5">
                  <div className="flex gap-3">
                    <select value={n.stage} aria-label="Stage" onChange={(e) => edit({ stage: e.target.value })} className={`${input} !w-32 shrink-0 cursor-pointer`}><option value="top">Top</option><option value="heart">Heart</option><option value="base">Base</option></select>
                    <input value={n.name} aria-label="Note name" placeholder="Bergamot" onChange={(e) => edit({ name: e.target.value })} className={input} />
                    <button type="button" onClick={() => set({ notes: p.notes.filter((_, k) => k !== i) })} aria-label={`Remove ${n.name || "note"}`} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-[#efebe4]"><Trash2 size={17} /></button>
                  </div>
                  <ImageInput value={{ ...blankImage, ...n.image }} onChange={(v) => edit({ image: v })} />
                </div>
              );
            })}
            <button type="button" className={plain} onClick={() => set({ notes: [...p.notes, { stage: "top", name: "", image: blankImage }] })}><Plus size={16} aria-hidden /> Add note</button>
          </Panel>

          <Panel title="Extra information">
            <ListInput label="Expandable sections" itemName="Section" fields={DETAIL} value={p.details} onChange={(details) => set({ details })} hint="For example ingredients, or what is in the box." />
          </Panel>

          <Panel title="SEO">
            <Row label="Page address" id="slug" hint="If you change this later, the old address forwards to the new one automatically."><input id="slug" value={p.slug} onChange={(e) => set({ slug: e.target.value })} onBlur={(e) => set({ slug: slugify(e.target.value) })} placeholder={slugify(p.name)} className={input} /></Row>
            <SeoFields fields={SEO_FIELDS} value={p.seo} onChange={(seo) => set({ seo })} url={siteUrl + path} fallbackTitle={`${p.name} ${p.subtitle}`.trim()} fallbackText={p.short} />
          </Panel>
        </div>

        <div className="space-y-5 xl:sticky xl:top-6">
          <Panel title="Visibility">
            {choose("status", "Status", [{ value: "active", label: "Live on the site" }, { value: "draft", label: "Draft, hidden" }])}
            {text("badge", "Badge", { placeholder: "New, Bestseller…", hint: "Small label on the photo. Leave empty for none." })}
            {text("sort", "Position in shop", { type: "number", hint: "Lower numbers come first." })}
          </Panel>
          <Panel title="Organise">
            {choose("type", "Type", [{ value: "perfume", label: "Perfume" }, { value: "set", label: "Discovery or gift set" }])}
            {choose("category", "Category", [{ value: "", label: "None" }, ...CATEGORIES])}
            {choose("family", "Scent family", [{ value: "", label: "None" }, ...FAMILIES])}
            {text("tags", "Tags", { hint: "Comma separated. Used by search. For example: day, evening, gift." })}
          </Panel>
        </div>
      </div>
      <SaveBar dirty={p !== saved || !p._id} pending={pending} message={message} onSave={save}>
        {p._id && saved.status === "active" && <a href={`/product/${saved.slug}`} target="_blank" rel="noreferrer" className={plain}><ExternalLink size={15} aria-hidden /> View</a>}
        {p._id && <ActionButton tone="danger" action={() => deleteProduct(p._id)} confirm={`Delete ${p.name} and its reviews? This cannot be undone. Past orders keep their details.`}>Delete</ActionButton>}
      </SaveBar>
    </>
  );
}
