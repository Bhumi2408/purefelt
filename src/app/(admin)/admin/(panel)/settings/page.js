import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/content";
import { onlineReady } from "@/lib/razorpay";
import { StoreSettings } from "@/components/admin/forms";
import { Title } from "@/components/admin/ui";

export const metadata = { title: "Settings" };

const KEYS = ["storeName", "legalName", "email", "phone", "whatsapp", "address", "gstin", "instagram", "facebook", "youtube", "linkedin", "shippingFee", "freeShippingAbove", "codEnabled", "codFee", "codMaxOrder", "onlineEnabled", "lowStockAt"];

export default async function Settings() {
  await requireAdmin("owner");
  const s = await getSettings();
  return (
    <>
      <Title>Settings</Title>
      <StoreSettings settings={Object.fromEntries(KEYS.map((k) => [k, s[k]]))} online={onlineReady()} />
    </>
  );
}
