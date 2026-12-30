import { refreshStore } from "@/lib/refresh";
import { after } from "next/server";
import { sendOrderPlaced } from "@/lib/mail";
import { markPaid } from "@/lib/orders";
import { verifyWebhook } from "@/lib/razorpay";

/** Backup for the browser callback: records the payment even if the customer closes the tab. */
export async function POST(request) {
  const raw = await request.text();
  if (!verifyWebhook(raw, request.headers.get("x-razorpay-signature"))) return new Response("Invalid signature", { status: 400 });
  const event = JSON.parse(raw);
  const payment = event.payload?.payment?.entity;
  if (["payment.captured", "order.paid"].includes(event.event) && payment?.order_id) {
    const { order, first } = await markPaid(payment.order_id, payment.id);
    if (first) {
      after(() => sendOrderPlaced(order));
      refreshStore();
    }
  }
  return Response.json({ ok: true });
}
