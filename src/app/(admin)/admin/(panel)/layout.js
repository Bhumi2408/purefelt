import { requireAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { releaseExpiredOrders } from "@/lib/orders";
import Sidebar from "@/components/admin/sidebar";

export const metadata = { title: { template: "%s | PUREFELT Admin", default: "PUREFELT Admin" }, robots: { index: false, follow: false } };

export default async function PanelLayout({ children }) {
  const admin = await requireAdmin();
  await releaseExpiredOrders();
  const count = async (name, filter) => (await collection(name)).countDocuments(filter);
  const [orders, reviews, messages] = await Promise.all([count("orders", { status: "placed" }), count("reviews", { status: "pending" }), count("messages", { read: false })]);
  return (
    <div className="min-h-screen bg-[#f7f5f1] lg:flex">
      <Sidebar counts={{ orders, reviews, messages }} name={admin.name} />
      <main className="min-w-0 flex-1 px-4 pt-6 sm:px-8 lg:pt-8 [&:not(:has(.sticky.bottom-0))]:pb-12">{children}</main>
    </div>
  );
}
