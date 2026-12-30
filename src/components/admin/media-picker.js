"use client";

import { useEffect, useRef, useState } from "react";
import { ImageIcon, Upload, X } from "lucide-react";
import { deleteMedia, listMedia, saveMediaAlt } from "@/lib/actions/admin";
import { input, plain, primary } from "./ui";
import { ActionButton } from "./use-save";

export async function uploadFile(file) {
  const body = new FormData();
  body.append("file", file);
  try {
    const r = await fetch("/api/admin/upload", { method: "POST", body });
    return await r.json();
  } catch {
    return { error: "The upload did not finish. Check your connection and try again." };
  }
}

const checks = { backgroundImage: "repeating-conic-gradient(#ece7df 0 25%, #f8f5f0 0 50%)", backgroundSize: "18px 18px" };

/* Plain <img> is deliberate in the admin: previews are small and should show the exact stored file. */
export function Thumb({ src, kind, className = "" }) {
  if (!src) return <span className={`grid place-items-center bg-[#f1ede7] text-[#a29b90] ${className}`}><ImageIcon size={22} strokeWidth={1.4} aria-hidden /></span>;
  if (kind === "video" || /\.(mp4|webm)$/i.test(src)) return <video src={src} muted preload="metadata" className={`bg-black object-cover ${className}`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" style={checks} className={`object-contain ${className}`} />;
}

export function UploadButton({ onUploaded, kind = "any", multiple, className = primary }) {
  const ref = useRef(null);
  const [state, setState] = useState("");
  const [error, setError] = useState("");
  const accept = { image: "image/*", video: "video/mp4,video/webm", any: "image/*,video/mp4,video/webm" }[kind];
  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button type="button" className={className} disabled={Boolean(state)} onClick={() => ref.current.click()}><Upload size={16} aria-hidden /> {state || "Upload"}</button>
      <input ref={ref} type="file" accept={accept} multiple={multiple} hidden onChange={async (e) => {
        const files = [...e.target.files];
        e.target.value = "";
        setError("");
        for (const [i, f] of files.entries()) {
          setState(files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : "Uploading…");
          const r = await uploadFile(f);
          if (r.error) setError(`${f.name}: ${r.error}`);
          else onUploaded(r);
        }
        setState("");
      }} />
      {error && <span role="alert" className="text-sm text-red-800">{error}</span>}
    </span>
  );
}

function useLibrary(kind) {
  const [items, setItems] = useState(null);
  const [q, setQ] = useState("");
  const [more, setMore] = useState(true);
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => listMedia({ kind, q }).then((r) => { if (live) { setItems(r); setMore(r.length === 60); } }), q ? 250 : 0);
    return () => { live = false; clearTimeout(t); };
  }, [kind, q]);
  const loadMore = async () => {
    const r = await listMedia({ kind, q, skip: items.length });
    setItems([...items, ...r]);
    setMore(r.length === 60);
  };
  return { items, setItems, q, setQ, more, loadMore };
}

export function MediaPicker({ kind, onPick, onClose }) {
  const lib = useLibrary(kind);
  const box = useRef(null);
  useEffect(() => {
    const d = box.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={box} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === box.current && onClose()} aria-label="Choose a file" className="m-auto h-[86vh] w-[min(1000px,94vw)] rounded-2xl p-0 backdrop:bg-black/45">
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center gap-3 border-b border-[#e4e0da] p-4">
          <h2 className="mr-auto text-lg font-semibold">Choose {kind === "video" ? "a video" : "an image"}</h2>
          <input type="search" value={lib.q} onChange={(e) => lib.setQ(e.target.value)} placeholder="Search files" aria-label="Search files" className={`${input} !w-48`} />
          <UploadButton kind={kind} onUploaded={onPick} />
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-[#f4f1ec]"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {!lib.items ? <p className="py-16 text-center text-[#6d665d]">Loading…</p> : !lib.items.length ? <p className="py-16 text-center text-[#6d665d]">No files found. Upload one to get started.</p> : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {lib.items.map((m) => (
                <li key={m._id}><button type="button" onClick={() => onPick(m)} className="block w-full cursor-pointer overflow-hidden rounded-lg border border-[#e4e0da] text-left hover:border-forest">
                  <Thumb src={m.src} kind={m.kind} className="aspect-[4/3] w-full" />
                  <span className="block truncate px-2.5 py-2 text-[13px]">{m.name}</span>
                </button></li>
              ))}
            </ul>
          )}
          {lib.items && lib.more && <p className="mt-4 text-center"><button type="button" className={plain} onClick={lib.loadMore}>Load more</button></p>}
        </div>
      </div>
    </dialog>
  );
}

/** The full Media screen. */
export function MediaLibrary() {
  const lib = useLibrary("");
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <UploadButton multiple onUploaded={(m) => lib.setItems((cur) => [m, ...(cur || [])])} />
        <input type="search" value={lib.q} onChange={(e) => lib.setQ(e.target.value)} placeholder="Search files" aria-label="Search files" className={`${input} max-w-xs`} />
      </div>
      {!lib.items ? <p className="py-16 text-center text-[#6d665d]">Loading…</p> : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {lib.items.map((m) => (
            <li key={m._id} className="overflow-hidden rounded-xl border border-[#e4e0da] bg-white">
              <Thumb src={m.src} kind={m.kind} className="aspect-[16/10] w-full" />
              <div className="space-y-2.5 p-3.5">
                <p className="truncate text-[14.5px] font-medium" title={m.name}>{m.name}</p>
                <p className="text-[13px] text-[#6d665d]">{m.width ? `${m.width} × ${m.height}, ` : ""}{m.size > 1048576 ? `${(m.size / 1048576).toFixed(1)} MB` : `${Math.round(m.size / 1024)} KB`}</p>
                {m.kind === "image" && <input defaultValue={m.alt} onBlur={(e) => e.target.value !== m.alt && saveMediaAlt(m._id, e.target.value)} placeholder="Default alt text" aria-label={`Default alt text for ${m.name}`} className={`${input} text-sm`} />}
                {!m.builtin && <ActionButton tone="danger" className="-ml-4" confirm={`Delete ${m.name}? This cannot be undone.`} action={async () => { const r = await deleteMedia(m._id); if (r.ok) lib.setItems((c) => c.filter((x) => x._id !== m._id)); return r; }}>Delete</ActionButton>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {lib.items && lib.more && <p className="mt-6 text-center"><button type="button" className={plain} onClick={lib.loadMore}>Load more</button></p>}
    </>
  );
}
