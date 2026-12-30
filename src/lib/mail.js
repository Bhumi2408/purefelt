import "server-only";
import nodemailer from "nodemailer";
import { getSettings } from "./content";
import { inr } from "./format";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const mailReady = () => Boolean(process.env.SMTP_HOST && process.env.MAIL_FROM);

/** Sends an email if SMTP is configured. A mail problem never breaks the order or form that triggered it. */
async function send({ to, subject, heading, body, replyTo }) {
  if (!mailReady() || !to) return false;
  try {
    const port = Number(process.env.SMTP_PORT || 587);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    await transport.sendMail({
      from: process.env.MAIL_FROM,
      to,
      replyTo,
      subject,
      html: `<div style="background:#fbf0ea;padding:32px 16px;font-family:Arial,sans-serif;color:#2a1a14"><div style="max-width:560px;margin:auto;background:#fff;border-radius:12px;padding:32px"><p style="letter-spacing:4px;font-size:12px;color:#9c4a22;margin:0 0 12px">PUREFELT</p><h1 style="font-family:Georgia,serif;font-style:italic;font-weight:400;color:#4a1a0e;font-size:28px;margin:0 0 16px">${esc(heading)}</h1>${body}</div></div>`,
    });
    return true;
  } catch (error) {
    console.error("Email could not be sent:", error.message);
    return false;
  }
}

const button = (href, label) =>
  `<p style="margin:24px 0"><a href="${esc(href)}" style="background:#16301f;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none">${esc(label)}</a></p>`;

const linesTable = (o) =>
  `<table style="width:100%;border-collapse:collapse;margin:16px 0">${o.lines
    .map((l) => `<tr><td style="padding:8px 0;border-bottom:1px solid #f0ddd0">${esc(l.name)} (${esc(l.variant)}) × ${l.qty}</td><td style="text-align:right;border-bottom:1px solid #f0ddd0">${inr(l.total)}</td></tr>`)
    .join("")}<tr><td style="padding:12px 0"><b>Total</b></td><td style="text-align:right"><b>${inr(o.total)}</b></td></tr></table>`;

export async function sendOrderPlaced(order) {
  const s = await getSettings();
  const url = `${s.siteUrl}/order/${order.number}?key=${order.key}`;
  await send({
    to: order.email,
    subject: `Order ${order.number} confirmed`,
    heading: "Thank you for your order",
    body: `<p>Hi ${esc(order.address.name)}, we have received your order <b>${esc(order.number)}</b>.</p>${linesTable(order)}${button(url, "View your order")}`,
  });
  await send({
    to: s.email,
    subject: `New order ${order.number}: ${inr(order.total)}`,
    heading: "New order",
    body: `<p>${esc(order.address.name)}, ${esc(order.address.city)}. ${order.payment === "cod" ? "Cash on delivery" : "Paid online"}.</p>${linesTable(order)}${button(`${s.siteUrl}/admin/orders/${order._id}`, "Open in admin")}`,
  });
}

export async function sendOrderUpdate(order, label) {
  const s = await getSettings();
  const t = order.tracking || {};
  const tracking = t.number ? `<p>${esc(t.courier || "Courier")}: <b>${esc(t.number)}</b></p>${t.url ? button(t.url, "Track parcel") : ""}` : "";
  return send({
    to: order.email,
    subject: `Order ${order.number}: ${label}`,
    heading: `Your order is ${label.toLowerCase()}`,
    body: `<p>Hi ${esc(order.address.name)}, here is an update on order <b>${esc(order.number)}</b>.</p>${tracking}${button(`${s.siteUrl}/order/${order.number}?key=${order.key}`, "View your order")}`,
  });
}

export const sendReset = (to, url) =>
  send({ to, subject: "Reset your password", heading: "Reset your password", body: `<p>Use this link within one hour to choose a new password. If you did not ask for this, you can ignore this email.</p>${button(url, "Choose a new password")}` });

export async function sendContact(message) {
  const s = await getSettings();
  return send({
    to: s.email,
    replyTo: message.email,
    subject: `Website message: ${message.subject}`,
    heading: message.subject || "New message",
    body: `<p><b>${esc(message.name)}</b> (${esc(message.email)}${message.phone ? ", " + esc(message.phone) : ""})</p><p style="white-space:pre-line">${esc(message.message)}</p>`,
  });
}
