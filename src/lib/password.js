import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb);

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await scrypt(password, salt, 64)).toString("hex")}`;
}

// Used when no account exists, so sign-in takes the same time either way.
const DUMMY = `${"0".repeat(32)}:${"0".repeat(128)}`;

export async function verifyPassword(password, stored) {
  const [salt, hash] = (stored || DUMMY).split(":");
  const key = await scrypt(String(password), salt, 64);
  return timingSafeEqual(key, Buffer.from(hash, "hex")) && Boolean(stored);
}
