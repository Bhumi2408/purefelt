import Link from "next/link";

export const card = "rounded-xl border border-[#e4e0da] bg-white";
export const input = "w-full rounded-lg border border-[#d5cfc6] bg-white px-3 py-2 text-[15px] outline-none transition-colors placeholder:text-[#9b948a] focus:border-forest focus:ring-2 focus:ring-forest/15";
export const btn = "inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-[14.5px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";
export const primary = `${btn} bg-forest text-white hover:bg-forest-light`;
export const plain = `${btn} border border-[#d5cfc6] bg-white hover:bg-[#f4f1ec]`;
export const danger = `${btn} text-red-800 hover:bg-red-50`;

export function Title({ children, back, text, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back && <Link href={back[1]} className="text-sm text-[#6d665d] hover:underline">← {back[0]}</Link>}
        <h1 className="text-[26px] font-semibold tracking-[-0.015em]">{children}</h1>
        {text && <p className="mt-1 max-w-[70ch] text-[15px] text-[#6d665d]">{text}</p>}
      </div>
      {action}
    </div>
  );
}

const TONES = {
  green: "bg-[#e3efe6] text-[#17492a]",
  amber: "bg-[#fbedcf] text-[#6b4500]",
  red: "bg-[#fbe4e0] text-[#8a1f11]",
  blue: "bg-[#e2ecf7] text-[#1c4470]",
  grey: "bg-[#eeebe6] text-[#57514a]",
};
export const Badge = ({ tone = "grey", children }) => <span className={`inline-block rounded-md px-2 py-0.5 text-[13px] font-medium whitespace-nowrap ${TONES[tone]}`}>{children}</span>;

export const orderTone = { pending_payment: "amber", placed: "blue", confirmed: "blue", packed: "blue", shipped: "blue", delivered: "green", cancelled: "red", returned: "red" };

/** Table that scrolls inside its own card on small screens. */
export function Table({ head, children, empty, count }) {
  if (!count) return <div className={`${card} px-6 py-14 text-center text-[#6d665d]`}>{empty}</div>;
  return (
    <div className={`${card} overflow-x-auto`}>
      <table className="w-full text-left text-[15px]">
        <thead><tr className="border-b border-[#e4e0da] text-sm text-[#6d665d]">{head.map((h, i) => <th key={i} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-[#efece7]">{children}</tbody>
      </table>
    </div>
  );
}
export const Td = ({ children, className = "", ...p }) => <td className={`px-4 py-3 align-middle ${className}`} {...p}>{children}</td>;

export function Pager({ page, total, size, href }) {
  const pages = Math.ceil(total / size);
  if (pages < 2) return null;
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center justify-between text-[15px]">
      {page > 1 ? <Link className={plain} href={href(page - 1)}>Previous</Link> : <span />}
      <span className="text-[#6d665d]">Page {page} of {pages}</span>
      {page < pages ? <Link className={plain} href={href(page + 1)}>Next</Link> : <span />}
    </nav>
  );
}
