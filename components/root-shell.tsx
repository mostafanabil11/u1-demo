import type { Metadata } from "next";
import "../app/globals.css";
import { DICTS, pagePath, type Locale, type PageKey } from "@/lib/i18n";
import { DemoGate, demoGateScript } from "./demo-gate";
import { NavProgress } from "./nav-progress";

// Each language has its own root layout (app/(en) and app/(ar)) so the <html>
// element carries the right lang and dir from the very first byte, with no
// flash of left-to-right Arabic.

// Link previews (WhatsApp, Facebook, X) need an absolute image URL. Without
// metadataBase, Next falls back to http://localhost:3000 in the build.
const SITE_URL = "https://u1-demo.mostafa-nabil-arafa01.workers.dev";
const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "U1 Gym" };

export function rootMetadata(locale: Locale): Metadata {
  const t = DICTS[locale].meta;
  return {
    metadataBase: new URL(SITE_URL),
    title: t.title,
    description: t.description,
    icons: {
      icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/favicon-32.png", sizes: "32x32" }],
      apple: "/apple-touch-icon.png",
    },
    alternates: { languages: { en: "/", ar: "/ar" } },
    openGraph: {
      title: t.title,
      description: t.description,
      images: [OG_IMAGE],
      locale: locale === "ar" ? "ar_EG" : "en_US",
      type: "website",
    },
  };
}

/** Metadata for an inner page. Next merges it over the layout's (icons and the rest stay). */
export function pageMetadata(locale: Locale, page: Exclude<PageKey, "home">): Metadata {
  const m = DICTS[locale].meta;
  const title = m.pageTitle(m.pages[page].title);
  const description = m.pages[page].description;
  return {
    title,
    description,
    alternates: { languages: { en: pagePath("en", page), ar: pagePath("ar", page) } },
    openGraph: {
      title,
      description,
      images: [OG_IMAGE],
      locale: locale === "ar" ? "ar_EG" : "en_US",
      type: "website",
    },
  };
}

export function RootShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the demo-gate script may add data-demo-ok to <html> before hydration.
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#060807" />
        <script dangerouslySetInnerHTML={{ __html: demoGateScript }} />
      </head>
      <body>
        {children}
        <NavProgress locale={locale} />
        <DemoGate />
      </body>
    </html>
  );
}
