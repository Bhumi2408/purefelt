import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/auth";
import { privateMeta } from "@/lib/seo";
import AccountShell from "@/components/store/account-shell";
import { LoginForm } from "@/components/store/account-forms";

export const generateMetadata = () => privateMeta("Sign In");

export default async function Login({ searchParams }) {
  if (await getCustomer()) redirect("/account");
  const { next } = await searchParams;
  return <AccountShell kind="login"><LoginForm next={typeof next === "string" ? next : ""} /></AccountShell>;
}
