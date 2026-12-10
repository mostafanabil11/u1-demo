"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Plus } from "lucide-react";
import { ADMIN_DICTS } from "@/lib/admin-i18n";
import { formatEgp, type PtMode, type PtPackage } from "@/lib/data";
import { pagePath } from "@/lib/i18n";
import { saveSiteData, useSiteData } from "@/lib/site-store";
import type { ScreenProps } from "./admin-app";
import { DeleteButton, Drawer, Field, GhostButton, MoneyInput, PrimaryButton, ScreenHeader, useToast } from "./ui";

const MODES: PtMode[] = ["solo", "duo", "trio"];

const blankPackage = (): PtPackage => ({ sessions: 0, validity: { unit: "month", value: 1 }, price: { solo: 0, duo: 0, trio: 0 } });

export function PtScreen({ locale, startNew, onStarted }: ScreenProps) {
  const a = ADMIN_DICTS[locale];
  const t = a.pt;
  const data = useSiteData();
  const toast = useToast();
  const [draft, setDraft] = useState<PtPackage | null>(null);
  // Index of the package being edited, or -1 for a new one.
  const [index, setIndex] = useState(-1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);

  const edit = (pkg: PtPackage, i: number) => {
    setDraft(structuredClone(pkg));
    setIndex(i);
    setErrors({});
    setOpen(true);
  };

  useEffect(() => {
    if (startNew) {
      edit(blankPackage(), -1);
      onStarted();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startNew]);

  const close = useCallback(() => setOpen(false), []);

  const save = () => {
    if (!draft) return;
    const e: Record<string, string> = {};
    if (!draft.sessions) e.sessions = a.required;
    else if (data.pt.some((p, i) => i !== index && p.sessions === draft.sessions)) e.sessions = t.duplicate;
    if (!draft.validity.value) e.validity = a.required;
    for (const m of MODES) if (!draft.price[m]) e[m] = a.required;
    setErrors(e);
    if (Object.keys(e).length) return;

    const pt = index === -1 ? [...data.pt, draft] : data.pt.map((p, i) => (i === index ? draft : p));
    saveSiteData({ ...data, pt: pt.sort((x, y) => x.sessions - y.sessions) });
    toast(a.saved);
    setOpen(false);
  };

  const remove = () => {
    saveSiteData({ ...data, pt: data.pt.filter((_, i) => i !== index) });
    toast(a.deleted);
    setOpen(false);
  };

  return (
    <div>
      <ScreenHeader
        title={t.title}
        sub={t.sub}
        action={
          <PrimaryButton onClick={() => edit(blankPackage(), -1)}>
            <Plus className="h-4 w-4" /> {t.add}
          </PrimaryButton>
        }
      />

      <div className="mt-10 overflow-hidden rounded-3xl border border-line bg-surface">
        {/* Column titles, on wider screens only */}
        <div className="hidden grid-cols-[1fr_repeat(3,7rem)] gap-4 border-b border-line px-6 py-3 text-xs font-bold uppercase tracking-wider text-faint sm:grid">
          <span>{t.sessions}</span>
          {MODES.map((m) => (
            <span key={m} className="text-end">
              {t.modes[m]}
            </span>
          ))}
        </div>
        <ul className="divide-y divide-line">
          {data.pt.map((pkg, i) => (
            <li key={pkg.sessions}>
              <button
                type="button"
                onClick={() => edit(pkg, i)}
                className="grid w-full grid-cols-3 items-center gap-x-4 gap-y-2 px-5 py-4 text-start transition hover:bg-surface-2 sm:grid-cols-[1fr_repeat(3,7rem)] sm:px-6"
              >
                <span className="col-span-3 sm:col-span-1">
                  <span className="block font-bold text-text">{t.sessionsN(pkg.sessions)}</span>
                  <span className="block text-xs text-faint">{t.validityText(pkg.validity)}</span>
                </span>
                {MODES.map((m) => (
                  <span key={m} className="sm:text-end">
                    <span className="block text-[0.7rem] font-semibold text-faint sm:hidden">{t.modes[m]}</span>
                    <span className="font-semibold tabular-nums text-text" dir="ltr">
                      {formatEgp(pkg.price[m])}
                    </span>
                  </span>
                ))}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Drawer
        open={open}
        title={index === -1 ? t.newTitle : t.editTitle}
        closeLabel={a.close}
        onClose={close}
        headerExtra={
          index !== -1 ? (
            <a
              href={pagePath(locale, "personal-training")}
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
            {index !== -1 ? <DeleteButton label={a.delete} confirmLabel={a.confirmDelete} onConfirm={remove} /> : <span />}
            <div className="flex gap-2">
              <GhostButton onClick={close}>{a.cancel}</GhostButton>
              <PrimaryButton onClick={save}>{a.save}</PrimaryButton>
            </div>
          </>
        }
      >
        {draft && (
          <>
            <Field label={t.sessions} error={errors.sessions}>
              {(id) => <MoneyInput id={id} value={draft.sessions} onChange={(sessions) => setDraft({ ...draft, sessions: Math.min(sessions, 200) })} />}
            </Field>
            <div>
              <Field label={t.validity} error={errors.validity}>
                {(id) => (
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <MoneyInput
                      id={id}
                      value={draft.validity.value}
                      onChange={(value) => setDraft({ ...draft, validity: { ...draft.validity, value: Math.min(value, 99) } })}
                    />
                    <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-ink p-1">
                      {(["day", "month"] as const).map((unit) => (
                        <button
                          key={unit}
                          type="button"
                          aria-pressed={draft.validity.unit === unit}
                          onClick={() => setDraft({ ...draft, validity: { ...draft.validity, unit } })}
                          className={`rounded-lg px-4 text-sm font-bold transition ${draft.validity.unit === unit ? "bg-lime text-ink" : "text-muted hover:text-text"}`}
                        >
                          {unit === "day" ? t.days : t.months}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </Field>
            </div>
            <div>
              <p className="text-sm font-semibold text-muted">{t.prices}</p>
              <div className="mt-2 grid gap-3">
                {MODES.map((m) => (
                  <Field key={m} label={t.modes[m]} error={errors[m]}>
                    {(id) => (
                      <MoneyInput id={id} value={draft.price[m]} onChange={(n) => setDraft({ ...draft, price: { ...draft.price, [m]: n } })} suffix={a.egp} />
                    )}
                  </Field>
                ))}
              </div>
            </div>
          </>
        )}
      </Drawer>
    </div>
  );
}
