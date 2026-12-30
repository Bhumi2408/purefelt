"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { findOrder } from "@/lib/actions/shop";

export default function TrackForm() {
  const [state, action, pending] = useActionState(findOrder, null);
  const router = useRouter();
  useEffect(() => {
    if (state?.url) router.push(state.url);
  }, [state, router]);
  return (
    <form action={action} className="mt-8 space-y-5">
      <label className="block"><span className="label">Order number</span><input name="number" required placeholder="PF1A2B3C4D" maxLength={20} className="field uppercase placeholder:text-muted/50" /></label>
      <label className="block"><span className="label">Email address</span><input name="email" type="email" required autoComplete="email" className="field" /></label>
      {state?.error && <p role="alert" className="text-red-800">{state.error}</p>}
      <button disabled={pending || Boolean(state?.url)} className="btn-forest min-h-12 w-full text-base">{pending || state?.url ? "Looking…" : "Find my order"}</button>
    </form>
  );
}
