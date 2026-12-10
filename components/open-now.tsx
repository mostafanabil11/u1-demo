"use client";

import { useEffect, useState } from "react";
import { cairoNow, formatClock, sectionStatus, weekdayName, type Schedule, type Section, type SectionStatus } from "@/lib/hours";
import { DICTS, type Locale } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-store";

/**
 * Live status for both sections, recomputed every 30 seconds.
 *
 * Starts as null and is only filled in after mounting: the server's clock and
 * the visitor's will disagree by however long the page took to arrive, and a
 * status rendered on the server would then mismatch on hydration.
 */
export function useLiveStatus(): Record<Section, SectionStatus> | null {
  const [status, setStatus] = useState<Record<Section, SectionStatus> | null>(null);
  const { hours } = useSiteData();
  useEffect(() => {
    const tick = () => {
      const now = cairoNow();
      setStatus({ men: statusOf("men", now, hours), ladies: statusOf("ladies", now, hours) });
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [hours]);
  return status;
}

/** A section with no hours at all reads as closed, with no opening time. */
function statusOf(section: Section, now: ReturnType<typeof cairoNow>, hours: Schedule): SectionStatus {
  return sectionStatus(section, now, hours) ?? { open: false, minutesUntilChange: Infinity, changeDay: 0, changeMinute: 0 };
}

export function describeStatus(s: SectionStatus, locale: Locale): string {
  const t = DICTS[locale].status;
  if (!Number.isFinite(s.minutesUntilChange)) return "";
  if (s.open) return t.until(formatClock(s.changeMinute, locale));
  if (s.minutesUntilChange < 12 * 60) {
    return t.opensIn(t.duration(Math.floor(s.minutesUntilChange / 60), s.minutesUntilChange % 60));
  }
  return t.opensAt(weekdayName(s.changeDay, locale), formatClock(s.changeMinute, locale));
}

export function StatusDot({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-block h-2 w-2 shrink-0 rounded-full ${open ? "animate-pulse-dot bg-lime" : "bg-faint"}`}
    />
  );
}

/** Two compact pills, one per section — used in the hero and the mobile menu. */
export function OpenNowPills({ locale, className = "" }: { locale: Locale; className?: string }) {
  const t = DICTS[locale].status;
  const status = useLiveStatus();
  return (
    <div className={`flex flex-wrap gap-2 ${className}`} aria-live="polite">
      {(["men", "ladies"] as const).map((section) => {
        const s = status?.[section];
        return (
          <div
            key={section}
            className="inline-flex min-h-10 items-center gap-2.5 rounded-full border border-line-strong bg-ink/50 px-4 py-2 text-sm backdrop-blur-md"
          >
            <StatusDot open={Boolean(s?.open)} />
            <span className="font-bold text-text">{t[section]}</span>
            <span className="text-muted">
              {s ? (
                <>
                  <span className={s.open ? "text-lime" : ""}>{s.open ? t.open : t.closed}</span>
                  {describeStatus(s, locale) && <span className="mx-1.5 text-faint">·</span>}
                  {describeStatus(s, locale)}
                </>
              ) : (
                <span className="inline-block h-3 w-28 animate-pulse rounded bg-surface-3 align-middle" />
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}
