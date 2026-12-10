"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Snowflake, Sparkles, RotateCcw, ArrowRight } from "lucide-react";
import { formatEgp, PERK_ORDER } from "@/lib/data";
import { formatDay, planOffer, savingPercent, useSiteData, visiblePlans, type SiteData, type StorePlan } from "@/lib/site-store";
import { DICTS, type Locale } from "@/lib/i18n";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { SubscribeDialog } from "./subscribe-dialog";

/**
 * The full memberships block. `heading` is off on the memberships page, where
 * the page header already carries the title. A link ending in #plan-<id>
 * (from the homepage preview) opens with that plan selected.
 */
export function Plans({ locale, heading = true }: { locale: Locale; heading?: boolean }) {
  const t = DICTS[locale].plans;
  const data = useSiteData();
  const plans = visiblePlans(data);
  const [selected, setSelected] = useState<string>("12m");

  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.match(/^#plan-(.+)$/)?.[1];
      // Scrolling is left to the browser: each #plan-<id> is a real anchor below.
      if (id) setSelected(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);
  const [finderOpen, setFinderOpen] = useState(false);
  // The selected plan, or the first one if it was hidden or removed in the admin.
  const plan = plans.find((p) => p.id === selected) ?? plans[0];
  const scrollerRef = useRef<HTMLDivElement>(null);

  // On a narrow phone the term tabs scroll sideways; keep the selected one in
  // view. Scrolls only the strip, never the page.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const tab = scroller?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!scroller || !tab) return;
    const s = scroller.getBoundingClientRect();
    const r = tab.getBoundingClientRect();
    const pad = 20;
    if (r.left < s.left + pad) scroller.scrollBy({ left: r.left - s.left - pad, behavior: "smooth" });
    else if (r.right > s.right - pad) scroller.scrollBy({ left: r.right - s.right + pad, behavior: "smooth" });
  }, [selected]);

  if (!plan) return null;

  return (
    <section id="plans" className={`relative scroll-mt-20 bg-ink ${heading ? "py-24 lg:py-32" : "pb-24 pt-4 lg:pb-32"}`}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          {heading && <SectionHeading eyebrow={t.eyebrow} title={t.title} body={t.body} />}
          <Reveal>
            <button
              type="button"
              onClick={() => setFinderOpen((v) => !v)}
              aria-expanded={finderOpen}
              className="inline-flex items-center gap-2 rounded-full border border-lime/50 px-5 py-3 text-sm font-bold text-lime transition hover:bg-lime hover:text-ink"
            >
              <Sparkles className="h-4 w-4" />
              {t.finder.open}
            </button>
          </Reveal>
        </div>

        {finderOpen && (
          <PlanFinder
            locale={locale}
            plans={plans}
            onPick={(id) => {
              setSelected(id);
              setFinderOpen(false);
              document.getElementById("plan-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
            }}
          />
        )}

        {/* Link targets for #plan-<id>, so the page lands on the term selector. */}
        <div className="relative">
          {plans.map((p) => (
            <span key={p.id} id={`plan-${p.id}`} aria-hidden className="absolute top-6" />
          ))}
        </div>

        {/* Term selector: scrolls sideways on small phones rather than wrapping. */}
        <div ref={scrollerRef} className="no-scrollbar -mx-5 mt-10 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <div role="tablist" aria-label={t.eyebrow} className="inline-flex gap-1 rounded-full border border-line bg-surface p-1.5">
            {plans.map((p) => {
              const active = p.id === plan.id;
              return (
                <button
                  key={p.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls="plan-card"
                  onClick={() => setSelected(p.id)}
                  className={`relative whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition-colors sm:px-5 ${
                    active ? "bg-lime text-ink" : "text-muted hover:text-text"
                  }`}
                >
                  {p.name[locale]}
                  {p.bestValue && !active && <span aria-hidden className="ms-1.5 inline-block h-1.5 w-1.5 rounded-full bg-lime align-middle" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <PlanCard key={plan.id} plan={plan} data={data} locale={locale} />
          <CompareTable locale={locale} plans={plans} data={data} selected={plan.id} onSelect={setSelected} />
        </div>
      </div>
    </section>
  );
}

function PlanCard({ plan, data, locale }: { plan: StorePlan; data: SiteData; locale: Locale }) {
  const t = DICTS[locale].plans;
  const offer = planOffer(data, plan.id);
  const price = offer ? offer.price : plan.price;
  // With an offer, the regular price becomes the crossed-out one.
  const was = offer ? plan.price : plan.listPrice;
  const save = savingPercent(was, price);
  const perMonth = formatEgp(price / Math.max(plan.months, 1));
  const name = plan.name[locale];
  const [subscribing, setSubscribing] = useState(false);
  const closeSubscribe = useCallback(() => setSubscribing(false), []);
  return (
    <article
      id="plan-card"
      role="tabpanel"
      aria-label={name}
      className="relative overflow-hidden rounded-3xl border border-lime/30 bg-gradient-to-br from-surface-2 via-surface to-ink p-6 sm:p-10"
      style={{ animation: "rise 0.6s var(--ease-out-expo) both" }}
    >
      <div aria-hidden className="neon-line absolute inset-x-0 top-0 h-px" />
      <div aria-hidden className="absolute -end-24 -top-24 h-72 w-72 rounded-full bg-lime/15 blur-[90px]" />

      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="display text-5xl text-text sm:text-6xl">{name}</h3>
          <p className="mt-2 text-sm text-muted">{t.days(plan.months === 12 ? 365 : plan.months * 30)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {plan.bestValue && (
            <span className="rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">{t.bestValue}</span>
          )}
          {save > 0 && (
            <span className="rounded-full border border-lime/50 px-3 py-1 text-xs font-bold text-lime">{t.save(save)}</span>
          )}
        </div>
      </div>

      {offer && (
        <p className="relative mt-5 inline-flex flex-wrap items-center gap-x-2 rounded-2xl border border-lime/40 bg-lime/10 px-4 py-2 text-sm font-semibold text-lime">
          <Sparkles className="h-4 w-4" />
          {offer.title[locale]}
          {offer.endsOn && <span className="font-normal text-text/70">· {t.offerEnds(formatDay(offer.endsOn, locale))}</span>}
        </p>
      )}

      <div className="relative mt-8 flex flex-wrap items-end gap-x-4 gap-y-1" dir="ltr">
        <p className="display text-8xl text-lime neon-text sm:text-9xl">{formatEgp(price)}</p>
        <div className="pb-3">
          <p className="text-sm font-bold text-text">{t.currency}</p>
          {save > 0 && <p className="text-sm text-faint line-through">{formatEgp(was)}</p>}
        </div>
      </div>
      {plan.months > 1 && <p className="relative mt-2 text-sm text-muted">{t.perMonth(perMonth)}</p>}

      <ul className="relative mt-8 grid gap-3 sm:grid-cols-2">
        <li className="flex items-center gap-3 text-sm font-semibold text-text sm:col-span-2">
          <Check className="h-5 w-5 shrink-0 rounded-full bg-lime p-1 text-ink" />
          {t.unlimited}
        </li>
        {PERK_ORDER.filter((k) => plan.perks[k]).map((k) => (
          <li key={k} className="flex items-center gap-3 text-sm text-text/85">
            <span className="grid h-7 min-w-7 place-items-center rounded-full border border-line-strong px-1.5 text-xs font-bold text-lime" dir="ltr">
              {plan.perks[k]}×
            </span>
            {t.perks[k]}
          </li>
        ))}
        {plan.freezeDays > 0 && (
          <li className="flex items-center gap-3 text-sm text-text/85">
            <Snowflake className="h-7 w-7 shrink-0 rounded-full border border-line-strong p-1.5 text-lime" />
            {t.freeze(plan.freezeDays)}
          </li>
        )}
      </ul>

      <button
        type="button"
        onClick={() => setSubscribing(true)}
        className="relative mt-10 inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-lime px-8 text-base font-bold text-ink shadow-[0_0_40px_rgb(198_239_12/0.3)] transition hover:bg-lime-soft sm:w-auto"
      >
        {t.cta}
        <ArrowRight className="h-5 w-5 rtl:-scale-x-100" />
      </button>
      <SubscribeDialog open={subscribing} onClose={closeSubscribe} plan={plan} data={data} locale={locale} />
    </article>
  );
}

/** Every term side by side, so the jump in extras between terms is visible at a glance. */
function CompareTable({
  locale,
  plans,
  data,
  selected,
  onSelect,
}: {
  locale: Locale;
  plans: StorePlan[];
  data: SiteData;
  selected: string;
  onSelect: (id: string) => void;
}) {
  const t = DICTS[locale].plans;
  return (
    <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <p className="eyebrow">{t.compareTitle}</p>
      <ul className="mt-5 divide-y divide-line">
        {plans.map((p) => {
          const active = p.id === selected;
          const offer = planOffer(data, p.id);
          const price = offer ? offer.price : p.price;
          const save = savingPercent(offer ? p.price : p.listPrice, price);
          const extras = PERK_ORDER.reduce((n, k) => n + (p.perks[k] ?? 0), 0);
          return (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => onSelect(p.id)}
                className={`group flex w-full items-center gap-4 py-4 text-start transition-colors ${active ? "text-text" : "text-muted hover:text-text"}`}
              >
                <span className={`h-8 w-1 rounded-full transition-colors ${active ? "neon-line" : "bg-surface-3"}`} />
                <span className="flex-1">
                  <span className="block font-bold">{p.name[locale]}</span>
                  <span className="mt-0.5 block text-xs text-faint">
                    {extras > 0 ? t.extras(extras) : t.unlimited}
                    {p.freezeDays > 0 && ` · ${t.freeze(p.freezeDays)}`}
                  </span>
                </span>
                <span className="text-end">
                  <span dir="ltr" className={`display block text-3xl ${active ? "text-lime" : ""}`}>{formatEgp(price)}</span>
                  {save > 0 && <span className="block text-xs text-faint">{t.save(save)}</span>}
                </span>
                <ArrowRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function recommend([commit, spa, pt]: number[]): string {
  if (commit === 3) return spa === 2 || pt === 2 ? "vip" : "12m";
  if (commit === 2) return "6m";
  if (commit === 1) return spa === 2 ? "6m" : "3m";
  // Just trying it: a month, unless the extras matter, when 3 months is the
  // first term that includes any spa or PT at all.
  return spa > 0 || pt > 0 ? "3m" : "1m";
}

const RECOMMEND_MONTHS: Record<string, number> = { "1m": 1, "3m": 3, "6m": 6, "12m": 12, vip: 12 };

/** The recommended plan if it's on the site, otherwise the one closest to it in length. */
function pickPlan(id: string, plans: StorePlan[]): StorePlan | undefined {
  const exact = plans.find((p) => p.id === id);
  if (exact) return exact;
  const months = RECOMMEND_MONTHS[id] ?? 1;
  return [...plans].sort((a, b) => Math.abs(a.months - months) - Math.abs(b.months - months))[0];
}

function PlanFinder({ locale, plans, onPick }: { locale: Locale; plans: StorePlan[]; onPick: (id: string) => void }) {
  const t = DICTS[locale].plans;
  const [answers, setAnswers] = useState<number[]>([]);
  const step = answers.length;
  const done = step === t.finder.questions.length;
  const result = done ? pickPlan(recommend(answers), plans) : undefined;

  return (
    <div className="mt-10 rounded-3xl border border-lime/30 bg-surface p-6 sm:p-8" style={{ animation: "rise 0.5s var(--ease-out-expo) both" }}>
      <div className="flex items-center justify-between gap-4">
        <p className="eyebrow">{t.finder.title}</p>
        <div className="flex items-center gap-1.5" aria-hidden>
          {t.finder.questions.map((_, i) => (
            <span key={i} className={`h-1.5 w-8 rounded-full ${i < step ? "bg-lime" : "bg-surface-3"}`} />
          ))}
        </div>
      </div>

      {!done ? (
        <div key={step} style={{ animation: "rise 0.45s var(--ease-out-expo) both" }}>
          <p className="display mt-6 text-3xl text-text sm:text-4xl">{t.finder.questions[step].q}</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {t.finder.questions[step].options.map((o, i) => (
              <button
                key={o}
                type="button"
                onClick={() => setAnswers([...answers, i])}
                className="rounded-full border border-line-strong px-5 py-3 text-sm font-semibold text-text transition hover:border-lime hover:bg-lime hover:text-ink"
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-6" style={{ animation: "rise 0.45s var(--ease-out-expo) both" }}>
          <div>
            <p className="text-muted">{t.finder.result}</p>
            <p className="display mt-1 text-5xl text-lime">{result?.name[locale]}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setAnswers([])}
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 text-sm font-semibold text-muted hover:text-text"
            >
              <RotateCcw className="h-4 w-4" /> {t.finder.restart}
            </button>
            <button
              type="button"
              onClick={() => result && onPick(result.id)}
              className="rounded-full bg-lime px-6 py-3 text-sm font-bold text-ink hover:bg-lime-soft"
            >
              {t.finder.show}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

