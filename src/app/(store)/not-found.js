import Link from "next/link";
import { getContent } from "@/lib/content";

export default async function NotFound() {
  const { notFound: c } = await getContent("checkout");
  return (
    <div className="wrap grid min-h-[60vh] place-content-center justify-items-center py-20 text-center">
      <h1 className="display text-[clamp(2.4rem,4.6vw,4.4rem)]">{c.heading}</h1>
      <p className="mt-4 mb-8 text-lg text-ink/80">{c.text}</p>
      <Link href="/" className="btn-forest">{c.buttonLabel}</Link>
    </div>
  );
}
