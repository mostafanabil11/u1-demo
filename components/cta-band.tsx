"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DICTS, pagePath, type Locale } from "@/lib/i18n";
import { WhatsAppIcon } from "./brand-icons";
import { Reveal } from "./reveal";
import { useSiteData, waHref } from "@/lib/site-store";

/** The closing call to action on every inner page: book a visit, or ask on WhatsApp. */
export function CtaBand({ locale }: { locale: Locale }) {
  const t = DICTS[locale].ctaBand;
  const d = useSiteData();
  return (
    <section className="px-5 pb-24 sm:px-8 lg:pb-32">
      <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-lime/30 bg-gradient-to-br from-surface-2 via-surface to-ink px-6 py-12 sm:px-12 lg:py-16">
        <div aria-hidden className="neon-line absolute inset-x-0 top-0 h-px" />
        <div aria-hidden className="absolute -end-24 -top-24 h-72 w-72 rounded-full bg-lime/15 blur-[90px]" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="display text-5xl text-text sm:text-6xl">{t.title}</h2>
            <p className="mt-4 text-muted sm:text-lg">{t.body}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={pagePath(locale, "visit")}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-lime px-8 text-base font-bold text-ink shadow-[0_0_40px_rgb(198_239_12/0.3)] transition hover:bg-lime-soft"
            >
              {t.visit}
              <ArrowRight className="h-5 w-5 rtl:-scale-x-100" />
            </Link>
            <a
              href={waHref(d, t.message)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-14 items-center justify-center gap-2.5 rounded-full border border-line-strong px-8 text-base font-bold text-text transition hover:border-lime hover:text-lime"
            >
              <WhatsAppIcon className="h-5 w-5" />
              {t.whatsapp}
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
