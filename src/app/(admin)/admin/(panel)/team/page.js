import { requireAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { removeAdmin } from "@/lib/actions/admin";
import { PasswordForm, TeamForm } from "@/components/admin/forms";
import { ActionButton } from "@/components/admin/use-save";
import { Badge, Table, Td, Title } from "@/components/admin/ui";

export const metadata = { title: "Team & password" };

export default async function Team() {
  const me = await requireAdmin();
  const owner = me.role === "owner";
  const team = owner ? await (await collection("admins")).find({}, { projection: { password: 0 } }).sort({ createdAt: 1 }).toArray() : [];
  return (
    <>
      <Title>Team & password</Title>
      {owner && (
        <div className="mb-5"><Table head={["Name", "Email", "Access", ""]} count={team.length}>
          {team.map((m) => <tr key={m._id}><Td className="font-medium">{m.name}{m._id === me._id && " (you)"}</Td><Td>{m.email}</Td><Td><Badge tone={m.role === "owner" ? "green" : "grey"}>{m.role === "owner" ? "Owner" : "Staff"}</Badge></Td><Td className="text-right">{m._id !== me._id && <ActionButton tone="danger" confirm={`Remove ${m.name}? They will be signed out straight away.`} action={removeAdmin.bind(null, m._id)}>Remove</ActionButton>}</Td></tr>)}
        </Table></div>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-2">{owner && <TeamForm />}<PasswordForm /></div>
    </>
  );
}
