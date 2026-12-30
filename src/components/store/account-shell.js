import { getContent } from "@/lib/content";
import Img from "@/components/img";

/** Two-column frame for sign in, create account and password pages. */
export default async function AccountShell({ kind, heading, text, children }) {
  const { account: c } = await getContent("checkout");
  return (
    <div className="grid pb-[4.5vw] lg:grid-cols-2">
      <div className="mx-auto w-full max-w-[480px] px-5 py-14 lg:py-24">
        <h1 className="display text-[clamp(2.3rem,3.6vw,3.4rem)]">{heading || c[`${kind}Heading`]}</h1>
        <p className="mt-2 text-lg text-ink/80">{text || c[`${kind}Text`]}</p>
        {children}
      </div>
      <div className="relative hidden min-h-[680px] lg:block"><Img image={c.image} alt="" eager sizes="50vw" className="object-cover object-[65%_50%]" /></div>
    </div>
  );
}
