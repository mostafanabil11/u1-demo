"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Snowflake } from "lucide-react";
import { formatEgp, PERK_ORDER } from "@/lib/data";
import { planOffer, savingPercent, useSiteData, visiblePlans } from "@/lib/site-store";
import { DICTS, pagePath, type Locale, type PageKey } from "@/lib/i18n";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

// The homepage is a short trailer for the site: each block here hands the
// visitor on to the page that has the detail.

const DOORS: { key: "training" | "spa" | "ladies" | "tour"; page: PageKey; hash: string; image: string }[] = [
  { key: "training", page: "personal-training", hash: "", image: "/media/stills/rack.webp" },
  { key: "spa", page: "club", hash: "#facilities", image: "/media/stills/jacuzzi.webp" },
  { key: "ladies", page: "ladies", hash: "", image: "/media/stills/ladies.webp" },
  { key: "tour", page: "club", hash: "#tour", image: "/media/stills/exterior.webp" },
];

/** "Inside U1": four photo cards, each opening the page about it. */
export function Doors({ locale }: { locale: Locale }) {
  const t = DICTS[locale].home.doors;
  return (
    <section className="relative bg-ink py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} />
        <ul className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {DOORS.map((d, i) => (
            <Reveal as="li" key={d.key} delay={i * 80}>
              <Link
                href={pagePath(locale, d.page, d.hash)}
                className="group relative block aspect-[3/4] overflow-hidden rounded-3xl border border-line bg-surface lg:aspect-[3/4.4]"
              >
                <img
                  src={d.image}
                  alt=""
                  loading="lazy"
                  width={720}
                  height={1280}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-105"
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                <span className="absolute end-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-ink/50 text-text backdrop-blur-md transition group-hover:border-lime group-hover:bg-lime group-hover:text-ink lg:end-4 lg:top-4">
                  <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                </span>
                <span className="absolute inset-x-0 bottom-0 p-4 lg:p-6">
                  <span className="display block text-2xl text-text sm:text-3xl">{t.items[d.key].title}</span>
                  <span className="mt-1 block text-xs leading-snug text-text/70 sm:text-sm">{t.items[d.key].body}</span>
                </span>
                <span
                  aria-hidden
                  className="neon-line absolute inset-x-6 top-0 h-px scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
                />
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PREVIEW = ["3m", "12m", "vip"];

/** Three plans side by side (swipeable on phones), each opening the full memberships page on that plan. */
export function PlansPreview({ locale }: { locale: Locale }) {
  const t = DICTS[locale];
  const h = t.home.plans;
  const p = t.plans;
  const data = useSiteData();
  const plans = visiblePlans(data);
  // The usual three if they're all on the site; otherwise the first three shown.
  const preview = PREVIEW.every((id) => plans.some((x) => x.id === id))
    ? PREVIEW.map((id) => plans.find((x) => x.id === id)!)
    : plans.slice(0, 3);
  return (
    <section className="relative overflow-hidden border-y border-line bg-surface py-24 lg:py-32">
      <div aria-hidden className="absolute -top-40 start-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-lime/10 blur-[120px] rtl:translate-x-1/2" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading eyebrow={h.eyebrow} title={h.title} body={h.body} />
          <Reveal>
            <Link
              href={pagePath(locale, "memberships")}
              className="hidden items-center gap-2 rounded-full border border-lime/50 px-5 py-3 text-sm font-bold text-lime transition hover:bg-lime hover:text-ink lg:inline-flex"
            >
              {h.compare}
              <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
            </Link>
          </Reveal>
        </div>

        <ul className="no-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0">
          {preview.map((plan, i) => {
            const id = plan.id;
            const offer = planOffer(data, id);
            const price = offer ? offer.price : plan.price;
            const was = offer ? plan.price : plan.listPrice;
            const save = savingPercent(was, price);
            const extras = PERK_ORDER.reduce((n, k) => n + (plan.perks[k] ?? 0), 0);
            const featured = i === 1;
            return (
              <Reveal as="li" key={id} delay={i * 90} className="w-[82%] shrink-0 snap-center md:w-auto">
                <Link
                  href={pagePath(locale, "memberships", `#plan-${id}`)}
                  className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border p-6 transition-colors sm:p-8 ${
                    featured ? "border-lime/50 bg-ink" : "border-line bg-ink/60 hover:border-line-strong"
                  }`}
                >
                  {featured && <div aria-hidden className="neon-line absolute inset-x-0 top-0 h-px" />}
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="display text-4xl text-text">{plan.name[locale]}</h3>
                    <span className="flex flex-col items-end gap-1.5">
                      {offer ? (
                        <span className="rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">{t.offer.label}</span>
                      ) : (
                        plan.bestValue && <span className="rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">{p.bestValue}</span>
                      )}
                      {save > 0 && (
                        <span className="rounded-full border border-lime/50 px-3 py-1 text-xs font-bold text-lime">{p.save(save)}</span>
                      )}
                    </span>
                  </div>

                  <div className="mt-8 flex items-end gap-3" dir="ltr">
                    <p className={`display text-7xl ${featured ? "neon-text text-lime" : "text-text"}`}>{formatEgp(price)}</p>
                    <div className="pb-2">
                      <p className="text-sm font-bold text-text">{p.currency}</p>
                      {save > 0 && <p className="text-sm text-faint line-through">{formatEgp(was)}</p>}
                    </div>
                  </div>
                  {plan.months > 1 && <p className="mt-1 text-sm text-muted">{p.perMonth(formatEgp(price / plan.months))}</p>}

                  <ul className="mt-6 space-y-2 border-t border-line pt-5 text-sm text-text/85">
                    <li>{p.unlimited}</li>
                    {extras > 0 && <li>{p.extras(extras)}</li>}
                    {plan.freezeDays > 0 && (
                      <li className="flex items-center gap-2">
                        <Snowflake className="h-4 w-4 text-lime" /> {p.freeze(plan.freezeDays)}
                      </li>
                    )}
                  </ul>

                  <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-bold text-lime">
                    {h.view}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>

        <Link
          href={pagePath(locale, "memberships")}
          className="mt-6 flex h-14 items-center justify-center gap-2 rounded-full border border-lime/50 text-base font-bold text-lime lg:hidden"
        >
          {h.compare}
          <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
        </Link>
      </div>
    </section>
  );
}
