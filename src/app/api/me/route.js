import { getCustomer } from "@/lib/auth";

export async function GET() {
  const c = await getCustomer();
  return Response.json(
    c ? { user: { name: c.name, email: c.email }, wishlist: c.wishlist || [] } : { user: null, wishlist: [] },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
