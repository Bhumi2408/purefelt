import { privateMeta } from "@/lib/seo";
import AccountShell from "@/components/store/account-shell";
import { ForgotForm } from "@/components/store/account-forms";

export const generateMetadata = () => privateMeta("Forgot Password");

export default function Forgot() {
  return <AccountShell heading="Forgot your password?" text="Enter your email and we will send you a reset link."><ForgotForm /></AccountShell>;
}
