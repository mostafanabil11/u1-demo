"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Sparkles, X } from "lucide-react";
import { formatEgp } from "@/lib/data";
import { DICTS, type Locale } from "@/lib/i18n";
import { cairoDate, formatDay, planOffer, waHref, type SiteData, type StorePlan } from "@/lib/site-store";
import { addSubscription, formatPhone, normalizePhone, trackFormOpen, type GymSection, type Subscription } from "@/lib/subscriptions";
import { WhatsAppIcon } from "./brand-icons";

const input =
  "mt-2 block h-13 w-full rounded-2xl border border-line-strong bg-ink px-4 text-base text-text placeholder:text-faint transition focus:border-lime focus:outline-none focus:ring-4 focus:ring-lime/15 aria-[invalid=true]:border-[#ff8a7a]";

/**
 * The subscribe form for one plan. Sending it saves a request for the admin's
 * Subscriptions list and opens WhatsApp with the request filled in, so the
 * conversation with the team starts with everything they need.
 */
export function SubscribeDialog({
  open,
  onClose,
  plan,
  data,
  locale,
}: {
  open: boolean;
  onClose: () => void;
  plan: StorePlan;
  data: SiteData;
  locale: Locale;
}) {
  const t = DICTS[locale].subscribe;
  const id = useId();
  const firstField = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [section, setSection] = useState<GymSection>("men");
  const [start, setStart] = useState("");
  const [errors, setErrors] = useState<{ name?: boolean; phone?: boolean }>({});
  const [sent, setSent] = useState<{ sub: Subscription; href: string } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);

  const offer = planOffer(data, plan.id);
  const price = offer ? offer.price : plan.price;

  // Mount, then animate in; animate out, then unmount.
  useEffect(() => {
    if (open) {
      setMounted(true);
      setSent(null);
      setErrors({});
      setStart(cairoDate());
      trackFormOpen();
      const id = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const id = window.setTimeout(() => setMounted(false), 350);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    const focus = window.setTimeout(() => firstField.current?.focus({ preventScroll: true }), 60);
    return () => {
      document.documentElement.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focus);
    };
  }, [mounted, onClose]);

  if (!mounted) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim().replace(/\s+/g, " ");
    const cleanPhone = normalizePhone(phone);
    const next = { name: cleanName.length < 2, phone: !cleanPhone };
    setErrors(next);
    if (next.name || next.phone || !cleanPhone) return;

    const sub = addSubscription({
      locale,
      name: cleanName,
      phone: cleanPhone,
      section,
      startOn: start || cairoDate(),
      planId: plan.id,
      planName: plan.name,
      months: plan.months,
      price,
      regularPrice: plan.price,
      offerTitle: offer ? offer.title : null,
    });
    const href = waHref(
      data,
      t.message({
        ref: sub.ref,
        plan: offer ? `${plan.name[locale]} · ${offer.title[locale]}` : plan.name[locale],
        price: formatEgp(price),
        name: cleanName,
        phone: formatPhone(cleanPhone),
        section: t.sections[section],
        start: formatDay(sub.startOn, locale),
      }),
    );
    setSent({ sub, href });
    // Still inside the tap, so browsers allow the new tab.
    window.open(href, "_blank", "noopener");
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}>
      <button
        type="button"
        aria-label={t.close}
        onClick={onClose}
        className={`absolute inset-0 bg-ink/75 backdrop-blur-sm transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`}
      />
      <div
        className={`relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[2rem] border border-line-strong bg-surface shadow-[0_-20px_80px_rgb(0_0_0/0.6)] transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)] sm:rounded-[2rem] ${
          shown ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
        }`}
      >
        <div aria-hidden className="neon-line absolute inset-x-10 top-0 h-px" />
        <div className="flex items-center justify-between px-6 pt-6 sm:px-8">
          <h2 id={`${id}-title`} className="display text-3xl text-text">
            {sent ? t.doneTitle : t.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-muted transition hover:border-lime hover:text-lime"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {sent ? (
          <div className="overflow-y-auto px-6 pb-8 pt-6 text-center sm:px-8" aria-live="polite">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-lime text-ink shadow-[0_0_40px_rgb(198_239_12/0.35)]">
              <Check className="h-8 w-8" strokeWidth={3} />
            </span>
            <p className="display mt-6 text-5xl text-lime" dir="ltr">
              {sent.sub.ref}
            </p>
            <p className="mx-auto mt-3 max-w-sm text-muted">{t.doneBody(sent.sub.ref)}</p>
            <a
              href={sent.href}
              target="_blank"
              rel="noopener"
              className="mt-8 inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-lime px-8 text-base font-bold text-ink transition hover:bg-lime-soft"
            >
              <WhatsAppIcon className="h-5 w-5" />
              {t.openWhatsApp}
            </a>
            <p className="mt-3 text-xs text-faint">{t.notOpened}</p>
            <button type="button" onClick={onClose} className="mt-6 text-sm font-bold text-muted transition hover:text-text">
              {t.close}
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="flex min-h-0 flex-col">
            <div className="space-y-5 overflow-y-auto px-6 pb-6 pt-5 sm:px-8">
              {/* The plan, as it will be requested */}
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-lime/25 bg-lime/[0.06] px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-muted">{t.yourPlan}</p>
                  <p className="truncate font-bold text-text">
                    {plan.name[locale]} <span className="font-normal text-muted">· {t.perMonth(plan.months)}</span>
                  </p>
                  {offer && (
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-semibold text-lime">
                      <Sparkles className="h-3.5 w-3.5 shrink-0" /> {offer.title[locale]}
                    </p>
                  )}
                </div>
                <p className="shrink-0 text-end" dir="ltr">
                  <span className="display block text-3xl text-lime">{formatEgp(price)}</span>
                  <span className="text-xs font-bold text-muted">{DICTS[locale].plans.currency}</span>
                  {offer && <span className="ms-1.5 text-xs text-faint line-through">{formatEgp(plan.price)}</span>}
                </p>
              </div>

              <label className="block text-sm font-semibold text-muted">
                {t.name}
                <input
                  ref={firstField}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors({ ...errors, name: false });
                  }}
                  autoComplete="name"
                  placeholder={t.namePlaceholder}
                  aria-invalid={errors.name || undefined}
                  className={input}
                />
                {errors.name && <span className="mt-1.5 block text-xs text-[#ff8a7a]">{t.nameError}</span>}
              </label>

              <label className="block text-sm font-semibold text-muted">
                {t.phone}
                <input
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors({ ...errors, phone: false });
                  }}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  placeholder={t.phonePlaceholder}
                  aria-invalid={errors.phone || undefined}
                  className={`${input} rtl:text-end`}
                />
                {errors.phone && <span className="mt-1.5 block text-xs text-[#ff8a7a]">{t.phoneError}</span>}
              </label>

              <fieldset>
                <legend className="text-sm font-semibold text-muted">{t.section}</legend>
                <div className="mt-2 grid grid-cols-2 gap-2 rounded-2xl border border-line-strong bg-ink p-1.5">
                  {(["men", "ladies"] as GymSection[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={section === key}
                      onClick={() => setSection(key)}
                      className={`h-11 rounded-xl text-sm font-bold transition ${section === key ? "bg-lime text-ink" : "text-muted hover:text-text"}`}
                    >
                      {t.sections[key]}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="block text-sm font-semibold text-muted">
                {t.start}
                <input
                  type="date"
                  dir="ltr"
                  value={start}
                  min={cairoDate()}
                  onChange={(e) => setStart(e.target.value)}
                  className={`${input} [color-scheme:dark] rtl:text-end`}
                />
                <span className="mt-1.5 block text-xs font-normal text-faint">{t.startHint}</span>
              </label>
            </div>

            <div className="border-t border-line px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:px-8">
              <p className="text-xs leading-relaxed text-faint">{t.next}</p>
              <button
                type="submit"
                className="mt-3 inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-lime px-8 text-base font-bold text-ink shadow-[0_0_40px_rgb(198_239_12/0.3)] transition hover:bg-lime-soft"
              >
                <WhatsAppIcon className="h-5 w-5" />
                {t.submit}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
