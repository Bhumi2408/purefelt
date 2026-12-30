"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { ExternalLink } from "lucide-react";
import { addAdmin, adminLogin, changeAdminPassword, deletePage, saveCoupon, savePage, saveRedirect, saveSettings, setPaymentStatus, updateOrder } from "@/lib/actions/admin";
import { SEO_FIELDS } from "@/lib/content-schema";
import { ORDER_STATUSES, slugify } from "@/lib/format";
import { ImageInput, Row, SeoFields, Toggle } from "./fields";
import RichText from "./rich-text";
import { Panel } from "./product-form";
import { ActionButton, Message, SaveBar, useSave } from "./use-save";
import { card, input, plain, primary } from "./ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(adminLogin, null);
  return (
    <form action={action} className="space-y-4">
      <Row label="Email" id="email"><input id="email" name="email" type="email" required autoComplete="username" defaultValue={state?.email} className={`${input} py-2.5`} /></Row>
      <Row label="Password" id="password"><input id="password" name="password" type="password" required autoComplete="current-password" className={`${input} py-2.5`} /></Row>
      {state?.error && <p role="alert" className="text-[15px] text-red-800">{state.error}</p>}
      <button disabled={pending} className={`${primary} min-h-11 w-full`}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

/** Form state plus one text input helper, shared by the simple screens below. */
function useForm(initial) {
  const [v, setV] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const save = useSave();
  const set = (patch) => { save.setMessage(null); setV((x) => ({ ...x, ...patch })); };
  const field = (key, label, { rows, hint, ...o } = {}) => (
    <Row label={label} hint={hint} id={key}>
      {rows ? <textarea id={key} rows={rows} value={v[key]} onChange={(e) => set({ [key]: e.target.value })} className={input} {...o} /> : <input id={key} value={v[key]} onChange={(e) => set({ [key]: e.target.value })} className={input} {...o} />}
    </Row>
  );
  return { v, setV, set, saved, setSaved, field, dirty: v !== saved, ...save };
}

export function OrderForm({ order }) {
  const router = useRouter();
  const t = order.tracking || {};
  const f = useForm({ status: order.status, courier: t.courier || "", trackingNumber: t.number || "", trackingUrl: t.url || "", adminNote: order.adminNote || "", notify: true, restock: true });
  const closed = ["cancelled", "returned"].includes(order.status);
  const options = ORDER_STATUSES.filter((s) => s.value === order.status || (order.status === "pending_payment" ? s.value === "cancelled" : s.value !== "pending_payment"));
  const changed = f.v.status !== order.status;
  const restocks = changed && ["cancelled", "returned"].includes(f.v.status);
  return (
    <section className={`${card} space-y-4 p-5`}>
      <h2 className="text-base font-semibold">Update order</h2>
      <Row label="Status" id="status"><select id="status" value={f.v.status} disabled={closed} onChange={(e) => f.set({ status: e.target.value })} className={`${input} cursor-pointer disabled:bg-[#f4f1ec]`}>{options.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></Row>
      {restocks && <Toggle label="Put items back in stock" checked={f.v.restock} onChange={(restock) => f.set({ restock })} />}
      {changed && <Toggle label="Email the customer" checked={f.v.notify} onChange={(notify) => f.set({ notify })} />}
      {f.field("courier", "Courier", { placeholder: "Delhivery, Blue Dart…" })}
      {f.field("trackingNumber", "Tracking number")}
      {f.field("trackingUrl", "Tracking link", { placeholder: "https://…" })}
      {f.field("adminNote", "Private note", { rows: 3, hint: "Only your team sees this." })}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={f.pending || !f.dirty} className={primary} onClick={() => (!restocks || window.confirm(`Mark this order as ${f.v.status}? It cannot be reopened.`)) && f.run(() => updateOrder(order._id, f.v), () => { f.setSaved(f.v); router.refresh(); })}>{f.pending ? "Saving…" : "Save"}</button>
        <Message message={f.message} />
      </div>
    </section>
  );
}

export function PaymentButtons({ order }) {
  const next = { pending: [["paid", "Mark as paid"]], paid: [["refunded", "Mark as refunded"], ["pending", "Mark as unpaid"]], refunded: [["paid", "Mark as paid"]] }[order.paymentStatus];
  return (
    <div className="flex flex-wrap gap-2">
      {next.map(([value, label]) => <ActionButton key={value} action={() => setPaymentStatus(order._id, value)} confirm={value === "refunded" ? "This only records the refund. Send the money from your Razorpay dashboard or bank first. Continue?" : undefined}>{label}</ActionButton>)}
    </div>
  );
}

const BLANK = { code: "", type: "percent", value: "", minOrder: "", maxDiscount: "", usageLimit: "", expiresAt: "", active: true };
export function CouponForm({ coupon }) {
  const router = useRouter();
  const f = useForm(coupon || BLANK);
  const n = { type: "number", min: 0 };
  return (
    <section className={`${card} p-5`}>
      <h2 className="mb-4 text-base font-semibold">{coupon ? `Edit ${coupon.code}` : "New discount code"}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {f.field("code", "Code", { placeholder: "WELCOME10", style: { textTransform: "uppercase" } })}
        <Row label="Type" id="type"><select id="type" value={f.v.type} onChange={(e) => f.set({ type: e.target.value })} className={`${input} cursor-pointer`}><option value="percent">Percent off</option><option value="flat">Amount off (₹)</option></select></Row>
        {f.field("value", f.v.type === "percent" ? "Percent" : "Amount (₹)", n)}
        {f.field("minOrder", "Minimum order (₹)", { ...n, placeholder: "None" })}
        {f.v.type === "percent" && f.field("maxDiscount", "Largest discount (₹)", { ...n, placeholder: "No limit" })}
        {f.field("usageLimit", "Total uses", { ...n, placeholder: "No limit" })}
        {f.field("expiresAt", "Last day", { type: "date" })}
        <div className="self-end pb-2"><Toggle label="Active" checked={f.v.active} onChange={(active) => f.set({ active })} /></div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" disabled={f.pending || !f.dirty} className={primary} onClick={() => f.run(() => saveCoupon(f.v), () => { if (coupon) router.push("/admin/coupons"); else { f.setV(BLANK); f.setSaved(BLANK); } router.refresh(); })}>{f.pending ? "Saving…" : "Save code"}</button>
        <Message message={f.message} />
      </div>
    </section>
  );
}

export function PageForm({ page, siteUrl }) {
  const router = useRouter();
  const f = useForm(page);
  const path = `/${f.v.slug || slugify(f.v.title) || "…"}`;
  return (
    <>
      <div className="max-w-[900px] space-y-5">
        <Panel title="Page">
          {f.field("title", "Title")}
          <RichText label="Content" value={f.v.html} onChange={(html) => f.set({ html })} />
          <Toggle label="Published" checked={f.v.status === "published"} onChange={(on) => f.set({ status: on ? "published" : "draft" })} />
        </Panel>
        <Panel title="SEO">
          {f.field("slug", "Page address", { placeholder: slugify(f.v.title), hint: "If you change this later, the old address forwards to the new one automatically." })}
          <SeoFields fields={SEO_FIELDS} value={f.v.seo} onChange={(seo) => f.set({ seo })} url={siteUrl + path} fallbackTitle={f.v.title} />
        </Panel>
      </div>
      <SaveBar dirty={f.dirty} pending={f.pending} message={f.message} onSave={() => f.run(() => savePage(f.v), (r) => { const next = { ...f.v, _id: r.id, slug: slugify(f.v.slug || f.v.title) }; f.setV(next); f.setSaved(next); if (!page._id) router.replace(`/admin/pages/${r.id}`); })}>
        {f.v._id && <a href={path} target="_blank" rel="noreferrer" className={plain}><ExternalLink size={15} aria-hidden /> View</a>}
        {f.v._id && <ActionButton tone="danger" action={() => deletePage(f.v._id)} confirm={`Delete “${f.v.title}”? This cannot be undone.`}>Delete</ActionButton>}
      </SaveBar>
    </>
  );
}

export function RedirectForm() {
  const router = useRouter();
  const blank = { from: "", to: "" };
  const f = useForm(blank);
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-48 flex-1">{f.field("from", "Old address", { placeholder: "/old-page" })}</div>
      <div className="min-w-48 flex-1">{f.field("to", "Send visitors to", { placeholder: "/shop" })}</div>
      <button type="button" disabled={f.pending || !f.dirty} className={primary} onClick={() => f.run(() => saveRedirect(f.v), () => { f.setV(blank); f.setSaved(blank); router.refresh(); })}>Add redirect</button>
      <Message message={f.message} />
    </div>
  );
}

export function SeoSettings({ settings }) {
  const f = useForm(settings);
  return (
    <>
      <div className="space-y-5">
        <Panel title="Search engines">
          <Toggle label="Let Google and other search engines list this site" checked={f.v.allowIndexing} onChange={(allowIndexing) => f.set({ allowIndexing })} />
          {f.field("siteUrl", "Website address", { placeholder: "https://www.yourdomain.com", hint: "Your real domain. Used in the sitemap, canonical links, share links and emails." })}
          {f.field("titleSuffix", "Text added after page titles", { hint: "Skipped when a title already has the brand name in it." })}
          {f.field("defaultDescription", "Fallback meta description", { rows: 2, hint: "Used only by pages that have no description of their own." })}
          <ImageInput label="Fallback share image" value={f.v.ogImage} onChange={(ogImage) => f.set({ ogImage })} />
        </Panel>
        <Panel title="Verification and tracking" text="Paste the ID or the full tag. Leave empty to switch off.">
          {f.field("googleVerification", "Google Search Console code")}
          {f.field("bingVerification", "Bing Webmaster code")}
          {f.field("gaId", "Google Analytics 4 ID", { placeholder: "G-XXXXXXXXXX" })}
          {f.field("gtmId", "Google Tag Manager ID", { placeholder: "GTM-XXXXXXX", hint: "Use either Tag Manager or the Analytics ID above. Using both counts visits twice if Tag Manager also loads Analytics." })}
          {f.field("metaPixelId", "Meta Pixel ID", { placeholder: "123456789012345" })}
          {f.field("robotsExtra", "Extra robots.txt rules", { rows: 3 })}
        </Panel>
      </div>
      <SaveBar dirty={f.dirty} pending={f.pending} message={f.message} onSave={() => f.run(() => saveSettings(f.v), () => f.setSaved(f.v))} />
    </>
  );
}

export function StoreSettings({ settings, online }) {
  const f = useForm(settings);
  const n = { type: "number", min: 0 };
  return (
    <>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel title="Business details" text="Shown on the contact page, footer and invoices. Anything left empty stays hidden.">
          {f.field("storeName", "Store name")}
          {f.field("legalName", "Registered company name")}
          {f.field("email", "Contact email", { type: "email", hint: "New orders and messages are also sent here once email is set up." })}
          {f.field("phone", "Phone", { type: "tel" })}
          {f.field("whatsapp", "WhatsApp number", { type: "tel", placeholder: "919876543210", hint: "With country code." })}
          {f.field("address", "Address", { rows: 3 })}
          {f.field("gstin", "GSTIN")}
        </Panel>
        <div className="space-y-5">
          <Panel title="Payment">
            <Toggle label="Cash on delivery" checked={f.v.codEnabled} onChange={(codEnabled) => f.set({ codEnabled })} />
            <div className="grid gap-4 sm:grid-cols-2">{f.field("codFee", "COD fee (₹)", n)}{f.field("codMaxOrder", "Largest COD order (₹)", { ...n, hint: "0 means no limit." })}</div>
            <Toggle label="Online payment (Razorpay)" checked={f.v.onlineEnabled} onChange={(onlineEnabled) => f.set({ onlineEnabled })} />
            {!online && <p className="rounded-lg bg-[#fbedcf] px-4 py-3 text-[14.5px] text-[#6b4500]">Online payment is hidden at checkout until the Razorpay keys are added to the server settings file (.env.local).</p>}
          </Panel>
          <Panel title="Delivery and stock">
            <div className="grid gap-4 sm:grid-cols-2">{f.field("shippingFee", "Delivery charge (₹)", { ...n, hint: "0 means free for everyone." })}{f.field("freeShippingAbove", "Free delivery above (₹)", { ...n, hint: "0 means never." })}</div>
            {f.field("lowStockAt", "Low stock warning at", n)}
          </Panel>
          <Panel title="Social links">
            {[["instagram", "Instagram"], ["facebook", "Facebook"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"]].map(([k, label]) => <div key={k}>{f.field(k, label, { placeholder: "https://…" })}</div>)}
          </Panel>
        </div>
      </div>
      <SaveBar dirty={f.dirty} pending={f.pending} message={f.message} onSave={() => f.run(() => saveSettings(f.v), () => f.setSaved(f.v))} />
    </>
  );
}

export function PasswordForm() {
  const blank = { current: "", next: "" };
  const f = useForm(blank);
  return (
    <Panel title="Change your password">
      {f.field("current", "Current password", { type: "password", autoComplete: "current-password" })}
      {f.field("next", "New password", { type: "password", autoComplete: "new-password", hint: "At least 10 characters." })}
      <div className="flex flex-wrap items-center gap-3"><button type="button" disabled={f.pending || !f.dirty} className={primary} onClick={() => f.run(() => changeAdminPassword(f.v), () => { f.setV(blank); f.setSaved(blank); })}>Change password</button><Message message={f.message} /></div>
    </Panel>
  );
}

export function TeamForm() {
  const router = useRouter();
  const blank = { name: "", email: "", password: "", role: "staff" };
  const f = useForm(blank);
  return (
    <Panel title="Add a team member">
      {f.field("name", "Name")}
      {f.field("email", "Email", { type: "email" })}
      {f.field("password", "Temporary password", { hint: "At least 10 characters. Ask them to change it after signing in." })}
      <Row label="Access" id="role"><select id="role" value={f.v.role} onChange={(e) => f.set({ role: e.target.value })} className={`${input} cursor-pointer`}><option value="staff">Staff: everything except settings, SEO settings and team</option><option value="owner">Owner: full access</option></select></Row>
      <div className="flex flex-wrap items-center gap-3"><button type="button" disabled={f.pending || !f.dirty} className={primary} onClick={() => f.run(() => addAdmin(f.v), () => { f.setV(blank); f.setSaved(blank); router.refresh(); })}>Add member</button><Message message={f.message} /></div>
    </Panel>
  );
}
