"use client";

export default function StoreError({ reset }) {
  return (
    <div className="wrap grid min-h-[60vh] place-content-center justify-items-center py-20 text-center">
      <h1 className="display text-5xl">Something went wrong</h1>
      <p className="mt-4 mb-8 text-lg text-ink/80">Please try again in a moment.</p>
      <button type="button" onClick={reset} className="btn-forest">Try again</button>
    </div>
  );
}
