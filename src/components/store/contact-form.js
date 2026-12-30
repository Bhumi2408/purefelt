"use client";

import { useActionState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { sendMessage } from "@/lib/actions/shop";

const line = "mt-1 w-full rounded-none border-0 border-b border-copper/45 bg-transparent px-0 py-2.5 text-[17px] outline-none transition-colors hover:border-copper focus:border-forest focus:shadow-[0_1px_0_0_var(--color-forest)]";
const Field = ({ label, className = "", ...p }) => (
  <label className={`block ${className}`}>
    <span className="text-sm font-medium text-muted">{label}</span>
    <input className={line} {...p} />
  </label>
);

export default function ContactForm({ f }) {
  const [state, action, pending] = useActionState(sendMessage, null);
  if (state?.ok) {
    return (
      <div role="status" className="grid min-h-80 place-content-center justify-items-center gap-4 text-center [animation:fade-in_.4s]">
        <span className="grid size-16 place-items-center rounded-full bg-forest text-cream"><Check size={28} strokeWidth={1.6} aria-hidden /></span>
        <h2 className="display text-4xl">{f.successTitle}</h2>
        <p className="max-w-[38ch] text-lg leading-relaxed text-ink/85">{f.success}</p>
      </div>
    );
  }
  const v = state?.values || {};
  const chosen = v.subject || f.subjects[0]?.label;
  return (
    <form action={action} className="relative">
      <h2 className="display text-[clamp(2rem,3vw,3rem)]">{f.heading}</h2>
      {f.text && <p className="mt-2 text-ink/80">{f.text}</p>}

      {f.subjects.length > 0 && (
        <fieldset className="mt-8">
          <legend className="text-sm font-medium text-muted">{f.subjectLabel}</legend>
          <div key={chosen} className="mt-3 flex flex-wrap gap-2.5">
            {f.subjects.map((s) => (
              <label key={s.label} className="cursor-pointer rounded-full border border-copper/45 px-4 py-2 text-[15px] transition-colors hover:border-copper hover:bg-blush has-checked:border-forest has-checked:bg-forest has-checked:text-cream has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-copper">
                <input type="radio" name="subject" value={s.label} defaultChecked={s.label === chosen} className="sr-only" />
                {s.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2">
        <Field label={f.nameLabel} name="name" required maxLength={80} autoComplete="name" defaultValue={v.name} />
        <Field label={f.phoneLabel} name="phone" type="tel" autoComplete="tel" maxLength={20} defaultValue={v.phone} />
        <Field label={f.emailLabel} name="email" type="email" required autoComplete="email" defaultValue={v.email} className="sm:col-span-2" />
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-muted">{f.messageLabel}</span>
          <textarea name="message" required rows={4} maxLength={4000} defaultValue={v.message} className={`${line} block field-sizing-content min-h-28 resize-none leading-relaxed`} />
        </label>
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />

      {state?.error && <p role="alert" className="mt-5 text-red-800">{state.error}</p>}
      <button disabled={pending} className="btn-forest mt-8 min-h-13 w-full px-9 text-base sm:w-auto">{pending ? "Sending…" : f.buttonLabel} <ArrowRight size={18} strokeWidth={1.5} className="arrow" aria-hidden /></button>
    </form>
  );
}
