import { notFound } from "next/navigation";
import ShopView, { isFiltered } from "@/components/store/shop-view";
import { CATEGORIES } from "@/lib/content-schema";
import { pageMeta } from "@/lib/seo";

const known = (c) => CATEGORIES.some((x) => x.value === c);

export async function generateMetadata({ params, searchParams }) {
  const { category } = await params;
  if (!known(category)) return {};
  return pageMeta(category, isFiltered(await searchParams) ? { noindex: true } : {});
}

export default async function Category({ params, searchParams }) {
  const { category } = await params;
  if (!known(category)) notFound();
  return <ShopView category={category} params={await searchParams} />;
}
