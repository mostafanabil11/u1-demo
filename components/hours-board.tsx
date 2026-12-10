"use client";

import { useEffect, useState } from "react";
import { cairoNow, formatClock, WEEK_ORDER, weekdayName, type Section, type Weekday } from "@/lib/hours";
import { DICTS, type Locale } from "@/lib/i18n";
import { describeStatus, StatusDot, useLiveStatus } from "./open-now";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { useSiteData } from "@/lib/site-store";

export function HoursBoard({ locale }: { locale: Locale }) {
  const t = DICTS[locale];
  const status = useLiveStatus();
  const d = useSiteData();
  const [today, setToday] = useState<Weekday | null>(null);
  useEffect(() => setToday(cairoNow().day), []);

  return (
    <section id="hours" className="relative overflow-hidden border-y border-line bg-surface py-24 lg:py-32">
      <div aria-hidden className="absolute -top-40 start-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-lime/10 blur-[120px] rtl:translate-x-1/2" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={t.hours.eyebrow} title={t.hours.title} body={t.hours.body} />

        <div className="mt-14 grid gap-4 lg:grid-cols-2">
          {(["men", "ladies"] as Section[]).map((section, i) => {
            const s = status?.[section];
            return (
              <Reveal key={section} delay={i * 120}>
                <article
                  className={`relative h-full overflow-hidden rounded-3xl border p-6 transition-colors sm:p-8 ${
                    s?.open ? "border-lime/40 bg-ink" : "border-line bg-ink/60"
                  }`}
                >
                  {s?.open && <div aria-hidden className="neon-line absolute inset-x-0 top-0 h-px" />}
                  <header className="flex flex-wrap items-start justify-between gap-4">
                    <h3 className="display text-4xl text-text">{t.hours.sections[section]}</h3>
                    <p className="flex items-center gap-2 text-xs font-semibold text-faint" aria-hidden>
                      {t.status.live}
                    </p>
                  </header>

                  <div className="mt-6 flex items-center gap-3" aria-live="polite">
                    {s ? (
                      <>
                        <StatusDot open={s.open} />
                        <span className={`text-xl font-bold ${s.open ? "text-lime" : "text-text"}`}>
                          {s.open ? t.status.open : t.status.closed}
                        </span>
                        <span className="text-muted">{describeStatus(s, locale)}</span>
                      </>
                    ) : (
                      <span className="h-6 w-56 animate-pulse rounded bg-surface-3" />
                    )}
                  </div>

                  <ul className="mt-8 divide-y divide-line border-y border-line">
                    {WEEK_ORDER.map((day) => {
                      const isToday = day === today;
                      return (
                        <li
                          key={day}
                          className={`flex items-center justify-between gap-4 py-3 text-sm ${
                            isToday ? "text-text" : "text-muted"
                          }`}
                        >
                          <span className="flex items-center gap-3 font-semibold">
                            {weekdayName(day, locale)}
                            {isToday && (
                              <span className="rounded-full bg-lime px-2 py-0.5 text-[0.7rem] font-bold text-ink">
                                {t.hours.today}
                              </span>
                            )}
                          </span>
                          <span className="flex flex-wrap justify-end gap-x-3 tabular-nums">
                            {(d.hours[section][day] ?? []).map(([start, end]) => (
                              <span key={start} className={isToday ? "font-semibold" : ""}>
                                <bdi>{formatClock(start, locale)}</bdi> – <bdi>{formatClock(end, locale)}</bdi>
                              </span>
                            ))}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-6 text-sm text-faint">{t.hours.note}</p>
      </div>
    </section>
  );
}
