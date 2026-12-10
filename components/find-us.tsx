"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, MapPin, Navigation } from "lucide-react";
import { CONTACT } from "@/lib/data";
import { cairoNow, formatClock, weekdayName, type Section, type Weekday } from "@/lib/hours";
import { DICTS, pagePath, type Locale } from "@/lib/i18n";
import { StatusDot, useLiveStatus } from "./open-now";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { useSiteData } from "@/lib/site-store";

/** Homepage "Today at U1": today's hours for both sections, the address, and the map. */
export function FindUs({ locale }: { locale: Locale }) {
  const t = DICTS[locale];
  const f = t.home.findUs;
  const status = useLiveStatus();
  const d = useSiteData();
  // Today in Cairo, known only after mounting (the server's clock may differ).
  const [today, setToday] = useState<Weekday | null>(null);
  useEffect(() => setToday(cairoNow().day), []);

  return (
    <section className="relative bg-ink py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-4 px-5 sm:px-8 lg:grid-cols-2 lg:items-stretch">
        <div className="flex flex-col">
          <SectionHeading eyebrow={f.eyebrow} title={f.title} body={f.body} />

          <Reveal delay={80} className="mt-10 flex-1">
            <div className="h-full rounded-3xl border border-line bg-surface p-6 sm:p-8">
              <p className="eyebrow">
                {f.today}
                {today !== null && <span className="text-muted"> · {weekdayName(today, locale)}</span>}
              </p>
              <ul className="mt-4 divide-y divide-line">
                {(["men", "ladies"] as Section[]).map((section) => {
                  const slots = today === null ? null : d.hours[section][today] ?? [];
                  return (
                    <li key={section} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4">
                      <span className="flex items-center gap-3 font-bold text-text">
                        <StatusDot open={Boolean(status?.[section].open)} />
                        {t.hours.sections[section]}
                      </span>
                      {slots === null ? (
                        <span className="h-4 w-40 animate-pulse rounded bg-surface-3" />
                      ) : slots.length === 0 ? (
                        <span className="text-muted">{f.closed}</span>
                      ) : (
                        <span className="tabular-nums text-text/85">
                          {slots.map(([s, e], i) => (
                            <span key={s}>
                              {i > 0 && "  ·  "}
                              <bdi>{formatClock(s, locale)}</bdi> – <bdi>{formatClock(e, locale)}</bdi>
                            </span>
                          ))}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
              <Link
                href={pagePath(locale, "visit", "#hours")}
                className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-lime hover:underline"
              >
                {f.fullWeek}
                <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
              </Link>

              <div className="mt-6 flex gap-3 border-t border-line pt-6">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-lime" />
                <div>
                  <p className="text-xs font-semibold text-faint">{t.visit.addressLabel}</p>
                  <p className="mt-1 font-semibold text-text">{d.content.address[locale]}</p>
                </div>
              </div>

              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                <Link
                  href={pagePath(locale, "visit")}
                  className="flex h-14 items-center justify-center rounded-full bg-lime text-base font-bold text-ink shadow-[0_0_40px_rgb(198_239_12/0.3)] transition hover:bg-lime-soft"
                >
                  {f.book}
                </Link>
                <a
                  href={d.content.maps}
                  className="flex h-14 items-center justify-center gap-2 rounded-full border border-line-strong text-base font-bold text-text transition hover:border-lime hover:text-lime"
                >
                  <Navigation className="h-4 w-4" />
                  {t.visit.directions}
                </a>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={160} className="min-h-80 lg:min-h-0">
          <div className="relative h-full min-h-80 overflow-hidden rounded-3xl border border-line bg-surface">
            <iframe
              title={t.visit.address}
              src={CONTACT.mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0 [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.6)_brightness(0.9)]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
