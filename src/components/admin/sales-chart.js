"use client";

import { useState } from "react";
import { inr } from "@/lib/format";

/** Daily sales, one series. Hover, tap or tab to a day for its numbers; the table below holds the same data. */
export default function SalesChart({ days }) {
  const [at, setAt] = useState(-1);
  const top = Math.max(...days.map((d) => d.total));
  if (!top) return <p className="grid h-52 place-items-center text-[15px] text-[#6d665d]">Sales will show here after your first order.</p>;
  const unit = 10 ** Math.floor(Math.log10(top));
  const max = [1, 2, 2.5, 5, 10].map((m) => m * unit).find((m) => m >= top);
  const d = days[at];
  return (
    <div>
      <p className="mb-3 h-6 text-[15px] text-[#57514a]" aria-live="polite">{d ? <><b className="font-semibold text-ink">{inr(d.total)}</b> on {d.label}, {d.count} {d.count === 1 ? "order" : "orders"}</> : "Hover over a day to see its sales"}</p>
      <div className="flex gap-3">
        <div className="flex h-44 flex-col justify-between text-right text-[13px] text-[#6d665d] tabular-nums" aria-hidden>{[max, max / 2, 0].map((v) => <span key={v} className="-my-2.5">{inr(v)}</span>)}</div>
        <div className="relative flex-1">
          {[0, 50, 100].map((y) => <span key={y} className="absolute inset-x-0 h-px bg-[#e9e5df]" style={{ top: `${y}%`, maxHeight: 1 }} aria-hidden />)}
          <div className="relative flex h-44 items-end" onMouseLeave={() => setAt(-1)}>
            {days.map((x, i) => (
              <button key={x.key} type="button" onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => setAt(i)} aria-label={`${x.label}: ${inr(x.total)}, ${x.count} orders`} className="flex h-full flex-1 items-end justify-center px-px outline-offset-0">
                <span className={`block w-full max-w-5 rounded-t transition-colors ${i === at ? "bg-copper" : "bg-[#2f6a47]"}`} style={{ height: x.total ? `max(3px, ${(x.total / max) * 100}%)` : 0 }} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex justify-between pl-16 text-[13px] text-[#6d665d]" aria-hidden><span>{days[0].label}</span><span>{days[Math.floor(days.length / 2)].label}</span><span>{days.at(-1).label}</span></div>
      <details className="mt-3 text-[14.5px]">
        <summary className="cursor-pointer text-[#57514a]">Show as table</summary>
        <table className="mt-2 w-full text-left"><thead><tr className="text-[#6d665d]"><th className="py-1 font-medium">Day</th><th className="font-medium">Orders</th><th className="text-right font-medium">Sales</th></tr></thead><tbody>{days.filter((x) => x.count).map((x) => <tr key={x.key} className="border-t border-[#efece7]"><td className="py-1">{x.label}</td><td>{x.count}</td><td className="text-right tabular-nums">{inr(x.total)}</td></tr>)}</tbody></table>
      </details>
    </div>
  );
}
