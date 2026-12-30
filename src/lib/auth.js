import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import { collection } from "./db";

const COOKIES = { customer: "pf_session", admin: "pf_admin" };
const DAYS = { customer: 30, admin: 7 };

export const sha256 = (v) => createHash("sha256").update(v).digest("hex");

export async function createSession(kind, userId) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + DAYS[kind] * 864e5);
  await (await collection("sessions")).insertOne({ _id: sha256(token), kind, userId, expiresAt });
  (await cookies()).set(COOKIES[kind], token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession(kind) {
  const jar = await cookies();
  const token = jar.get(COOKIES[kind])?.value;
  if (token) await (await collection("sessions")).deleteOne({ _id: sha256(token) });
  jar.delete(COOKIES[kind]);
}

/** Signs a user out everywhere, for example after a password change. */
export async function endAllSessions(kind, userId) {
  await (await collection("sessions")).deleteMany({ kind, userId });
}

async function readUser(kind) {
  const token = (await cookies()).get(COOKIES[kind])?.value;
  if (!token) return null;
  const session = await (await collection("sessions")).findOne({ _id: sha256(token), kind, expiresAt: { $gt: new Date() } });
  if (!session) return null;
  const users = await collection(kind === "admin" ? "admins" : "customers");
  return users.findOne({ _id: session.userId }, { projection: { password: 0 } });
}

export const getCustomer = cache(() => readUser("customer"));
export const getAdmin = cache(() => readUser("admin"));

/** Every admin page and admin action calls this itself; the layout alone is not a guard. */
export async function requireAdmin(role) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (role === "owner" && admin.role !== "owner") redirect("/admin?denied=1");
  return admin;
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "local";
}

/** Returns false once `limit` calls have been made with this key inside the window. */
export async function rateLimit(key, limit, windowSeconds) {
  const now = new Date();
  const fresh = new Date(now.getTime() + windowSeconds * 1000);
  const live = { $gt: ["$expiresAt", now] };
  const doc = await (await collection("rate_limits")).findOneAndUpdate(
    { _id: key },
    [{ $set: { count: { $cond: [live, { $add: ["$count", 1] }, 1] }, expiresAt: { $cond: [live, "$expiresAt", fresh] } } }],
    { upsert: true, returnDocument: "after" }
  );
  return doc.count <= limit;
}
