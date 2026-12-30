import { privateMeta } from "@/lib/seo";
import AccountShell from "@/components/store/account-shell";
import { ResetForm } from "@/components/store/account-forms";

export const generateMetadata = () => privateMeta("New Password").then((m) => ({ ...m, referrer: "no-referrer" }));

export default async function Reset({ searchParams }) {
  const { token } = await searchParams;
  return <AccountShell heading="Choose a new password" text="You will be signed in straight after."><ResetForm token={typeof token === "string" ? token : ""} /></AccountShell>;
}
