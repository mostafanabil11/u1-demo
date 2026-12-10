"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronDown, ExternalLink, Plus, Sparkles } from "lucide-react";
import { ADMIN_DICTS } from "@/lib/admin-i18n";
import { formatEgp } from "@/lib/data";
import { pagePath } from "@/lib/i18n";
import { cairoDate, formatDay, newId, offerState, saveSiteData, useSiteData, type Offer } from "@/lib/site-store";
import type { ScreenProps } from "./admin-app";
import { BilingualField, DeleteButton, Drawer, Field, GhostButton, inputClass, MoneyInput, PrimaryButton, ScreenHeader, Switch, SwitchRow, useToast } from "./ui";

/** Two weeks from today, as a sensible default end date. */
function inTwoWeeks(): string {
  return cairoDate(new Date(Date.now() + 14 * 864e5));
}

export function OffersScreen({ locale, startNew, onStarted }: ScreenProps) {
  const a = ADMIN_DICTS[locale];
  const o = a.offers;
  const data = useSiteData();
  const toast = useToast();
  const [draft, setDraft] = useState<Offer | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);

  const blank = (): Offer => {
    const plan = data.plans.find((p) => p.visible && p.bestValue) ?? data.plans.find((p) => p.visible);
    return { id: newId("offer"), title: { en: "", ar: "" }, planId: plan?.id ?? "", price: 0, endsOn: inTwoWeeks(), active: true };
  };

  const edit = (offer: Offer, fresh: boolean) => {
    setDraft(structuredClone(offer));
    setIsNew(fresh);
    setErrors({});
    setOpen(true);
  };

  useEffect(() => {
    if (startNew) {
      edit(blank(), true);
      onStarted();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startNew]);

  const close = useCallback(() => setOpen(false), []);
  const planOf = (id: string) => data.plans.find((p) => p.id === id);

  const save = () => {
    if (!draft) return;
    const e: Record<string, string> = {};
    if (!draft.title.en.trim()) e.titleEn = a.required;
    if (!draft.title.ar.trim()) e.titleAr = a.required;
    const plan = planOf(draft.planId);
    if (plan && draft.price >= plan.price) e.price = o.priceTooHigh;
    setErrors(e);
    if (Object.keys(e).length) return;

    const clean: Offer = { ...draft, title: { en: draft.title.en.trim(), ar: draft.title.ar.trim() }, price: plan ? draft.price : 0 };
    const offers = isNew ? [...data.offers, clean] : data.offers.map((x) => (x.id === clean.id ? clean : x));
    saveSiteData({ ...data, offers });
    toast(a.saved);
    setOpen(false);
  };

  const remove = () => {
    if (!draft) return;
    saveSiteData({ ...data, offers: data.offers.filter((x) => x.id !== draft.id) });
    toast(a.deleted);
    setOpen(false);
  };

  const setActive = (offer: Offer, active: boolean) => {
    saveSiteData({ ...data, offers: data.offers.map((x) => (x.id === offer.id ? { ...x, active } : x)) });
    toast(a.saved);
  };

  const draftPlan = draft ? planOf(draft.planId) : undefined;
  // Newest first.
  const list = [...data.offers].reverse();

  return (
    <div>
      <ScreenHeader
        title={o.title}
        sub={o.sub}
        action={
          data.offers.length > 0 && (
            <PrimaryButton onClick={() => edit(blank(), true)}>
              <Plus className="h-4 w-4" /> {o.add}
            </PrimaryButton>
          )
        }
      />

      {list.length === 0 ? (
        <div className="relative mt-10 overflow-hidden rounded-3xl border border-dashed border-line-strong bg-surface px-6 py-14 text-center">
          <div aria-hidden className="absolute -top-24 start-1/2 h-48 w-80 -translate-x-1/2 rounded-full bg-lime/10 blur-[80px] rtl:translate-x-1/2" />
          <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-full bg-lime text-ink">
            <Sparkles className="h-6 w-6" />
          </span>
          <h2 className="display relative mt-6 text-4xl text-text">{o.emptyTitle}</h2>
          <p className="relative mx-auto mt-3 max-w-md text-muted">{o.emptyBody}</p>
          <PrimaryButton onClick={() => edit(blank(), true)} className="relative mt-8">
            <Plus className="h-4 w-4" /> {o.add}
          </PrimaryButton>
        </div>
      ) : (
        <ul className="mt-10 space-y-3">
          {list.map((offer) => {
            const state = offerState(offer);
            const plan = planOf(offer.planId);
            return (
              <li
                key={offer.id}
                className={`relative flex items-center gap-4 rounded-3xl border bg-surface px-5 py-4 transition hover:border-line-strong sm:px-6 sm:py-5 ${
                  state === "live" ? "border-lime/30" : "border-line"
                }`}
              >
                {state === "live" && <div aria-hidden className="neon-line absolute inset-x-8 top-0 h-px" />}
                <button type="button" onClick={() => edit(offer, false)} className="absolute inset-0 rounded-3xl" aria-label={`${o.editTitle}: ${offer.title[locale]}`} />
                <div className={`pointer-events-none min-w-0 flex-1 ${state === "live" ? "" : "opacity-55"}`}>
                  <p className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold ${
                        state === "live" ? "bg-lime text-ink" : "border border-line-strong text-muted"
                      }`}
                    >
                      {o.states[state]}
                    </span>
                    <span className="text-xs text-faint">
                      {offer.endsOn && (state === "ended" ? o.ended : o.ends)(formatDay(offer.endsOn, locale))}
                    </span>
                  </p>
                  <p className="mt-1.5 truncate text-lg font-bold text-text">{offer.title[locale]}</p>
                  {plan && offer.price > 0 && (
                    <p className="mt-0.5 text-sm text-muted">
                      {plan.name[locale]} ·{" "}
                      <bdi className="font-bold text-lime">
                        {formatEgp(offer.price)} {a.egp}
                      </bdi>{" "}
                      <bdi className="text-faint line-through">{formatEgp(plan.price)}</bdi>
                    </p>
                  )}
                </div>
                <div className="relative z-10">
                  <Switch checked={offer.active} onChange={(v) => setActive(offer, v)} label={`${o.active}: ${offer.title[locale]}`} small />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Drawer
        open={open}
        title={isNew ? o.newTitle : o.editTitle}
        closeLabel={a.close}
        onClose={close}
        headerExtra={
          !isNew && draft ? (
            <a
              href={draftPlan ? pagePath(locale, "memberships", `#plan-${draftPlan.id}`) : pagePath(locale)}
              target="_blank"
              rel="noopener"
              aria-label={a.previewOnSite}
              title={a.previewOnSite}
              className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-muted transition hover:border-lime hover:text-lime"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : null
        }
        footer={
          <>
            {!isNew ? <DeleteButton label={a.delete} confirmLabel={a.confirmDelete} onConfirm={remove} /> : <span />}
            <div className="flex gap-2">
              <GhostButton onClick={close}>{a.cancel}</GhostButton>
              <PrimaryButton onClick={save}>{a.save}</PrimaryButton>
            </div>
          </>
        }
      >
        {draft && (
          <>
            <BilingualField
              labelEn={o.titleEn}
              labelAr={o.titleAr}
              value={draft.title}
              onChange={(title) => setDraft({ ...draft, title })}
              error={{ en: errors.titleEn, ar: errors.titleAr }}
              placeholders={{ en: o.titlePlaceholderEn, ar: o.titlePlaceholderAr }}
            />
            <Field label={o.plan}>
              {(id) => (
                <div className="relative">
                  <select
                    id={id}
                    value={draft.planId}
                    onChange={(e) => setDraft({ ...draft, planId: e.target.value })}
                    className={`${inputClass} appearance-none pe-10`}
                  >
                    <option value="">{o.noPlan}</option>
                    {data.plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name[locale]} · {formatEgp(p.price)} {a.egp}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                </div>
              )}
            </Field>
            {draftPlan && (
              <Field label={o.price} hint={o.priceHint} error={errors.price}>
                {(id) => (
                  <MoneyInput
                    id={id}
                    value={draft.price}
                    onChange={(price) => setDraft({ ...draft, price })}
                    suffix={a.egp}
                    placeholder={formatEgp(draftPlan.price)}
                  />
                )}
              </Field>
            )}
            <Field label={o.endsOn}>
              {(id) => (
                <input
                  id={id}
                  type="date"
                  dir="ltr"
                  value={draft.endsOn}
                  min={cairoDate()}
                  onChange={(e) => setDraft({ ...draft, endsOn: e.target.value })}
                  className={`${inputClass} [color-scheme:dark]`}
                />
              )}
            </Field>
            <SwitchRow label={o.active} checked={draft.active} onChange={(active) => setDraft({ ...draft, active })} />
          </>
        )}
      </Drawer>
    </div>
  );
}
