import { Download } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { removeSubscriber } from "@/lib/actions/admin";
import { fmtDate } from "@/lib/format";
import { int } from "@/lib/validate";
import { ActionButton } from "@/components/admin/use-save";
import { Pager, Table, Td, Title, plain } from "@/components/admin/ui";

export const metadata = { title: "Newsletter" };
const SIZE = 50;

export default async function Subscribers({ searchParams }) {
  await requireAdmin();
  const page = int((await searchParams).page, 1, 10000);
  const col = await collection("subscribers");
  const [list, total] = await Promise.all([col.find().sort({ createdAt: -1 }).skip((page - 1) * SIZE).limit(SIZE).toArray(), col.countDocuments()]);
  return (
    <>
      <Title text={`${total} ${total === 1 ? "person has" : "people have"} signed up from the footer. Export the list to use it in your email tool.`} action={<a download href="/api/admin/export/subscribers" className={plain}><Download size={16} aria-hidden /> Export CSV</a>}>Newsletter</Title>
      <Table head={["Email", "Joined", ""]} count={list.length} empty="No sign-ups yet.">
        {list.map((s) => <tr key={s._id}><Td className="font-medium">{s.email}</Td><Td>{fmtDate(s.createdAt)}</Td><Td className="text-right"><ActionButton tone="danger" confirm={`Remove ${s.email}?`} action={removeSubscriber.bind(null, s._id)}>Remove</ActionButton></Td></tr>)}
      </Table>
      <Pager page={page} total={total} size={SIZE} href={(p) => `/admin/subscribers?page=${p}`} />
    </>
  );
}
