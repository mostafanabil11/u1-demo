"use client";

import { useState } from "react";
import { formatEgp, type PtMode } from "@/lib/data";
import { DICTS, type Locale } from "@/lib/i18n";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { WhatsAppIcon } from "./brand-icons";
import { useSiteData, waHref } from "@/lib/site-store";

const MODES: PtMode[] = ["solo", "duo", "trio"];

export function PtCalculator({ locale, heading = true }: { locale: Locale; heading?: boolean }) {
  const t = DICTS[locale].pt;
  const [mode, setMode] = useState<PtMode>("duo");
  const [index, setIndex] = useState(3); // 16 sessions

  const d = useSiteData();
  const packages = d.pt;
  const pkg = packages[Math.min(index, packages.length - 1)];
  if (!pkg) return null;
  const total = pkg.price[mode];
  const perSession = total / pkg.sessions;

  return (
    <section id="training" className={`relative overflow-hidden bg-ink ${heading ? "py-24 lg:py-32" : "pb-24 pt-4 lg:pb-32"}`}>
      <img
        src="/media/stills/rack.webp"
        alt=""
        aria-hidden
        loading="lazy"
        className="absolute inset-y-0 end-0 -z-0 hidden h-full w-1/2 object-cover opacity-20 [mask-image:linear-gradient(to_left,black,transparent)] lg:block rtl:[mask-image:linear-gradient(to_right,black,transparent)]"
      />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {heading && <SectionHeading eyebrow={t.eyebrow} title={t.title} body={t.body} />}

        <Reveal className={heading ? "mt-14" : ""}>
          <div className="grid overflow-hidden rounded-3xl border border-line bg-surface/90 backdrop-blur lg:grid-cols-[1.2fr_1fr]">
            {/* Controls */}
            <div className="p-6 sm:p-10">
              <div role="radiogroup" aria-label="Training format" className="grid grid-cols-3 gap-2">
                {MODES.map((m) => {
                  const active = m === mode;
                  return (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setMode(m)}
                      className={`rounded-2xl border px-3 py-5 text-center transition ${
                        active ? "border-lime bg-lime/10" : "border-line hover:border-line-strong"
                      }`}
                    >
                      <span className={`display block text-2xl ${active ? "text-lime" : "text-text"}`}>{t.modes[m]}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-10">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="pt-sessions" className="text-sm font-semibold text-muted">
                    {t.sessions}
                  </label>
                  <output htmlFor="pt-sessions" className="display text-5xl text-text" dir="ltr">
                    {pkg.sessions}
                  </output>
                </div>
                <input
                  id="pt-sessions"
                  type="range"
                  min={0}
                  max={packages.length - 1}
                  step={1}
                  value={Math.min(index, packages.length - 1)}
                  onChange={(e) => setIndex(Number(e.target.value))}
                  aria-valuetext={`${pkg.sessions}`}
                  dir="ltr"
                  className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-surface-3 accent-lime"
                />
                <div className="mt-3 flex justify-between text-xs text-faint" dir="ltr">
                  {packages.map((p, i) => (
                    <button
                      key={p.sessions}
                      type="button"
                      onClick={() => setIndex(i)}
                      className={`tabular-nums transition-colors hover:text-text ${p === pkg ? "font-bold text-lime" : ""}`}
                    >
                      {p.sessions}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Result */}
            <div className="relative flex flex-col justify-between gap-8 border-t border-line bg-ink p-6 sm:p-10 lg:border-s lg:border-t-0">
              <div aria-hidden className="neon-line absolute inset-x-0 top-0 h-px lg:inset-x-auto lg:inset-y-0 lg:start-0 lg:h-auto lg:w-px" />
              <div aria-live="polite">
                <p className="text-sm font-semibold text-muted">{t.total}</p>
                <p className="mt-1 flex items-end gap-3" dir="ltr">
                  <span className="display neon-text text-8xl text-lime">{formatEgp(total)}</span>
                  <span className="pb-3 text-sm font-bold">{DICTS[locale].plans.currency}</span>
                </p>
                <dl className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-line p-4">
                    <dt className="text-xs text-muted">{t.perSession}</dt>
                    <dd className="display mt-1 text-3xl text-text" dir="ltr">{formatEgp(perSession)}</dd>
                  </div>
                  <div className="rounded-2xl border border-line p-4">
                    <dt className="text-xs text-muted">{t.validity}</dt>
                    <dd className="mt-2 text-base font-bold text-text">{t.valid(pkg.validity)}</dd>
                  </div>
                </dl>
              </div>
              <a
                href={waHref(d, t.message(pkg.sessions, t.modes[mode], formatEgp(total)))}
                className="inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-lime px-8 text-base font-bold text-ink shadow-[0_0_40px_rgb(198_239_12/0.3)] transition hover:bg-lime-soft"
              >
                <WhatsAppIcon className="h-5 w-5" />
                {t.cta}
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
