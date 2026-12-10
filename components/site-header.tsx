"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, X, Phone, ArrowUpRight } from "lucide-react";
import { InstagramIcon as Instagram, FacebookIcon as Facebook } from "./brand-icons";
import { DICTS, pagePath, type Locale, type PageKey } from "@/lib/i18n";
import { Wordmark } from "./logo";
import { OpenNowPills } from "./open-now";
import { telHref, useSiteData } from "@/lib/site-store";

export function SiteHeader({ locale, page }: { locale: Locale; page: PageKey }) {
  const t = DICTS[locale];
  const d = useSiteData();
  const other: Locale = locale === "en" ? "ar" : "en";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // The menu link just tapped stays lit while the menu fades out over the
  // loading skeleton (see NavProgress).
  const [pending, setPending] = useState<string | null>(null);
  const go = (key: PageKey) => () => {
    if (key !== page) setPending(key);
    setOpen(false);
  };
  const toggleRef = useRef<HTMLButtonElement>(null);

  const links = (
    [
      ["memberships", t.nav.plans],
      ["personal-training", t.nav.training],
      ["club", t.nav.club],
      ["ladies", t.nav.ladies],
      ["visit", t.nav.visit],
    ] as const
  ).map(([key, label]) => ({ key, href: pagePath(locale, key), label, current: key === page }));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the mobile menu is open: lock page scroll, close on Escape, and
  // hand focus back to the toggle when it closes.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      toggleRef.current?.focus();
    };
  }, [open]);

  // Close the menu if the window grows past the mobile breakpoint.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const solid = scrolled || open;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
          solid ? "border-b border-line bg-ink/80 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
        }`}
      >
        {/* Inside the fixed header on purpose: after a page switch the router
            focuses the first element of the new page that is not fixed, and
            iPhone Safari would then show this link. */}
        <a
          href="#main"
          className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:start-4 focus-visible:top-4 focus-visible:z-[100] focus-visible:rounded-full focus-visible:bg-lime focus-visible:px-4 focus-visible:py-2 focus-visible:text-ink"
        >
          {t.nav.skip}
        </a>
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 sm:px-8 lg:h-20">
          <Link href={pagePath(locale)} className="shrink-0" aria-label="U1 Gym" onClick={go("home")}>
            <Wordmark />
          </Link>

          {/* Desktop links */}
          <nav aria-label="Main" className="hidden flex-1 justify-center lg:flex">
            <ul className="flex items-center gap-1">
              {links.map((l) => (
                <li key={l.key}>
                  <Link
                    href={l.href}
                    aria-current={l.current ? "page" : undefined}
                    className={`group relative rounded-full px-4 py-2 text-[0.85rem] font-semibold tracking-wide transition-colors hover:text-text ${
                      l.current ? "text-lime" : "text-text/80"
                    }`}
                  >
                    {l.label}
                    <span
                      aria-hidden
                      className={`neon-line absolute inset-x-4 -bottom-0.5 h-px origin-center transition-transform duration-300 group-hover:scale-x-100 ${
                        l.current ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ms-auto flex items-center gap-2 lg:ms-0">
            <a
              href={pagePath(other, page)}
              hrefLang={other}
              lang={other}
              aria-label={t.nav.switchLabel}
              className="grid h-10 min-w-10 place-items-center rounded-full border border-line-strong px-3 text-sm font-semibold text-text/90 transition-colors hover:border-lime hover:text-lime"
            >
              {t.nav.switchTo}
            </a>
            <Link
              href={pagePath(locale, "memberships")}
              className="hidden h-10 items-center rounded-full bg-lime px-5 text-sm font-bold text-ink shadow-[0_0_24px_rgb(198_239_12/0.35)] transition hover:bg-lime-soft sm:inline-flex"
            >
              {t.nav.join}
            </Link>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.nav.close : t.nav.menu}
              className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-text transition-colors hover:border-lime hover:text-lime lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu: a full-screen sheet under the header bar. */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.menu}
        className={`fixed inset-0 z-40 flex flex-col bg-ink pt-16 transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div aria-hidden className="neon-line h-px w-full opacity-60" />
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 py-8">
          <ol className="space-y-1">
            {links.map((l, i) => (
              <li
                key={l.key}
                className="transition-[opacity,transform] duration-500"
                style={{
                  transitionDelay: open ? `${80 + i * 45}ms` : "0ms",
                  opacity: open ? 1 : 0,
                  transform: open ? "none" : "translateY(16px)",
                }}
              >
                <Link
                  href={l.href}
                  aria-current={l.current ? "page" : undefined}
                  onClick={go(l.key)}
                  className="group flex items-baseline gap-4 border-b border-line py-3.5"
                >
                  <span className="font-mono text-xs text-lime" dir="ltr">
                    0{i + 1}
                  </span>
                  <span
                    className={`display text-4xl transition-colors group-hover:text-lime ${
                      l.current || pending === l.key ? "text-lime" : "text-text"
                    }`}
                  >
                    {l.label}
                  </span>
                  <ArrowUpRight className="ms-auto h-5 w-5 self-center text-faint transition-colors group-hover:text-lime rtl:-scale-x-100" />
                </Link>
              </li>
            ))}
          </ol>

          <div className="mt-8">
            <OpenNowPills locale={locale} />
          </div>
        </nav>

        <div className="grid gap-3 border-t border-line px-6 py-5">
          <Link
            href={pagePath(locale, "memberships")}
            className="flex h-12 items-center justify-center rounded-full bg-lime text-base font-bold text-ink"
            onClick={go("memberships")}
          >
            {t.nav.join}
          </Link>
          <div className="flex items-center justify-between text-sm text-muted">
            <a href={telHref(d)} className="inline-flex items-center gap-2" dir="ltr">
              <Phone className="h-4 w-4 text-lime" /> {d.content.phone}
            </a>
            <div className="flex gap-2">
              <a href={d.content.instagram} aria-label="Instagram" className="grid h-10 w-10 place-items-center rounded-full border border-line">
                <Instagram className="h-4 w-4" />
              </a>
              <a href={d.content.facebook} aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-full border border-line">
                <Facebook className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
