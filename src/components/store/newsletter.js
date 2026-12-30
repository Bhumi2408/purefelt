"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { subscribe } from "@/lib/actions/shop";

export default function Newsletter({ placeholder, success }) {
  const [state, action, pending] = useActionState(subscribe, null);
  if (state?.ok) return <p role="status" className="rounded-lg border border-cream/40 px-4 py-3 text-[14px]">{success}</p>;
  return (
    <form action={action} noValidate>
      <div className="flex items-center rounded-lg border border-cream/60 focus-within:border-cream">
        <input name="email" type="email" required autoComplete="email" placeholder={placeholder} aria-label={placeholder} className="min-w-0 flex-1 bg-transparent px-4 py-3 text-base outline-none placeholder:text-cream/65 sm:text-[14px]" />
        <button disabled={pending} aria-label="Subscribe" className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-white/10 disabled:opacity-50">
          <ArrowRight size={18} strokeWidth={1.6} />
        </button>
      </div>
      {state?.error && <p role="alert" className="mt-2 text-[13px] text-[#ffc9b0]">{state.error}</p>}
    </form>
  );
}
