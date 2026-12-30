import { getContent } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import TrackForm from "@/components/store/track-form";

export const generateMetadata = () =>
  buildMeta({ path: "/track-order", title: "Track Your Order", description: "Track your PUREFELT order with your order number and email address." });

export default async function Track() {
  const { track } = await getContent("checkout");
  return (
    <div className="wrap max-w-[620px] pt-14 pb-[calc(4.5vw+5rem)] lg:pt-20">
      <h1 className="display text-[clamp(2.4rem,4vw,3.8rem)]">{track.heading}</h1>
      <p className="mt-3 text-lg text-ink/85">{track.text}</p>
      <TrackForm />
    </div>
  );
}
