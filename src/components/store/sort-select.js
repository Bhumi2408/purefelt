"use client";

import { useRouter } from "next/navigation";

export default function SortSelect({ label, value, options }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-3 text-[15px]">
      <span className="text-muted">{label}</span>
      <select
        value={value}
        onChange={(e) => router.push(options.find((o) => o.value === e.target.value).href, { scroll: false })}
        className="cursor-pointer rounded-lg border border-line bg-white/70 py-2 pr-8 pl-3 font-medium"
      >
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}
