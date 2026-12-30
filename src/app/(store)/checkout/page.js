import { getContent, getSettings } from "@/lib/content";
import { getCustomer } from "@/lib/auth";
import { privateMeta } from "@/lib/seo";
import CheckoutView from "@/components/store/checkout-view";

export const generateMetadata = () => privateMeta("Checkout");

export default async function Checkout() {
  const [c, s, customer] = await Promise.all([getContent("checkout"), getSettings(), getCustomer()]);
  const saved = { name: customer?.name, email: customer?.email, phone: customer?.phone, ...(customer?.address || {}) };
  return (
    <div className="wrap pt-10 pb-[calc(4.5vw+4rem)] lg:pt-14">
      <CheckoutView c={c.checkout} cart={c.cart} saved={saved} storeName={s.storeName} />
    </div>
  );
}
