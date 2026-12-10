"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Inbox, TrendingDown, TrendingUp } from "lucide-react";
import { ADMIN_DICTS } from "@/lib/admin-i18n";
import { formatEgp } from "@/lib/data";
import type { Locale } from "@/lib/i18n";
import { analyticsFor, useSubs, type Analytics, type Bucket, type Period } from "@/lib/subscriptions";

/*
 * Chart colours. Status meanings, always shown with a label, never alone.
 * Checked with the dataviz validator against the card surface (#0c100e, dark):
 * lightness band, chroma, colour-blind separation and contrast all pass.
 */
const C = { paid: "#8aab00", pending: "#4f86d6", declined: "#e2604a" } as const;
const STACK = ["paid", "pending", "declined"] as const;

const PERIODS: Period[] = [7, 30, 90];

function shortDay(iso: string, locale: Locale, withWeekday = false) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
    ...(withWeekday ? { weekday: "short" } : { day: "numeric", month: "short" }),
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** A round axis top: 1, 2, 4, 5, 10, 20… */
function niceMax(n: number) {
  if (n <= 4) return Math.max(n, 2);
  const p = Math.pow(10, Math.floor(Math.log10(n)));
  for (const f of [1, 2, 2.5, 5, 10]) if (f * p >= n) return f * p;
  return 10 * p;
}

const change = (cur: number, prev: number) => (prev ? Math.round(((cur - prev) / prev) * 100) : null);

export function SubscriptionAnalytics({ locale, onReview }: { locale: Locale; onReview: () => void }) {
  const a = ADMIN_DICTS[locale];
  const t = a.analytics;
  const state = useSubs();
  const [period, setPeriod] = useState<Period>(30);
  const stats = useMemo(() => analyticsFor(state, period), [state, period]);
  const waiting = state.subs.filter((s) => s.status === "pending").length;

  return (
    <section className="mt-10">
      {waiting > 0 && (
        <button
          type="button"
          onClick={onReview}
          className="group mb-5 flex w-full items-center gap-4 rounded-3xl border border-[#4f86d6]/35 bg-[#4f86d6]/[0.08] px-5 py-4 text-start transition hover:border-[#4f86d6]/70"
        >
          <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#4f86d6]/20 text-[#8fb6ee]">
            <Inbox className="h-5 w-5" />
            <span className="absolute -end-0.5 -top-0.5 h-3 w-3 rounded-full bg-[#4f86d6] ring-4 ring-ink">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#4f86d6]" />
            </span>
          </span>
          <span className="flex-1 font-bold text-text">{t.attention(waiting)}</span>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#8fb6ee]">
            {t.review} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
          </span>
        </button>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="eyebrow">{t.title}</h2>
        <div role="tablist" aria-label={t.period} className="inline-flex rounded-full border border-line bg-surface p-1">
          {PERIODS.map((p) => (
            <button
              key={p}
              role="tab"
              type="button"
              aria-selected={period === p}
              onClick={() => setPeriod(p)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${period === p ? "bg-lime text-ink" : "text-muted hover:text-text"}`}
            >
              {t.periods[p]}
            </button>
          ))}
        </div>
      </div>

      <Kpis stats={stats} locale={locale} />

      <div className="mt-3 rounded-3xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-text">{period === 90 ? t.perWeek : t.perDay}</h3>
          <Legend locale={locale} />
        </div>
        {stats.requests ? <Bars buckets={stats.buckets} locale={locale} /> : <p className="py-16 text-center text-sm text-muted">{t.empty}</p>}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <ByPlan stats={stats} locale={locale} />
        <Funnel stats={stats} locale={locale} />
      </div>
    </section>
  );
}

function Delta({ pct, fresh, locale }: { pct: number | null; fresh: boolean; locale: Locale }) {
  const t = ADMIN_DICTS[locale].analytics;
  if (pct === null) return fresh ? <span className="text-xs text-faint">{t.newVsPrev}</span> : null;
  const up = pct >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${up ? "text-lime" : "text-[#ff9a88]"}`}>
      <Icon className="h-3.5 w-3.5" />
      <bdi>{t.vsPrev(pct)}</bdi>
    </span>
  );
}

function Kpis({ stats, locale }: { stats: Analytics; locale: Locale }) {
  const a = ADMIN_DICTS[locale];
  const t = a.analytics;
  const tiles = [
    {
      label: t.requests,
      value: String(stats.requests),
      note: <Delta pct={change(stats.requests, stats.prev.requests)} fresh={stats.requests > 0} locale={locale} />,
    },
    {
      label: t.paid,
      value: String(stats.paid),
      note: <span className="text-xs text-faint">{stats.paidRate === null ? t.noneDecided : t.paidRate(Math.round(stats.paidRate * 100))}</span>,
    },
    {
      label: t.revenue,
      value: formatEgp(stats.revenue),
      unit: a.egp,
      note: <Delta pct={change(stats.revenue, stats.prev.revenue)} fresh={stats.revenue > 0} locale={locale} />,
      accent: true,
    },
    {
      label: t.pending,
      value: String(stats.pending),
      note: (
        <span className="text-xs text-faint">
          {stats.medianHoursToPay === null ? t.pendingNote : `${t.timeToPay}: ${t.hours(stats.medianHoursToPay)}`}
        </span>
      ),
    },
  ];
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((k) => (
        <div
          key={k.label}
          className={`relative overflow-hidden rounded-3xl border bg-surface p-4 sm:p-5 ${k.accent ? "border-lime/30" : "border-line"}`}
        >
          {k.accent && <div aria-hidden className="neon-line absolute inset-x-6 top-0 h-px" />}
          <p className="text-xs font-semibold text-muted sm:text-sm">{k.label}</p>
          <p className="mt-2 flex items-baseline gap-1.5" dir="ltr">
            <span className={`display ${k.value.length > 6 ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"} ${k.accent ? "text-lime" : "text-text"}`}>{k.value}</span>
            {k.unit && <span className="text-xs font-bold text-muted">{k.unit}</span>}
          </p>
          <div className="mt-2 min-h-4">{k.note}</div>
        </div>
      ))}
    </div>
  );
}

function Legend({ locale }: { locale: Locale }) {
  const s = ADMIN_DICTS[locale].subs;
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {STACK.map((k) => (
        <li key={k} className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-2.5 rounded-[3px]" style={{ background: C[k] }} />
          {s.status[k]}
        </li>
      ))}
    </ul>
  );
}

/** Stacked bars per day (or week): paid at the base, then pending, then declined. */
function Bars({ buckets, locale }: { buckets: Bucket[]; locale: Locale }) {
  const a = ADMIN_DICTS[locale];
  const [hover, setHover] = useState<number | null>(null);
  // Label spacing follows the chart's real width.
  const plot = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  useEffect(() => {
    const el = plot.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const totals = buckets.map((b) => b.paid + b.pending + b.declined);
  const max = niceMax(Math.max(...totals, 1));
  const n = buckets.length;
  // As many date labels as fit with room to spare (about 80px each).
  const fit = Math.max(2, Math.floor(width / 80));
  const every = Math.max(1, Math.ceil(n / fit));
  const label = (b: Bucket) => (n <= 7 ? shortDay(b.from, locale, true) : shortDay(b.from, locale));
  const rangeLabel = (b: Bucket) => (b.from === b.to ? shortDay(b.from, locale) : `${shortDay(b.from, locale)} – ${shortDay(b.to, locale)}`);
  const h = hover === null ? null : buckets[hover];

  return (
    <div className="mt-6">
      <div className="relative flex gap-3">
        {/* Y axis */}
        <div className="flex h-48 w-6 shrink-0 flex-col justify-between text-end text-[0.7rem] tabular-nums text-faint" aria-hidden>
          <span className="-translate-y-1/2">{max}</span>
          <span>{max / 2}</span>
          <span className="translate-y-1/2">0</span>
        </div>

        <div ref={plot} className="relative h-48 flex-1" dir="ltr" onMouseLeave={() => setHover(null)}>
          {/* Grid */}
          {[0, 0.5, 1].map((f) => (
            <div key={f} aria-hidden className="absolute inset-x-0 border-t border-line" style={{ top: `${f * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-[3px] sm:gap-1">
            {buckets.map((b, i) => {
              const total = totals[i];
              return (
                <div
                  key={b.from}
                  tabIndex={0}
                  role="img"
                  aria-label={`${rangeLabel(b)}: ${STACK.map((k) => `${a.subs.status[k]} ${b[k]}`).join(", ")}`}
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="group flex h-full flex-1 cursor-default items-end justify-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-lime/50"
                >
                  <div
                    className={`flex w-full max-w-11 flex-col-reverse gap-[2px] overflow-hidden rounded-t-[4px] transition-opacity ${
                      hover !== null && hover !== i ? "opacity-45" : ""
                    }`}
                    style={{ height: `${(total / max) * 100}%` }}
                  >
                    {STACK.map((k) =>
                      b[k] ? <div key={k} style={{ flexGrow: b[k], flexBasis: 0, background: C[k], minHeight: 3 }} /> : null,
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tooltip */}
          {h && hover !== null && (
            <div
              className="pointer-events-none absolute bottom-full z-10 mb-2 w-44 -translate-x-1/2 rounded-2xl border border-line-strong bg-surface-2 p-3 text-xs shadow-[0_20px_50px_rgb(0_0_0/0.6)]"
              style={{ left: `clamp(5.5rem, ${((hover + 0.5) / n) * 100}%, calc(100% - 5.5rem))` }}
              dir={locale === "ar" ? "rtl" : "ltr"}
            >
              <p className="font-bold text-text">{rangeLabel(h)}</p>
              <ul className="mt-2 space-y-1">
                {STACK.map((k) => (
                  <li key={k} className="flex items-center gap-2 text-muted">
                    <span aria-hidden className="h-2 w-2 rounded-[2px]" style={{ background: C[k] }} />
                    <span className="flex-1">{a.subs.status[k]}</span>
                    <span className="font-bold tabular-nums text-text">{h[k]}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* X labels: centred under their bar, the outermost kept inside the chart. */}
      <div className="relative ms-9 mt-2 h-4 text-[0.68rem] text-faint" dir="ltr" aria-hidden>
        {buckets.map((b, i) => {
          if (i % every !== 0) return null;
          const x = ((i + 0.5) / n) * 100;
          const shift = x < 10 ? "0%" : x > 90 ? "-100%" : "-50%";
          return (
            <span key={b.from} className="absolute top-0 whitespace-nowrap" style={{ left: `${x}%`, transform: `translateX(${shift})` }}>
              {label(b)}
            </span>
          );
        })}
      </div>

      {/* The same numbers as a table, for screen readers */}
      <table className="sr-only">
        <caption>{a.analytics.tableCaption}</caption>
        <thead>
          <tr>
            <th>{a.analytics.period}</th>
            {STACK.map((k) => (
              <th key={k}>{a.subs.status[k]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {buckets.map((b) => (
            <tr key={b.from}>
              <td>{rangeLabel(b)}</td>
              {STACK.map((k) => (
                <td key={k}>{b[k]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ByPlan({ stats, locale }: { stats: Analytics; locale: Locale }) {
  const a = ADMIN_DICTS[locale];
  const t = a.analytics;
  const max = Math.max(...stats.byPlan.map((p) => p.requests), 1);
  return (
    <div className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <h3 className="font-bold text-text">{t.byPlan}</h3>
      {stats.byPlan.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">{t.empty}</p>
      ) : (
        <ul className="mt-5 space-y-4">
          {stats.byPlan.map((p) => (
            <li key={p.planId}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold text-text">{p.name[locale]}</span>
                <span className="text-xs text-muted">
                  {t.paidOf(p.paid, p.requests)}
                  {p.revenue > 0 && (
                    <>
                      {" · "}
                      <bdi className="font-semibold text-text/85">
                        {formatEgp(p.revenue)} {a.egp}
                      </bdi>
                    </>
                  )}
                </span>
              </div>
              {/* Total requests as the track, paid share filled in. */}
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-3" style={{ width: `${Math.max((p.requests / max) * 100, 6)}%` }}>
                <div className="h-full rounded-full" style={{ width: `${(p.paid / p.requests) * 100}%`, background: C.paid }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Funnel({ stats, locale }: { stats: Analytics; locale: Locale }) {
  const t = ADMIN_DICTS[locale].analytics;
  const s = ADMIN_DICTS[locale].subs;
  // Requests can't outnumber form opens; guard old data recorded before tracking began.
  const opens = Math.max(stats.formOpens, stats.requests);
  const steps = [opens, stats.requests, stats.paid];
  const sectionTotal = stats.sections.men + stats.sections.ladies;
  const menPct = sectionTotal ? Math.round((stats.sections.men / sectionTotal) * 100) : 0;

  return (
    <div className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <h3 className="font-bold text-text">{t.funnel}</h3>
      <ul className="mt-5 space-y-3.5">
        {steps.map((v, i) => (
          <li key={i}>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-muted">{t.funnelSteps[i]}</span>
              <span className="tabular-nums">
                <span className="font-bold text-text">{v}</span>
                {i > 0 && opens > 0 && <span className="ms-2 text-xs text-faint">{t.ofFirst(Math.round((v / opens) * 100))}</span>}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-full bg-surface-3">
              <div
                className="h-full rounded-full"
                style={{ width: `${opens ? Math.max((v / opens) * 100, v ? 3 : 0) : 0}%`, background: i === 2 ? C.paid : "var(--color-muted)" }}
              />
            </div>
          </li>
        ))}
      </ul>

      {sectionTotal > 0 && (
        <div className="mt-6 border-t border-line pt-5">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-bold text-text">{t.sections}</span>
            {stats.withOffer > 0 && <span className="text-xs text-lime">{t.withOffer(Math.round((stats.withOffer / stats.requests) * 100))}</span>}
          </div>
          <div className="mt-3 flex h-2.5 gap-[2px] overflow-hidden rounded-full">
            {stats.sections.men > 0 && <div className="h-full bg-text/75" style={{ flexGrow: stats.sections.men }} />}
            {stats.sections.ladies > 0 && <div className="h-full bg-faint" style={{ flexGrow: stats.sections.ladies }} />}
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted">
            <span>
              {s.sections.men} <b className="text-text">{menPct}%</b>
            </span>
            <span>
              {s.sections.ladies} <b className="text-text">{100 - menPct}%</b>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
