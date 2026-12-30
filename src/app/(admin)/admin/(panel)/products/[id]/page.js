import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/content";
import { SEO_FIELDS, normalizeFields } from "@/lib/content-schema";
import { collection } from "@/lib/db";
import ProductForm from "@/components/admin/product-form";
import { Title } from "@/components/admin/ui";

export const metadata = { title: "Edit product" };

const blank = () => ({
  name: "", slug: "", subtitle: "Eau de Parfum", short: "", description: "", type: "perfume", category: "", family: "", badge: "", sort: 50, status: "draft",
  tags: [], images: [], notes: [], details: [], variants: [{ label: "50 mL", price: "", compareAt: 0, stock: 0, sku: "" }], seo: normalizeFields(SEO_FIELDS),
});

export default async function EditProduct({ params }) {
  await requireAdmin();
  const { id } = await params;
  const [s, product] = await Promise.all([getSettings(), id === "new" ? blank() : (await collection("products")).findOne({ _id: id })]);
  if (!product) notFound();
  return (
    <>
      <Title back={["Products", "/admin/products"]}>{product.name || "New product"}</Title>
      <ProductForm key={id} product={{ ...blank(), ...product }} siteUrl={s.siteUrl} />
    </>
  );
}
