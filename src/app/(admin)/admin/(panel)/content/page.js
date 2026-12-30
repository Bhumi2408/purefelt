import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { PAGES } from "@/lib/content-schema";
import { fmtDateTime } from "@/lib/format";
import { Title, card } from "@/components/admin/ui";

export const metadata = { title: "Text & images" };

export default async function ContentList() {
  await requireAdmin();
  const saved = await (await collection("content")).find({}, { projection: { updatedAt: 1 } }).toArray();
  return (
    <>
      <Title text="Every heading, paragraph, button, image and video on the website. Choose a page to edit it.">Text & images</Title>
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {Object.entries(PAGES).map(([key, p]) => {
          const at = saved.find((d) => d._id === key)?.updatedAt;
          return (
            <li key={key}>
              <Link href={`/admin/content/${key}`} className={`${card} flex h-full items-center gap-4 p-5 transition-colors hover:border-forest`}>
                <span className="flex-1"><b className="block text-[16px] font-semibold">{p.label}</b><span className="mt-1 block text-sm text-[#6d665d]">{Object.values(p.sections).filter((s) => !s.seo).map((s) => s.label).join(", ")}</span>{at && <span className="mt-1.5 block text-[13.5px] text-[#6d665d]">Edited {fmtDateTime(at)}</span>}</span>
                <ChevronRight size={18} className="shrink-0 text-[#a29b90]" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
