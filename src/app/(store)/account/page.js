import Link from "next/link";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/auth";
import { collection } from "@/lib/db";
import { logout } from "@/lib/actions/account";
import { fmtDate, inr, statusLabel } from "@/lib/format";
import { privateMeta } from "@/lib/seo";
import { PasswordForm, ProfileForm } from "@/components/store/account-forms";

export const generateMetadata = () => privateMeta("Your Account");

export default async function Account() {
  const customer = await getCustomer();
  if (!customer) redirect("/account/login");
  const orders = await (await collection("orders")).find({ customerId: customer._id }).sort({ createdAt: -1 }).limit(50).toArray();
  return (
    <div className="wrap max-w-[1140px] pt-12 pb-[calc(4.5vw+4rem)]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[clamp(2.3rem,4vw,3.8rem)]">Hello, {customer.name.split(" ")[0]}</h1>
          <p className="mt-1 text-muted">{customer.email}</p>
        </div>
        <form action={logout}><button className="btn-outline">Sign out</button></form>
      </div>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1.7fr_1fr]">
        <section>
          <h2 className="mb-3 text-xl font-semibold">Orders</h2>
          {orders.length ? (
            <ul className="divide-y divide-line border-y border-line">
              {orders.map((o) => (
                <li key={o._id}>
                  <Link href={`/order/${o.number}`} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4 transition-colors hover:bg-blush sm:px-3">
                    <span><b className="font-semibold">{o.number}</b><span className="block text-[15px] text-muted">{fmtDate(o.createdAt)}, {o.lines.map((l) => l.name).join(", ")}</span></span>
                    <span className="text-right"><span className="block font-medium tabular-nums">{inr(o.total)}</span><span className="text-[15px] text-copper">{statusLabel(o.status)}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl bg-blush p-8"><p className="mb-4">You have not placed an order yet.</p><Link href="/shop" className="btn-forest">Explore fragrances</Link></div>
          )}
        </section>
        <div className="space-y-10">
          <section><h2 className="text-xl font-semibold">Your details</h2><ProfileForm customer={{ name: customer.name, phone: customer.phone }} /></section>
          <section><h2 className="text-xl font-semibold">Password</h2><PasswordForm /></section>
        </div>
      </div>
    </div>
  );
}
