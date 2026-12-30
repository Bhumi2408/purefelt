import { getSettings } from "@/lib/content";

export const revalidate = 3600;

/** A route rather than robots.js, so extra rules typed in the admin can be added as they are. */
export async function GET() {
  const s = await getSettings();
  const lines = s.allowIndexing
    ? ["User-agent: *", "Allow: /", "Disallow: /admin", "Disallow: /api/", "Disallow: /account", "Disallow: /cart", "Disallow: /checkout", "Disallow: /order/", s.robotsExtra, "", `Sitemap: ${s.siteUrl}/sitemap.xml`]
    : ["User-agent: *", "Disallow: /"];
  return new Response(lines.join("\n") + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
