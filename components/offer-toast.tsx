"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { formatEgp } from "@/lib/data";
import { DICTS, pagePath, type Locale } from "@/lib/i18n";
import { formatDay, liveOffers, useSiteData } from "@/lib/site-store";

const DISMISSED = "u1-offer-dismissed";

/**
 * The newest live offer from the admin, as a card in the corner of every page.
 * Closing it hides that offer for the rest of the visit.
 */
export function OfferToast({ locale }: { locale: Locale }) {
  const t = DICTS[locale];
  const data = useSiteData();
  const offer = liveOffers(data).at(-1);
  const plan = offer?.planId ? data.plans.find((p) => p.id === offer.planId && p.visible) : undefined;
  const [shown, setShown] = useState(false);
  const [dismissed, setDismissed] = useState<string | null>(null);

  useEffect(() => {
    setDismissed(window.sessionStorage.getItem(DISMISSED));
    const id = window.setTimeout(() => setShown(true), 1200);
    return () => window.clearTimeout(id);
  }, []);

  if (!offer || dismissed === offer.id) return null;

  const close = () => {
    window.sessionStorage.setItem(DISMISSED, offer.id);
    setDismissed(offer.id);
  };

  return (
    <aside
      aria-label={t.offer.label}
      className={`fixed inset-x-3 bottom-3 z-40 mx-auto max-w-md rounded-3xl border border-lime/40 bg-ink/90 p-4 shadow-[0_20px_60px_rgb(0_0_0/0.6)] backdrop-blur-xl transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] sm:inset-x-auto sm:bottom-6 sm:start-6 sm:mx-0 sm:w-[24rem] sm:p-5 ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <div aria-hidden className="neon-line absolute inset-x-6 top-0 h-px" />
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lime text-ink">
          <Sparkles className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-lime">
            {t.offer.label}
            {offer.endsOn && <span className="ms-2 font-semibold normal-case tracking-normal text-muted">· {t.offer.ends(formatDay(offer.endsOn, locale))}</span>}
          </p>
          <p className="mt-1 font-bold leading-snug text-text">{offer.title[locale]}</p>
          {plan && offer.price > 0 && (
            <p className="mt-1 text-sm text-muted">
              {plan.name[locale]} ·{" "}
              <bdi className="font-bold text-lime">
                {formatEgp(offer.price)} {t.plans.currency}
              </bdi>{" "}
              <bdi className="line-through">{formatEgp(plan.price)}</bdi>
            </p>
          )}
          {plan && (
            <Link
              href={pagePath(locale, "memberships", `#plan-${plan.id}`)}
              onClick={close}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-lime hover:underline"
            >
              {t.offer.see}
              <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
            </Link>
          )}
        </div>
        <button
          type="button"
          onClick={close}
          aria-label={t.offer.close}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-3 hover:text-text"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
