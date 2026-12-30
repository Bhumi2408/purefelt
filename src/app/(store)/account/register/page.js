import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/auth";
import { privateMeta } from "@/lib/seo";
import AccountShell from "@/components/store/account-shell";
import { RegisterForm } from "@/components/store/account-forms";

export const generateMetadata = () => privateMeta("Create Account");

export default async function Register() {
  if (await getCustomer()) redirect("/account");
  return <AccountShell kind="register"><RegisterForm /></AccountShell>;
}
