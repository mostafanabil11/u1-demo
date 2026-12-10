// Opening hours for the two sections, and the "open now" maths.
//
// Times are minutes from midnight, Cairo time. A session that runs past
// midnight simply has an end above 1440 (e.g. 4 PM – 6 AM is [960, 1800]),
// so overnight hours need no special casing anywhere else.

export type Section = "men" | "ladies";
/** 0 = Sunday … 6 = Saturday, matching Date#getDay. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type Slot = [start: number, end: number];

const h = (hours: number) => hours * 60;

const MEN_LONG: Slot[] = [[h(16), h(24 + 6)]];
const MEN_SPLIT: Slot[] = [[h(7), h(13)], [h(21), h(24 + 6)]];
const LADIES_LONG: Slot[] = [[h(7), h(16)]];
const LADIES_SPLIT: Slot[] = [[h(13), h(21)]];

// Fri, Sat, Mon, Wed share one pattern; Sun, Tue, Thu the other.
const pattern = (a: Slot[], b: Slot[]): Record<Weekday, Slot[]> => ({
  0: b, 1: a, 2: b, 3: a, 4: b, 5: a, 6: a,
});

export type Schedule = Record<Section, Record<Weekday, Slot[]>>;

export const SCHEDULE: Schedule = {
  men: pattern(MEN_LONG, MEN_SPLIT),
  ladies: pattern(LADIES_LONG, LADIES_SPLIT),
};

/** Display order of the week, starting Saturday as Egyptian calendars do. */
export const WEEK_ORDER: Weekday[] = [6, 0, 1, 2, 3, 4, 5];

const WEEK = 7 * 1440;

/** The current weekday and minute of the day in Cairo, whatever the visitor's own time zone. */
export function cairoNow(date = new Date()): { day: Weekday; minute: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Cairo",
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return {
    day: days.indexOf(get("weekday")) as Weekday,
    minute: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export interface SectionStatus {
  open: boolean;
  /** Minutes until the section closes (if open) or opens (if closed). */
  minutesUntilChange: number;
  /** Weekday and minute-of-day at which that change happens. */
  changeDay: Weekday;
  changeMinute: number;
}

export function sectionStatus(section: Section, now = cairoNow(), schedule: Schedule = SCHEDULE): SectionStatus | null {
  // Every slot laid out on a week-long line, with copies a week either side so
  // Saturday night's overnight session still covers early Sunday, and late on
  // Saturday the next opening (Sunday) can still be found.
  const slots: Slot[] = [];
  for (let d = 0; d < 7; d++) {
    for (const [s, e] of schedule[section][d as Weekday] ?? []) {
      for (const shift of [-WEEK, 0, WEEK]) {
        slots.push([d * 1440 + s + shift, d * 1440 + e + shift]);
      }
    }
  }
  slots.sort((a, b) => a[0] - b[0]);
  // No hours at all this week (everything set to closed in the admin).
  if (slots.length === 0) return null;

  const t = now.day * 1440 + now.minute;
  const current = slots.find(([s, e]) => t >= s && t < e);
  const target = current ? current[1] : slots.find(([s]) => s > t)![0];
  const norm = ((target % WEEK) + WEEK) % WEEK;
  return {
    open: Boolean(current),
    minutesUntilChange: target - t,
    changeDay: Math.floor(norm / 1440) as Weekday,
    changeMinute: norm % 1440,
  };
}

export function formatClock(minute: number, locale: "en" | "ar"): string {
  const d = new Date(Date.UTC(2026, 0, 4, Math.floor((minute % 1440) / 60), minute % 60));
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(d);
}

export function weekdayName(day: Weekday, locale: "en" | "ar", style: "long" | "short" = "long"): string {
  // 2026-01-04 was a Sunday.
  const d = new Date(Date.UTC(2026, 0, 4 + day, 12));
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", { weekday: style, timeZone: "UTC" }).format(d);
}
