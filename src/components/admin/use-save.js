"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { btn, danger, plain, primary } from "./ui";

/** Runs a server action and keeps its pending state and message together. */
export function useSave() {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState(null);
  useEffect(() => {
    if (!message?.ok || message.copy) return;
    const t = setTimeout(() => setMessage(null), 5000);
    return () => clearTimeout(t);
  }, [message]);
  const run = (fn, done) =>
    start(async () => {
      let r;
      try {
        r = await fn();
      } catch (e) {
        // Redirects from a server action arrive as errors that Next.js needs to see.
        if (String(e?.digest || "").startsWith("NEXT_")) throw e;
        r = { error: "This could not be saved. Check your connection and try again." };
      }
      setMessage(r || null);
      if (r && !r.error) done?.(r);
    });
  return { pending, message, run, setMessage };
}

export function Message({ message }) {
  if (!message) return null;
  return <span role={message.error ? "alert" : "status"} className={`text-[14.5px] font-medium ${message.error ? "text-red-800" : "text-[#17492a]"}`}>{message.error || message.ok}</span>;
}

/** Bar that stays in view while editing long forms. */
export function SaveBar({ dirty, pending, message, onSave, children }) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex flex-wrap items-center gap-3 border-t border-[#e4e0da] bg-white/95 px-4 py-3 backdrop-blur-sm sm:-mx-8 sm:px-8">
      <button type="button" onClick={onSave} disabled={pending || !dirty} className={primary}>{pending ? "Saving…" : "Save changes"}</button>
      {children}
      {message ? <Message message={message} /> : dirty && <span className="text-[14.5px] text-[#6d665d]">You have unsaved changes</span>}
    </div>
  );
}

/** Button that runs one action. Destructive ones ask first. */
export function ActionButton({ action, children, confirm, tone = "plain", className = "" }) {
  const { pending, message, run } = useSave();
  const router = useRouter();
  const style = { plain, primary, danger, link: `${btn} px-2 underline underline-offset-4` }[tone];
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button type="button" disabled={pending} className={`${style} ${className}`} onClick={() => (!confirm || window.confirm(confirm)) && run(action, () => router.refresh())}>
        {pending ? "Working…" : children}
      </button>
      {(message?.error || message?.copy) && <Message message={message} />}
      {message?.copy && <input readOnly value={message.copy} onFocus={(e) => e.target.select()} aria-label="Link to copy" className="w-64 rounded border border-[#d5cfc6] px-2 py-1 text-sm" />}
    </span>
  );
}
