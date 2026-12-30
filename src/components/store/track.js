/** Sends a shopping event to Google Analytics, Tag Manager and Meta Pixel, whichever are switched on in SEO settings. */
const META = { view_item: "ViewContent", add_to_cart: "AddToCart", begin_checkout: "InitiateCheckout", purchase: "Purchase" };

export function track(event, data = {}) {
  if (typeof window === "undefined") return;
  const payload = { currency: "INR", ...data };
  if (window.gtag) window.gtag("event", event, payload);
  else if (window.dataLayer) window.dataLayer.push({ event, ecommerce: payload });
  if (window.fbq && META[event]) {
    window.fbq("track", META[event], { currency: "INR", value: data.value, content_type: "product", content_ids: data.items?.map((i) => i.item_id) });
  }
}
