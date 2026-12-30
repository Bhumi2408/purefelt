"use client";

import Link from "next/link";
import { useActionState } from "react";
import { changePassword, login, register, requestReset, resetPassword, updateProfile } from "@/lib/actions/account";

function Form({ action, button, children, className = "mt-7" }) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <form action={run} className={`space-y-4 ${className}`}>
      {children(state?.values || {})}
      {state?.error && <p role="alert" className="text-red-800">{state.error}</p>}
      {state?.ok && <p role="status" className="rounded-lg bg-sand px-4 py-3">{state.ok}</p>}
      <button disabled={pending} className="btn-forest min-h-12 w-full text-base">{pending ? "Please wait…" : button}</button>
    </form>
  );
}
const Input = ({ label, ...p }) => <label className="block"><span className="label">{label}</span><input className="field" required {...p} /></label>;
const text = "text-[15px] font-medium underline underline-offset-4";

export function LoginForm({ next }) {
  return (
    <>
      <Form action={login} button="Sign In">
        {(v) => (
          <>
            <input type="hidden" name="next" value={next} />
            <Input label="Email address" name="email" type="email" autoComplete="email" defaultValue={v.email} />
            <Input label="Password" name="password" type="password" autoComplete="current-password" />
          </>
        )}
      </Form>
      <p className="mt-5 flex justify-between"><Link href="/account/register" className={text}>Create account</Link><Link href="/account/forgot" className={text}>Forgot password?</Link></p>
    </>
  );
}

export function RegisterForm() {
  return (
    <>
      <Form action={register} button="Create Account">
        {(v) => (
          <>
            <Input label="Your name" name="name" autoComplete="name" maxLength={80} defaultValue={v.name} />
            <Input label="Email address" name="email" type="email" autoComplete="email" defaultValue={v.email} />
            <Input label="Password (at least 8 characters)" name="password" type="password" minLength={8} autoComplete="new-password" />
          </>
        )}
      </Form>
      <p className="mt-5"><Link href="/account/login" className={text}>I already have an account</Link></p>
    </>
  );
}

export const ForgotForm = () => (
  <Form action={requestReset} button="Send Reset Link">{() => <Input label="Email address" name="email" type="email" autoComplete="email" />}</Form>
);

export const ResetForm = ({ token }) => (
  <Form action={resetPassword} button="Save New Password">
    {() => (<><input type="hidden" name="token" value={token} /><Input label="New password (at least 8 characters)" name="password" type="password" minLength={8} autoComplete="new-password" /></>)}
  </Form>
);

export const ProfileForm = ({ customer }) => (
  <Form action={updateProfile} button="Save" className="mt-4">
    {() => (<><Input label="Name" name="name" autoComplete="name" defaultValue={customer.name} maxLength={80} /><Input label="Mobile number" name="phone" type="tel" autoComplete="tel-national" defaultValue={customer.phone} required={false} /></>)}
  </Form>
);

export const PasswordForm = () => (
  <Form action={changePassword} button="Change Password" className="mt-4">
    {() => (<><Input label="Current password" name="current" type="password" autoComplete="current-password" /><Input label="New password (at least 8 characters)" name="password" type="password" minLength={8} autoComplete="new-password" /></>)}
  </Form>
);
