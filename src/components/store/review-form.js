"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReview } from "@/lib/actions/shop";

export default function ReviewForm({ productId, name }) {
  const [state, action, pending] = useActionState(submitReview, null);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  if (state?.ok) return <p role="status" className="mt-6 rounded-xl bg-blush p-5">Thank you. Your review will appear here once we have checked it.</p>;
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="btn-outline mt-6">Write a review</button>;
  const v = state?.values || {};
  return (
    <form action={action} className="mt-6 space-y-4 rounded-2xl bg-blush p-5">
      <input type="hidden" name="productId" value={productId} />
      <fieldset>
        <legend className="label">Your rating for {name}</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded p-1 has-focus-visible:outline-2 has-focus-visible:outline-copper">
              <input type="radio" name="rating" value={n} className="sr-only" checked={rating === n} onChange={() => setRating(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`} />
              <Star size={27} strokeWidth={1.3} className={n <= rating ? "fill-copper text-copper" : "text-copper/60"} aria-hidden />
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block"><span className="label">Your name</span><input name="name" required maxLength={60} defaultValue={v.name} className="field" /></label>
      <label className="block"><span className="label">Title (optional)</span><input name="title" maxLength={100} defaultValue={v.title} className="field" /></label>
      <label className="block"><span className="label">How does it wear on you?</span><textarea name="text" required rows={4} maxLength={2000} defaultValue={v.text} className="field" /></label>
      {state?.error && <p role="alert" className="text-sm text-red-800">{state.error}</p>}
      <button disabled={pending} className="btn-forest">{pending ? "Sending…" : "Submit review"}</button>
    </form>
  );
}
