import { getContent } from "@/lib/content";
import { privateMeta } from "@/lib/seo";
import WishlistView from "@/components/store/wishlist-view";

export const generateMetadata = () => privateMeta("Your Wishlist");

export default async function Wishlist() {
  const [c, shop] = await Promise.all([getContent("checkout"), getContent("shop")]);
  return <div className="wrap pt-12 pb-[calc(4.5vw+4rem)]"><WishlistView c={c.wishlist} labels={shop.labels} /></div>;
}
