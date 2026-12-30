import { requireAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { setMessage } from "@/lib/actions/admin";
import { fmtDateTime } from "@/lib/format";
import { ActionButton } from "@/components/admin/use-save";
import { Badge, Title, card, plain } from "@/components/admin/ui";

export const metadata = { title: "Messages" };

export default async function Messages() {
  await requireAdmin();
  const list = await (await collection("messages")).find().sort({ createdAt: -1 }).limit(200).toArray();
  return (
    <>
      <Title text="Sent from the contact page.">Messages</Title>
      {!list.length && <p className={`${card} px-6 py-14 text-center text-[#6d665d]`}>No messages yet.</p>}
      <ul className="space-y-3">
        {list.map((m) => (
          <li key={m._id} className={`${card} p-5 text-[15px]`}>
            <div className="flex flex-wrap items-center gap-3"><b className="font-semibold">{m.subject || "Message"}</b>{!m.read && <Badge tone="blue">New</Badge>}<span className="ml-auto text-sm text-[#6d665d]">{fmtDateTime(m.createdAt)}</span></div>
            <p className="mt-0.5 text-[#6d665d]">{m.name}, {m.email}{m.phone && `, ${m.phone}`}</p>
            <p className="mt-3 max-w-[80ch] leading-relaxed whitespace-pre-line">{m.message}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + m.subject)}`} className={plain}>Reply by email</a>
              <ActionButton action={setMessage.bind(null, m._id, m.read ? "unread" : "read")}>{m.read ? "Mark as new" : "Mark as read"}</ActionButton>
              <ActionButton tone="danger" confirm="Delete this message? This cannot be undone." action={setMessage.bind(null, m._id, "delete")}>Delete</ActionButton>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
