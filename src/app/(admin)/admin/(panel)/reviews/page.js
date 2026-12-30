import { requireAdmin } from "@/lib/auth";
import { collection } from "@/lib/db";
import { setReview } from "@/lib/actions/admin";
import { fmtDate } from "@/lib/format";
import { ActionButton } from "@/components/admin/use-save";
import { Badge, Title, card } from "@/components/admin/ui";
import { Stars } from "@/components/store/product-card";

export const metadata = { title: "Reviews" };

export default async function Reviews() {
  await requireAdmin();
  const reviews = await (await collection("reviews")).find().sort({ createdAt: -1 }).limit(200).toArray();
  const order = { pending: 0, approved: 1, hidden: 1 };
  reviews.sort((a, b) => order[a.status] - order[b.status]);
  const products = await (await collection("products")).find({ _id: { $in: reviews.map((r) => r.productId) } }, { projection: { name: 1 } }).toArray();
  return (
    <>
      <Title text="New reviews stay hidden until you approve them.">Reviews</Title>
      {!reviews.length && <p className={`${card} px-6 py-14 text-center text-[#6d665d]`}>No reviews yet.</p>}
      <ul className="space-y-3">
        {reviews.map((r) => (
          <li key={r._id} className={`${card} p-5 text-[15px]`}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><Stars value={r.rating} /><b className="font-semibold">{products.find((p) => p._id === r.productId)?.name}</b><Badge tone={{ pending: "amber", approved: "green" }[r.status]}>{{ pending: "Waiting", approved: "Live", hidden: "Hidden" }[r.status]}</Badge>{r.verified && <Badge tone="blue">Verified purchase</Badge>}</div>
            {r.title && <p className="mt-2 font-medium">{r.title}</p>}
            <p className="mt-1 whitespace-pre-line">{r.text}</p>
            <p className="mt-1 text-sm text-[#6d665d]">{r.name}, {fmtDate(r.createdAt)}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {r.status !== "approved" && <ActionButton tone="primary" action={setReview.bind(null, r._id, "approved")}>Approve</ActionButton>}
              {r.status !== "hidden" && <ActionButton action={setReview.bind(null, r._id, "hidden")}>Hide</ActionButton>}
              <ActionButton tone="danger" confirm="Delete this review? This cannot be undone." action={setReview.bind(null, r._id, "delete")}>Delete</ActionButton>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
