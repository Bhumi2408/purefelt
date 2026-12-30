import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { deleteCoupon } from "@/lib/actions/admin";
import { fmtDate, inr } from "@/lib/format";
import { CouponForm } from "@/components/admin/forms";
import { ActionButton } from "@/components/admin/use-save";
import { Badge, Table, Td, Title, plain } from "@/components/admin/ui";

export const metadata = { title: "Discounts" };

export default async function Coupons({ searchParams }) {
  await requireAdmin();
  const { edit } = await searchParams;
  const list = await (await collection("coupons")).find().sort({ createdAt: -1 }).toArray();
  const now = new Date();
  const c = list.find((x) => x._id === edit);
  const editing = c && { _id: c._id, code: c.code, type: c.type, value: c.value, minOrder: c.minOrder || "", maxDiscount: c.maxDiscount || "", usageLimit: c.usageLimit || "", active: c.active, expiresAt: c.expiresAt ? c.expiresAt.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) : "" };
  return (
    <>
      <Title text="Codes customers can enter in the bag or at checkout.">Discounts</Title>
      <div className="mb-6"><CouponForm key={edit || "new"} coupon={editing} /></div>
      <Table head={["Code", "Discount", "Conditions", "Used", "Status", ""]} count={list.length} empty="No discount codes yet.">
        {list.map((x) => {
          const expired = x.expiresAt && x.expiresAt < now;
          const conditions = [x.minOrder && `Orders over ${inr(x.minOrder)}`, x.maxDiscount && `up to ${inr(x.maxDiscount)} off`, x.expiresAt && `until ${fmtDate(x.expiresAt)}`].filter(Boolean).join(", ");
          return (
            <tr key={x._id}>
              <Td className="font-semibold">{x.code}</Td><Td>{x.type === "percent" ? `${x.value}%` : inr(x.value)}</Td><Td>{conditions || "None"}</Td><Td>{x.used}{x.usageLimit ? ` of ${x.usageLimit}` : ""}</Td>
              <Td><Badge tone={expired ? "red" : x.active ? "green" : "grey"}>{expired ? "Expired" : x.active ? "Active" : "Off"}</Badge></Td>
              <Td><div className="flex justify-end gap-2"><Link href={`/admin/coupons?edit=${x._id}`} className={plain}>Edit</Link><ActionButton tone="danger" confirm={`Delete ${x.code}?`} action={deleteCoupon.bind(null, x._id)}>Delete</ActionButton></div></Td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
