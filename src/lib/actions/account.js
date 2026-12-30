"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { collection, newId } from "../db";
import { clientIp, createSession, endAllSessions, endSession, getCustomer, rateLimit, sha256 } from "../auth";
import { hashPassword, verifyPassword } from "../password";
import { getSettings } from "../content";
import { sendReset } from "../mail";
import { email, phone, str } from "../validate";

const BUSY = { error: "Too many attempts. Please wait a few minutes and try again." };
const pass = (v) => (typeof v === "string" ? v.slice(0, 200) : "");
const safeNext = (v) => (typeof v === "string" && /^\/(?![/\\])/.test(v) ? v : "/account");

export async function register(_prev, form) {
  const values = { name: str(form.get("name"), 80), email: email(form.get("email")) };
  const password = pass(form.get("password"));
  if (values.name.length < 2) return { error: "Enter your name.", values };
  if (!values.email) return { error: "Enter a valid email address.", values };
  if (password.length < 8) return { error: "Use at least 8 characters for your password.", values };
  if (!(await rateLimit(`reg:${await clientIp()}`, 10, 3600))) return { ...BUSY, values };
  const _id = newId();
  try {
    await (await collection("customers")).insertOne({ _id, ...values, phone: "", wishlist: [], password: await hashPassword(password), createdAt: new Date() });
  } catch (error) {
    if (error.code === 11000) return { error: "An account with this email already exists. Please sign in.", values };
    throw error;
  }
  await createSession("customer", _id);
  redirect(safeNext(form.get("next")));
}

export async function login(_prev, form) {
  const mail = email(form.get("email"));
  if (!(await rateLimit(`login:${mail}:${await clientIp()}`, 8, 900))) return { ...BUSY, values: { email: mail } };
  const user = await (await collection("customers")).findOne({ email: mail });
  if (!(await verifyPassword(pass(form.get("password")), user?.password))) {
    return { error: "That email and password do not match.", values: { email: mail } };
  }
  await createSession("customer", user._id);
  redirect(safeNext(form.get("next")));
}

export async function logout() {
  await endSession("customer");
  redirect("/");
}

export async function updateProfile(_prev, form) {
  const customer = await getCustomer();
  if (!customer) redirect("/account/login");
  const name = str(form.get("name"), 80);
  const number = str(form.get("phone")) ? phone(form.get("phone")) : "";
  if (name.length < 2) return { error: "Enter your name." };
  if (str(form.get("phone")) && !number) return { error: "Enter a 10-digit mobile number." };
  await (await collection("customers")).updateOne({ _id: customer._id }, { $set: { name, phone: number } });
  return { ok: "Your details are saved." };
}

export async function changePassword(_prev, form) {
  const customer = await getCustomer();
  if (!customer) redirect("/account/login");
  if (!(await rateLimit(`pw:${customer._id}`, 8, 900))) return BUSY;
  const users = await collection("customers");
  const { password } = await users.findOne({ _id: customer._id });
  if (!(await verifyPassword(pass(form.get("current")), password))) return { error: "Your current password is not correct." };
  const next = pass(form.get("password"));
  if (next.length < 8) return { error: "Use at least 8 characters for your new password." };
  await users.updateOne({ _id: customer._id }, { $set: { password: await hashPassword(next) } });
  await endAllSessions("customer", customer._id);
  await createSession("customer", customer._id);
  return { ok: "Your password is changed." };
}

export async function requestReset(_prev, form) {
  const mail = email(form.get("email"));
  if (!mail) return { error: "Enter a valid email address." };
  if (!(await rateLimit(`reset:${await clientIp()}`, 5, 3600))) return BUSY;
  const user = await (await collection("customers")).findOne({ email: mail });
  if (user) {
    const token = randomBytes(32).toString("base64url");
    await (await collection("reset_tokens")).insertOne({ _id: sha256(token), customerId: user._id, expiresAt: new Date(Date.now() + 36e5) });
    await sendReset(mail, `${(await getSettings()).siteUrl}/account/reset?token=${token}`);
  }
  // Same answer either way, so this form cannot be used to check who has an account.
  return { ok: "If an account uses this email, a reset link is on its way." };
}

export async function resetPassword(_prev, form) {
  const password = pass(form.get("password"));
  if (password.length < 8) return { error: "Use at least 8 characters for your password." };
  const token = await (await collection("reset_tokens")).findOneAndDelete({ _id: sha256(str(form.get("token"), 100)), expiresAt: { $gt: new Date() } });
  if (!token) return { error: "This link has expired or was already used. Please request a new one." };
  await (await collection("customers")).updateOne({ _id: token.customerId }, { $set: { password: await hashPassword(password) } });
  await endAllSessions("customer", token.customerId);
  await createSession("customer", token.customerId);
  redirect("/account");
}
