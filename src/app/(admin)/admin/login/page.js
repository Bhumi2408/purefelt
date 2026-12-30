import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import Img from "@/components/img";
import { LoginForm } from "@/components/admin/forms";

export const metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function AdminLogin() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f5f1] p-5">
      <div className="w-full max-w-[400px] rounded-2xl border border-[#e4e0da] bg-white p-8">
        <Img image={{ src: "/images/purefelt-logo.webp", alt: "PUREFELT" }} width={1079} height={936} fill={undefined} eager sizes="110px" className="mx-auto mb-5 h-20 w-auto" />
        <h1 className="mb-6 text-center text-xl font-semibold">Admin sign in</h1>
        <LoginForm />
      </div>
    </main>
  );
}
