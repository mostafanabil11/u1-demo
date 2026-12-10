"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus, Snowflake } from "lucide-react";
import { ADMIN_DICTS } from "@/lib/admin-i18n";
import { formatEgp, PERK_ORDER } from "@/lib/data";
import { pagePath } from "@/lib/i18n";
import { newId, planOffer, saveSiteData, useSiteData, type StorePlan } from "@/lib/site-store";
import type { ScreenProps } from "./admin-app";
import {
  BilingualField,
  DeleteButton,
  Drawer,
  Field,
  GhostButton,
  MoneyInput,
  PrimaryButton,
  ScreenHeader,
  Stepper,
  Switch,
  SwitchRow,
  useToast,
} from "./ui";

const FREEZES = [0, 7, 14, 30];

const blankPlan = (): StorePlan => ({
  id: newId("plan"),
  name: { en: "", ar: "" },
  months: 1,
  listPrice: 0,
  price: 0,
  perks: {},
  freezeDays: 0,
  bestValue: false,
  visible: true,
});

export function PlansScreen({ locale, startNew, onStarted }: ScreenProps) {
  const a = ADMIN_DICTS[locale];
  const p = a.plans;
  const data = useSiteData();
  const toast = useToast();
  const [draft, setDraft] = useState<StorePlan | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [position, setPosition] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);

  const edit = (plan: StorePlan, fresh: boolean) => {
    setDraft(structuredClone(plan));
    setIsNew(fresh);
    setPosition(fresh ? data.plans.length : data.plans.findIndex((x) => x.id === plan.id));
    setErrors({});
    setOpen(true);
  };

  useEffect(() => {
    if (startNew) {
      edit(blankPlan(), true);
      onStarted();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startNew]);

  const close = useCallback(() => setOpen(false), []);

  const save = () => {
    if (!draft) return;
    const e: Record<string, string> = {};
    if (!draft.name.en.trim()) e.nameEn = a.required;
    if (!draft.name.ar.trim()) e.nameAr = a.required;
    if (!draft.price) e.price = a.required;
    if (!draft.months) e.months = a.required;
    setErrors(e);
    if (Object.keys(e).length) return;

    const clean = { ...draft, name: { en: draft.name.en.trim(), ar: draft.name.ar.trim() } };
    const rest = data.plans.filter((x) => x.id !== clean.id);
    rest.splice(Math.min(position, rest.length), 0, clean);
    saveSiteData({ ...data, plans: rest });
    toast(a.saved);
    setOpen(false);
  };

  const remove = () => {
    if (!draft) return;
    saveSiteData({
      ...data,
      plans: data.plans.filter((x) => x.id !== draft.id),
      // Offers on a removed plan become plain announcements.
      offers: data.offers.map((o) => (o.planId === draft.id ? { ...o, planId: "", price: 0 } : o)),
    });
    toast(a.deleted);
    setOpen(false);
  };

  const setVisible = (plan: StorePlan, visible: boolean) => {
    saveSiteData({ ...data, plans: data.plans.map((x) => (x.id === plan.id ? { ...x, visible } : x)) });
    toast(a.saved);
  };

  const shown = data.plans.filter((x) => x.visible).length;

  return (
    <div>
      <ScreenHeader
        title={p.title}
        sub={p.sub(data.plans.length, shown)}
        action={
          <PrimaryButton onClick={() => edit(blankPlan(), true)}>
            <Plus className="h-4 w-4" /> {p.add}
          </PrimaryButton>
        }
      />

      <ul className="mt-10 space-y-3">
        {data.plans.map((plan) => {
          const offer = planOffer(data, plan.id);
          const extras = PERK_ORDER.reduce((n, k) => n + (plan.perks[k] ?? 0), 0);
          return (
            <li
              key={plan.id}
              className={`group relative flex items-center gap-4 rounded-3xl border bg-surface px-5 py-4 transition hover:border-line-strong sm:px-6 sm:py-5 ${
                plan.bestValue && plan.visible ? "border-lime/30" : "border-line"
              }`}
            >
              <button type="button" onClick={() => edit(plan, false)} className="absolute inset-0 rounded-3xl" aria-label={`${p.editTitle}: ${plan.name[locale]}`} />
              <div className={`pointer-events-none min-w-0 flex-1 ${plan.visible ? "" : "opacity-45"}`}>
                <p className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-bold text-text">{plan.name[locale] || "—"}</span>
                  {plan.bestValue && <span className="rounded-full bg-lime px-2.5 py-0.5 text-[0.7rem] font-bold text-ink">{p.bestValue}</span>}
                  {offer && <span className="rounded-full border border-lime/50 px-2.5 py-0.5 text-[0.7rem] font-bold text-lime">{p.onOffer}</span>}
                  {!plan.visible && <span className="rounded-full border border-line-strong px-2.5 py-0.5 text-[0.7rem] font-bold text-muted">{p.hidden}</span>}
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm text-faint">
                  {extras > 0 ? p.extras(extras) : p.unlimited}
                  {plan.freezeDays > 0 && (
                    <span className="inline-flex items-center gap-1">
                      · <Snowflake className="h-3.5 w-3.5" /> {p.freezeOptions[plan.freezeDays] ?? plan.freezeDays}
                    </span>
                  )}
                </p>
              </div>
              <div className={`pointer-events-none text-end ${plan.visible ? "" : "opacity-45"}`} dir="ltr">
                <p className={`display text-3xl sm:text-4xl ${offer ? "text-lime" : "text-text"}`}>{formatEgp(offer ? offer.price : plan.price)}</p>
                <p className="text-xs text-faint">
                  {offer ? <span className="line-through">{formatEgp(plan.price)}</span> : a.egp}
                </p>
              </div>
              <div className="relative z-10">
                <Switch checked={plan.visible} onChange={(v) => setVisible(plan, v)} label={`${p.visible}: ${plan.name[locale]}`} small />
              </div>
            </li>
          );
        })}
      </ul>

      <Drawer
        open={open}
        title={isNew ? p.newTitle : p.editTitle}
        closeLabel={a.close}
        onClose={close}
        headerExtra={
          !isNew && draft ? (
            <a
              href={pagePath(locale, "memberships", `#plan-${draft.id}`)}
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
              labelEn={p.nameEn}
              labelAr={p.nameAr}
              value={draft.name}
              onChange={(name) => setDraft({ ...draft, name })}
              error={{ en: errors.nameEn, ar: errors.nameAr }}
              placeholders={{ en: "3 Months", ar: "3 شهور" }}
            />
            <div className="grid grid-cols-2 gap-4">
              <Field label={p.price} error={errors.price}>
                {(id) => <MoneyInput id={id} value={draft.price} onChange={(price) => setDraft({ ...draft, price })} suffix={a.egp} />}
              </Field>
              <Field label={p.months} error={errors.months}>
                {(id) => <MoneyInput id={id} value={draft.months} onChange={(months) => setDraft({ ...draft, months: Math.min(months, 60) })} />}
              </Field>
            </div>
            <Field label={p.listPrice} hint={p.listPriceHint}>
              {(id) => <MoneyInput id={id} value={draft.listPrice} onChange={(listPrice) => setDraft({ ...draft, listPrice })} suffix={a.egp} />}
            </Field>

            <div>
              <p className="text-sm font-semibold text-muted">{p.included}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {PERK_ORDER.map((k) => (
                  <Stepper
                    key={k}
                    label={p.perks[k]}
                    value={draft.perks[k] ?? 0}
                    onChange={(n) => setDraft({ ...draft, perks: { ...draft.perks, [k]: n || undefined } })}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-muted">{p.freeze}</p>
              <div className="mt-2 grid grid-cols-4 gap-1 rounded-2xl border border-line bg-ink p-1">
                {FREEZES.map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={draft.freezeDays === d}
                    onClick={() => setDraft({ ...draft, freezeDays: d })}
                    className={`h-10 rounded-xl text-sm font-bold transition ${draft.freezeDays === d ? "bg-lime text-ink" : "text-muted hover:text-text"}`}
                  >
                    {p.freezeOptions[d]}
                  </button>
                ))}
              </div>
            </div>

            <SwitchRow label={p.showBestValue} checked={draft.bestValue} onChange={(bestValue) => setDraft({ ...draft, bestValue })} />
            <SwitchRow label={p.visible} checked={draft.visible} onChange={(visible) => setDraft({ ...draft, visible })} />

            {!isNew && data.plans.length > 1 && (
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-ink px-4 py-2.5">
                <span className="text-sm font-semibold text-text">
                  {p.position} <span className="ms-1 tabular-nums text-faint">{position + 1} / {data.plans.length}</span>
                </span>
                <span className="flex gap-1">
                  <button
                    type="button"
                    aria-label={p.moveUp}
                    disabled={position === 0}
                    onClick={() => setPosition(position - 1)}
                    className="grid h-9 w-9 place-items-center rounded-full border border-line-strong text-muted transition hover:border-lime hover:text-lime disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={p.moveDown}
                    disabled={position >= data.plans.length - 1}
                    onClick={() => setPosition(position + 1)}
                    className="grid h-9 w-9 place-items-center rounded-full border border-line-strong text-muted transition hover:border-lime hover:text-lime disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </span>
              </div>
            )}
          </>
        )}
      </Drawer>
    </div>
  );
}
