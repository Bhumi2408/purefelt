import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const keyId = () => process.env.RAZORPAY_KEY_ID || "";
const keySecret = () => process.env.RAZORPAY_KEY_SECRET || "";

export const onlineReady = () => Boolean(keyId() && keySecret());
export const publicKey = keyId;

export async function createRazorpayOrder(order) {
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Basic " + Buffer.from(`${keyId()}:${keySecret()}`).toString("base64"),
    },
    body: JSON.stringify({ amount: Math.round(order.total * 100), currency: "INR", receipt: order.number }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Razorpay order failed with status ${res.status}`);
  return res.json();
}

function matches(payload, secret, signature) {
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const given = Buffer.from(String(signature || ""));
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export const verifyPayment = (orderId, paymentId, signature) =>
  onlineReady() && matches(`${orderId}|${paymentId}`, keySecret(), signature);

export const verifyWebhook = (rawBody, signature) =>
  Boolean(process.env.RAZORPAY_WEBHOOK_SECRET) && matches(rawBody, process.env.RAZORPAY_WEBHOOK_SECRET, signature);
