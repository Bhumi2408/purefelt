import "server-only";
import { MongoClient } from "mongodb";
import { randomBytes } from "node:crypto";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const dbName = process.env.MONGODB_DB || "purefelt";

async function connect() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 6000 });
  await client.connect();
  const db = client.db(dbName);
  const index = (name, keys, options) => db.collection(name).createIndex(keys, options);
  await Promise.all([
    index("products", { slug: 1 }, { unique: true }),
    index("orders", { number: 1 }, { unique: true }),
    index("orders", { createdAt: -1 }),
    index("orders", { customerId: 1, createdAt: -1 }),
    index("orders", { "razorpay.orderId": 1 }, { sparse: true }),
    index("customers", { email: 1 }, { unique: true }),
    index("admins", { email: 1 }, { unique: true }),
    index("sessions", { expiresAt: 1 }, { expireAfterSeconds: 0 }),
    index("rate_limits", { expiresAt: 1 }, { expireAfterSeconds: 0 }),
    index("reset_tokens", { expiresAt: 1 }, { expireAfterSeconds: 0 }),
    index("subscribers", { email: 1 }, { unique: true }),
    index("coupons", { code: 1 }, { unique: true }),
    index("pages", { slug: 1 }, { unique: true }),
    index("redirects", { from: 1 }, { unique: true }),
    index("reviews", { productId: 1, status: 1, createdAt: -1 }),
  ]);
  return { client, db };
}

/** Returns the shared database handle. A failed connection is retried on the next call. */
export async function getDb() {
  if (!globalThis.__purefeltMongo) {
    globalThis.__purefeltMongo = connect().catch((error) => {
      globalThis.__purefeltMongo = undefined;
      throw error;
    });
  }
  return (await globalThis.__purefeltMongo).db;
}

export async function collection(name) {
  return (await getDb()).collection(name);
}

export const newId = () => randomBytes(9).toString("hex");
