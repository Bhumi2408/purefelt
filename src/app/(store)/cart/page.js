import { getContent } from "@/lib/content";
import { privateMeta } from "@/lib/seo";
import CartView from "@/components/store/cart-view";

export const generateMetadata = () => privateMeta("Your Bag");

export default async function Cart() {
  const c = await getContent("checkout");
  return <div className="wrap pt-10 pb-[calc(4.5vw+4rem)] lg:pt-14"><CartView c={c.cart} /></div>;
}
