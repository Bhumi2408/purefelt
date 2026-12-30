import ShopView, { isFiltered } from "@/components/store/shop-view";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ searchParams }) {
  return pageMeta("shop", isFiltered(await searchParams) ? { noindex: true } : {});
}

export default async function Shop({ searchParams }) {
  return <ShopView params={await searchParams} />;
}
