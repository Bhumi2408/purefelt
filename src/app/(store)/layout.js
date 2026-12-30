import Script from "next/script";
import { getContent, getSettings } from "@/lib/content";
import { JsonLd, organizationLd } from "@/lib/seo";
import { ShopProvider } from "@/components/store/bag";
import BagDrawer from "@/components/store/bag-drawer";
import Header from "@/components/store/header";
import Footer from "@/components/store/footer";

// Pages are rebuilt the moment something is saved in the admin. This is only a safety net.
export const revalidate = 3600;

export async function generateMetadata() {
  const s = await getSettings();
  return {
    metadataBase: new URL(s.siteUrl),
    title: s.storeName,
    description: s.defaultDescription,
    verification: {
      google: s.googleVerification || undefined,
      other: s.bingVerification ? { "msvalidate.01": s.bingVerification } : undefined,
    },
  };
}

export default async function StoreLayout({ children }) {
  const [g, checkout, s] = await Promise.all([getContent("global"), getContent("checkout"), getSettings()]);
  return (
    <ShopProvider>
      <a href="#main" className="sr-only z-[60] rounded-lg bg-forest px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <JsonLd data={organizationLd(s, g.header.logo.src)} />
      <Header c={g.header} announcement={g.announcement} />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer c={g.footer} s={s} />
      <BagDrawer c={checkout.cart} />
      <Analytics s={s} />
    </ShopProvider>
  );
}

/** IDs are checked against their exact format when saved, so they are safe inside these scripts. */
function Analytics({ s }) {
  return (
    <>
      {s.gtmId && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${s.gtmId}');`}
        </Script>
      )}
      {s.gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${s.gaId}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${s.gaId}');`}
          </Script>
        </>
      )}
      {s.metaPixelId && (
        <Script id="pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${s.metaPixelId}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
