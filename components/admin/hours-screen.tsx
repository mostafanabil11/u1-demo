"use client";

import { useCallback, useEffect, useState } from "react";
import { CopyCheck, Moon, Plus, Trash2 } from "lucide-react";
import { ADMIN_DICTS } from "@/lib/admin-i18n";
import { DICTS } from "@/lib/i18n";
import { cairoNow, formatClock, WEEK_ORDER, weekdayName, type Section, type Slot, type Weekday } from "@/lib/hours";
import { saveSiteData, useSiteData } from "@/lib/site-store";
import type { ScreenProps } from "./admin-app";
import { describeStatus, StatusDot, useLiveStatus } from "../open-now";
import { Drawer, GhostButton, inputClass, PrimaryButton, ScreenHeader, useToast } from "./ui";

const pad = (n: number) => String(n).padStart(2, "0");
/** Minutes from midnight (possibly past 1440) to "HH:MM". */
const toTime = (m: number) => `${pad(Math.floor((m % 1440) / 60))}:${pad(m % 60)}`;
const fromTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

/** What the time inputs hold: plain clock times. A close at or before the open runs past midnight. */
type DraftSlot = { open: string; close: string };

export function HoursScreen({ locale }: ScreenProps) {
  const a = ADMIN_DICTS[locale];
  const h = a.hours;
  const st = DICTS[locale].status;
  const data = useSiteData();
  const toast = useToast();
  const status = useLiveStatus();
  const [section, setSection] = useState<Section>("men");
  const [day, setDay] = useState<Weekday | null>(null);
  const [draft, setDraft] = useState<DraftSlot[]>([]);
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState<Weekday | null>(null);
  useEffect(() => setToday(cairoNow().day), []);

  const edit = (d: Weekday) => {
    setDay(d);
    setDraft((data.hours[section][d] ?? []).map(([s, e]) => ({ open: toTime(s), close: toTime(e) })));
    setOpen(true);
  };
  const close = useCallback(() => setOpen(false), []);

  const toSlots = (): Slot[] =>
    draft
      .map(({ open, close }) => {
        const s = fromTime(open);
        let e = fromTime(close);
        if (e <= s) e += 1440;
        return [s, e] as Slot;
      })
      .sort((x, y) => x[0] - y[0]);

  const write = (days: Weekday[]) => {
    const slots = toSlots();
    const sectionHours = { ...data.hours[section] };
    for (const d of days) sectionHours[d] = slots;
    saveSiteData({ ...data, hours: { ...data.hours, [section]: sectionHours } });
    toast(a.saved);
    setOpen(false);
  };

  const s = status?.[section];

  return (
    <div>
      <ScreenHeader title={h.title} sub={h.sub} />

      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" className="inline-flex rounded-full border border-line bg-surface p-1.5">
          {(["men", "ladies"] as Section[]).map((key) => (
            <button
              key={key}
              role="tab"
              type="button"
              aria-selected={section === key}
              onClick={() => setSection(key)}
              className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${section === key ? "bg-lime text-ink" : "text-muted hover:text-text"}`}
            >
              {h.sections[key]}
            </button>
          ))}
        </div>
        <p className="flex items-center gap-2.5 text-sm" aria-live="polite">
          {s ? (
            <>
              <StatusDot open={s.open} />
              <span className={`font-bold ${s.open ? "text-lime" : "text-text"}`}>{s.open ? st.open : st.closed}</span>
              <span className="text-muted">{describeStatus(s, locale)}</span>
            </>
          ) : (
            <span className="h-4 w-40 animate-pulse rounded bg-surface-3" />
          )}
        </p>
      </div>

      <ul className="mt-5 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface">
        {WEEK_ORDER.map((d) => {
          const slots = data.hours[section][d] ?? [];
          return (
            <li key={d}>
              <button type="button" onClick={() => edit(d)} className="flex w-full items-center gap-4 px-5 py-4 text-start transition hover:bg-surface-2 sm:px-6">
                <span className="flex flex-1 items-center gap-2.5 font-bold text-text">
                  {weekdayName(d, locale)}
                  {d === today && <span className="rounded-full bg-lime px-2 py-0.5 text-[0.7rem] font-bold text-ink">{DICTS[locale].hours.today}</span>}
                </span>
                {slots.length === 0 ? (
                  <span className="text-sm font-semibold text-faint">{h.closed}</span>
                ) : (
                  <span className="flex flex-col items-end gap-0.5 text-sm tabular-nums text-text/85 sm:flex-row sm:gap-4">
                    {slots.map(([start, end]) => (
                      <span key={start} className="inline-flex items-center gap-1.5">
                        <bdi>{formatClock(start, locale)}</bdi> – <bdi>{formatClock(end, locale)}</bdi>
                        {end > 1440 && <Moon className="h-3.5 w-3.5 text-faint" aria-label={h.overnight} />}
                      </span>
                    ))}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <Drawer
        open={open}
        title={day === null ? "" : h.editDay(weekdayName(day, locale))}
        closeLabel={a.close}
        onClose={close}
        footer={
          <>
            <span className="text-xs font-semibold text-faint">{h.sections[section]}</span>
            <div className="flex gap-2">
              <GhostButton onClick={close}>{a.cancel}</GhostButton>
              <PrimaryButton onClick={() => day !== null && write([day])}>{a.save}</PrimaryButton>
            </div>
          </>
        }
      >
        {draft.length === 0 && <p className="rounded-2xl border border-dashed border-line-strong px-4 py-6 text-center text-sm text-muted">{h.closedDay}</p>}
        {draft.map((slot, i) => {
          const overnight = fromTime(slot.close) <= fromTime(slot.open);
          return (
            <div key={i} className="rounded-2xl border border-line bg-ink p-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="min-w-0 text-sm font-semibold text-muted">
                  {h.opens}
                  <input
                    type="time"
                    dir="ltr"
                    value={slot.open}
                    onChange={(e) => setDraft(draft.map((x, j) => (j === i ? { ...x, open: e.target.value } : x)))}
                    className={`${inputClass} mt-2 min-w-0 px-3 [color-scheme:dark]`}
                  />
                </label>
                <label className="min-w-0 text-sm font-semibold text-muted">
                  {h.closes}
                  <input
                    type="time"
                    dir="ltr"
                    value={slot.close}
                    onChange={(e) => setDraft(draft.map((x, j) => (j === i ? { ...x, close: e.target.value } : x)))}
                    className={`${inputClass} mt-2 min-w-0 px-3 [color-scheme:dark]`}
                  />
                </label>
              </div>
              <div className="mt-3 flex min-h-8 items-center justify-between gap-3">
                {overnight ? (
                  <p className="inline-flex items-center gap-2 text-xs font-semibold text-lime">
                    <Moon className="h-3.5 w-3.5" /> {h.overnight}
                  </p>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => setDraft(draft.filter((_, j) => j !== i))}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-muted transition hover:bg-[#ff5a45]/10 hover:text-[#ff8a7a]"
                >
                  <Trash2 className="h-3.5 w-3.5" /> {h.removeSlot}
                </button>
              </div>
            </div>
          );
        })}
        <GhostButton onClick={() => setDraft([...draft, { open: "09:00", close: "17:00" }])} className="w-full border-dashed">
          <Plus className="h-4 w-4" /> {h.addSlot}
        </GhostButton>
        <button
          type="button"
          onClick={() => write(WEEK_ORDER)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-lime"
        >
          <CopyCheck className="h-4 w-4" /> {h.applyAll}
        </button>
      </Drawer>
    </div>
  );
}
