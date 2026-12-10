"use client";

import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { DICTS, pagePath, type Locale } from "@/lib/i18n";
import { LogoMark } from "./logo";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "./brand-icons";
import { telHref, useSiteData, waHref } from "@/lib/site-store";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = DICTS[locale];
  const d = useSiteData();
  const links = [
    { href: pagePath(locale), label: t.nav.home },
    { href: pagePath(locale, "memberships"), label: t.nav.plans },
    { href: pagePath(locale, "personal-training"), label: t.nav.training },
    { href: pagePath(locale, "club"), label: t.nav.club },
    { href: pagePath(locale, "ladies"), label: t.nav.ladies },
    { href: pagePath(locale, "visit", "#hours"), label: t.nav.hours },
    { href: pagePath(locale, "visit"), label: t.nav.visit },
  ];
  const socials = [
    { href: d.content.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: d.content.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: d.content.tiktok, label: "TikTok", Icon: TikTokIcon },
    { href: waHref(d), label: "WhatsApp", Icon: WhatsAppIcon },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-line bg-surface">
      {/* The mark, oversized and cropped, as a backdrop. */}
      <LogoMark
        className="pointer-events-none absolute -bottom-24 -end-16 h-[26rem] w-auto text-lime opacity-[0.04]"
        title=""
      />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <LogoMark className="h-12 w-auto text-lime" />
          <p className="display mt-6 text-4xl text-text">{t.footer.tagline}</p>
          <div className="mt-6 flex gap-2">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="grid h-11 w-11 place-items-center rounded-full border border-line-strong text-text/80 transition hover:border-lime hover:text-lime"
              >
                <Icon className="h-[18px] w-[18px]" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label={t.footer.explore}>
          <p className="eyebrow">{t.footer.explore}</p>
          <ul className="mt-5 space-y-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted transition-colors hover:text-text">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="eyebrow">{t.footer.contact}</p>
          <ul className="mt-5 space-y-4 text-muted">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-lime" />
              <a href={d.content.maps} className="hover:text-text">
                {d.content.address[locale]}
              </a>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-lime" />
              <a href={telHref(d)} className="hover:text-text" dir="ltr">
                {d.content.phone}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-line">
        <p className="mx-auto max-w-7xl px-5 py-6 text-xs text-faint sm:px-8">
          © {new Date().getFullYear()} U1 Gym. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
