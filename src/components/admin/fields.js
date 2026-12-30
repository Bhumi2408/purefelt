"use client";

import { createContext, useContext, useId, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import { normalizeFields } from "@/lib/content-schema";
import { ICONS, Icon } from "../icons";
import { input, plain } from "./ui";
import { MediaPicker, Thumb } from "./media-picker";

/** Products available to product pickers: [{ slug, name, image, status }]. */
export const ProductsContext = createContext([]);

const small = "grid size-9 cursor-pointer place-items-center rounded-md text-[#57514a] hover:bg-[#efebe4] disabled:cursor-not-allowed disabled:opacity-30";

export function Row({ label, hint, children, id, count }) {
  return (
    <div>
      {label && <label htmlFor={id} className="mb-1.5 flex justify-between text-[14.5px] font-medium">{label}{count}</label>}
      {children}
      {hint && <p className="mt-1.5 text-[13.5px] text-[#6d665d]">{hint}</p>}
    </div>
  );
}

export function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex w-fit cursor-pointer items-center gap-3 text-[15px] font-medium">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="relative h-6 w-11 shrink-0 rounded-full bg-[#c9c2b7] transition-colors peer-checked:bg-forest peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-copper after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
      {label}
    </label>
  );
}

export function ImageInput({ label, value, onChange, hint, cover }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <Row label={label} hint={hint} id={id}>
      <div className="flex flex-wrap gap-4 rounded-lg border border-[#e4e0da] bg-[#fbfaf8] p-3">
        <button type="button" onClick={() => setOpen(true)} aria-label={`Change image: ${label || "image"}`} className="shrink-0 cursor-pointer overflow-hidden rounded-md border border-[#e4e0da] hover:border-forest"><Thumb src={value.src} className="h-24 w-32" /></button>
        <div className="min-w-52 flex-1 space-y-2.5">
          <div className="flex flex-wrap gap-2">
            <button type="button" className={plain} onClick={() => setOpen(true)}>{value.src ? "Change image" : "Choose image"}</button>
            {value.src && <button type="button" className={`${plain} border-transparent bg-transparent`} onClick={() => onChange({ ...value, src: "", alt: "" })}>Remove</button>}
          </div>
          <input id={id} value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} placeholder="Alt text: describe the image for Google" maxLength={300} className={input} />
          {cover && <label className="flex cursor-pointer items-center gap-2 text-[14.5px]"><input type="checkbox" checked={Boolean(value.cover)} onChange={(e) => onChange({ ...value, cover: e.target.checked })} className="size-4 accent-forest" /> Fill the whole frame (for photos with a background)</label>}
        </div>
      </div>
      {open && <MediaPicker kind="image" onClose={() => setOpen(false)} onPick={(m) => { onChange({ ...value, src: m.src, alt: m.alt || (value.src ? "" : value.alt) }); setOpen(false); }} />}
    </Row>
  );
}

function VideoInput({ label, value, onChange, hint }) {
  const [open, setOpen] = useState(false);
  return (
    <Row label={label} hint={hint || "MP4 or WebM, up to 80 MB. Shorter files load faster."}>
      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-[#e4e0da] bg-[#fbfaf8] p-3">
        <Thumb src={value} kind={value ? "video" : ""} className="h-28 w-48 rounded-md" />
        <button type="button" className={plain} onClick={() => setOpen(true)}>{value ? "Change video" : "Choose video"}</button>
        {value && <button type="button" className={`${plain} border-transparent bg-transparent`} onClick={() => onChange("")}>Remove</button>}
      </div>
      {open && <MediaPicker kind="video" onClose={() => setOpen(false)} onPick={(m) => { onChange(m.src); setOpen(false); }} />}
    </Row>
  );
}

function IconInput({ label, value, onChange }) {
  return (
    <Row label={label}>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
        {Object.keys(ICONS).map((k) => (
          <button key={k} type="button" onClick={() => onChange(k)} aria-label={k} title={k} aria-pressed={k === value} className="grid size-10 cursor-pointer place-items-center rounded-lg border border-[#e4e0da] text-[#57514a] hover:border-forest aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-white"><Icon name={k} size={20} /></button>
        ))}
      </div>
    </Row>
  );
}

const move = (list, i, by) => {
  const next = [...list];
  [next[i], next[i + by]] = [next[i + by], next[i]];
  return next;
};

function ProductsInput({ label, value, onChange, hint, max = 24 }) {
  const all = useContext(ProductsContext);
  const left = all.filter((p) => !value.includes(p.slug));
  return (
    <Row label={label} hint={hint}>
      <ul className="space-y-2">
        {value.map((slug, i) => {
          const p = all.find((x) => x.slug === slug);
          return (
            <li key={slug} className="flex items-center gap-3 rounded-lg border border-[#e4e0da] bg-[#fbfaf8] p-2">
              <Thumb src={p?.image} className="size-12 rounded-md" />
              <span className="flex-1 text-[15px]">{p?.name || slug}{p?.status !== "active" && <span className="ml-2 text-sm text-[#8a1f11]">{p ? "Draft, not shown on the site" : "Address changed or product deleted"}</span>}</span>
              {max > 1 && <><button type="button" className={small} disabled={!i} onClick={() => onChange(move(value, i, -1))} aria-label="Move up"><ArrowUp size={16} /></button><button type="button" className={small} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))} aria-label="Move down"><ArrowDown size={16} /></button></>}
              <button type="button" className={small} onClick={() => onChange(value.filter((s) => s !== slug))} aria-label="Remove"><Trash2 size={16} /></button>
            </li>
          );
        })}
      </ul>
      {value.length < max && left.length > 0 && (
        <select value="" onChange={(e) => onChange([...value, e.target.value])} aria-label="Add a product" className={`${input} mt-2 cursor-pointer`}>
          <option value="" disabled>Add a product…</option>
          {left.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
        </select>
      )}
    </Row>
  );
}

export function ListInput({ label, itemName, fields, value, onChange, hint, itemProps }) {
  const [open, setOpen] = useState(-1);
  const name = (item, i) => {
    const t = item.title || item.label || item.question || item.name || (item.image?.src || item.src ? item.alt || item.image?.alt : "") || "";
    return String(t).replace(/\n/g, " ") || `${itemName} ${i + 1}`;
  };
  return (
    <Row label={label} hint={hint}>
      <ul className="space-y-2">
        {value.map((item, i) => (
          <li key={i} className="rounded-lg border border-[#e4e0da] bg-[#fbfaf8]">
            <div className="flex items-center gap-1 pr-1.5">
              <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 px-3 py-2.5 text-left text-[15px]">
                <ChevronDown size={16} className={`shrink-0 transition-transform ${open === i ? "" : "-rotate-90"}`} aria-hidden />
                {(item.image?.src || item.src) && <Thumb src={item.image?.src || item.src} className="size-9 shrink-0 rounded" />}
                {item.icon && <Icon name={item.icon} size={20} className="shrink-0" />}
                <span className="truncate">{name(item, i)}</span>
              </button>
              <button type="button" className={small} disabled={!i} onClick={() => { onChange(move(value, i, -1)); setOpen(-1); }} aria-label="Move up"><ArrowUp size={16} /></button>
              <button type="button" className={small} disabled={i === value.length - 1} onClick={() => { onChange(move(value, i, 1)); setOpen(-1); }} aria-label="Move down"><ArrowDown size={16} /></button>
              <button type="button" className={small} onClick={() => { onChange(value.filter((_, k) => k !== i)); setOpen(-1); }} aria-label={`Delete ${name(item, i)}`}><Trash2 size={16} /></button>
            </div>
            {open === i && <div className="space-y-4 border-t border-[#e4e0da] bg-white p-4"><Fields fields={fields} value={item} onChange={(v) => onChange(value.map((x, k) => (k === i ? v : x)))} {...itemProps} /></div>}
          </li>
        ))}
      </ul>
      <button type="button" className={`${plain} mt-2`} onClick={() => { onChange([...value, normalizeFields(fields)]); setOpen(value.length); }}><Plus size={16} aria-hidden /> Add {itemName.toLowerCase()}</button>
    </Row>
  );
}

function TextInput({ f, value, onChange }) {
  const id = useId();
  const over = f.max && value.length > f.max;
  const p = { id, value, onChange: (e) => onChange(e.target.value), className: input };
  return (
    <Row label={f.label} hint={f.hint} id={id} count={f.max && <span className={`font-normal ${over ? "text-[#8a5300]" : "text-[#6d665d]"}`}>{value.length} / {f.max}</span>}>
      {f.type === "textarea" ? <textarea rows={Math.min(8, Math.max(2, value.split("\n").length, Math.ceil(value.length / 80)))} {...p} /> : <input {...p} placeholder={f.type === "link" ? "/shop or https://…" : undefined} />}
    </Row>
  );
}

/** Draws the right control for every field in a schema. */
export function Fields({ fields, value, onChange }) {
  return Object.entries(fields).map(([key, f]) => {
    const v = value[key];
    const set = (next) => onChange({ ...value, [key]: next });
    const p = { label: f.label, hint: f.hint, value: v, onChange: set };
    switch (f.type) {
      case "toggle": return <Toggle key={key} label={f.label} checked={v} onChange={set} />;
      case "image": return <ImageInput key={key} {...p} />;
      case "video": return <VideoInput key={key} {...p} />;
      case "icon": return <IconInput key={key} {...p} />;
      case "products": return <ProductsInput key={key} {...p} max={f.max} />;
      case "list": return <ListInput key={key} {...p} itemName={f.itemName} fields={f.fields} />;
      default: return <TextInput key={key} f={f} value={v} onChange={set} />;
    }
  });
}

/** SEO fields with a live Google result preview. */
export function SeoFields({ fields, value, onChange, url, fallbackTitle, fallbackText }) {
  const title = value.title || fallbackTitle || "Page title";
  const text = value.description || fallbackText || "The meta description appears here.";
  return (
    <>
      <div className="rounded-lg border border-[#e4e0da] p-4" aria-label="Google preview">
        <p className="mb-2 text-[13.5px] text-[#6d665d]">How it can look on Google</p>
        <p className="truncate text-[14px] text-[#4d5156]">{url}</p>
        <p className="truncate text-[20px] leading-snug text-[#1a0dab]">{title}</p>
        <p className="line-clamp-2 text-[14px] leading-relaxed text-[#4d5156]">{text}</p>
      </div>
      <Fields fields={fields} value={value} onChange={onChange} />
    </>
  );
}
