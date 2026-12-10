"use client";

/**
 * Subscription requests made on the website, and the numbers the dashboard
 * shows about them.
 *
 * Demo stage: everything lives in this browser's localStorage, like the rest
 * of the admin. The shapes here are the contract for the backend later: one
 * `subscriptions` row per request (see PLAN.md, "Subscriptions"), plus a
 * light `events` log for the funnel. Swap `read`/`write` for API calls and
 * the screens stay as they are.
 *
 * Life of a request:
 *   1. A visitor picks a plan, fills in name, phone, section and start date,
 *      and taps Subscribe → a `pending` request is saved with a short
 *      reference (U1-7KQ2) and WhatsApp opens with that reference filled in.
 *   2. Staff talk to them on WhatsApp. Once the money is received, they
 *      confirm it in the admin → `paid` (amount and note kept).
 *      Or they decline it (no reply, duplicate…) → `declined`.
 *   3. A paid membership runs from its start date for the plan's months.
 */

import { useSyncExternalStore } from "react";
import type { Locale } from "./i18n";
import { cairoDate, type Bilingual, type StorePlan } from "./site-store";

export type SubStatus = "pending" | "paid" | "declined";
export type DeclineReason = "noReply" | "changedMind" | "duplicate" | "other";
export type GymSection = "men" | "ladies";

export interface Subscription {
  id: string;
  /** Short code the visitor and staff both see, e.g. "U1-7KQ2". */
  ref: string;
  createdAt: string; // ISO time
  /** Language the visitor used, so staff can reply in it. */
  locale: Locale;
  name: string;
  /** Egyptian mobile, stored as 11 digits: 01xxxxxxxxx. */
  phone: string;
  section: GymSection;
  /** Requested first day, YYYY-MM-DD. */
  startOn: string;
  // The plan as it was when they asked; later price edits don't change it.
  planId: string;
  planName: Bilingual;
  months: number;
  /** What they were quoted (the offer price when an offer was on). */
  price: number;
  regularPrice: number;
  offerTitle: Bilingual | null;
  status: SubStatus;
  /** True once the Subscribe tap sent them on to WhatsApp. */
  whatsappOpened: boolean;
  paidAt?: string;
  paidAmount?: number;
  payNote?: string;
  declinedAt?: string;
  declineReason?: DeclineReason;
  declineNote?: string;
  /** Made-up preview data from "Load sample requests". */
  sample?: boolean;
}

interface SubsState {
  subs: Subscription[];
  /** Times the subscribe form was opened: the top of the funnel. */
  formOpens: string[];
}

const EMPTY: SubsState = { subs: [], formOpens: [] };
const KEY = "u1-demo-subs-v1";
const EVENT = "u1-subs";

let cachedRaw: string | null | undefined;
let cached: SubsState = EMPTY;

function read(): SubsState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    // Storage blocked: behave as empty.
  }
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    cached = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<SubsState>) } : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function write(next: SubsState) {
  window.localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  // `storage` fires in other tabs: a request sent on the site appears in an open admin tab.
  const onStorage = (e: StorageEvent) => e.key === KEY && onChange();
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, onChange);
  };
}

export function useSubs(): SubsState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

const update = (fn: (s: SubsState) => SubsState) => write(fn(read()));
const patch = (id: string, changes: Partial<Subscription>) =>
  update((s) => ({ ...s, subs: s.subs.map((x) => (x.id === id ? { ...x, ...changes } : x)) }));

// ——— Visitor side ———————————————————————————————————————————————

const REF_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L

function newRef(taken: Set<string>): string {
  for (;;) {
    let code = "U1-";
    for (let i = 0; i < 4; i++) code += REF_CHARS[Math.floor(Math.random() * REF_CHARS.length)];
    if (!taken.has(code)) return code;
  }
}

/** 01xxxxxxxxx from what people type: spaces, dashes, +20 or 0020 in front. */
export function normalizePhone(input: string): string | null {
  let d = input.replace(/[^\d]/g, "");
  if (d.startsWith("0020")) d = d.slice(2);
  if (d.startsWith("20") && d.length === 12) d = "0" + d.slice(2);
  return /^01[0125]\d{8}$/.test(d) ? d : null;
}

/** 010 1234 5678 */
export function formatPhone(phone: string): string {
  return phone.length === 11 ? `${phone.slice(0, 3)} ${phone.slice(3, 7)} ${phone.slice(7)}` : phone;
}

/** wa.me link to the member's own WhatsApp (international form, no leading 0). */
export function memberWaHref(phone: string): string {
  return `https://wa.me/20${phone.replace(/^0/, "")}`;
}

export function trackFormOpen() {
  update((s) => ({ ...s, formOpens: [...s.formOpens, new Date().toISOString()] }));
}

export type NewRequest = Pick<
  Subscription,
  "locale" | "name" | "phone" | "section" | "startOn" | "planId" | "planName" | "months" | "price" | "regularPrice" | "offerTitle"
>;

export function addSubscription(input: NewRequest): Subscription {
  const s = read();
  const sub: Subscription = {
    ...input,
    id: `sub-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    ref: newRef(new Set(s.subs.map((x) => x.ref))),
    createdAt: new Date().toISOString(),
    status: "pending",
    whatsappOpened: true,
  };
  write({ ...s, subs: [...s.subs, sub] });
  return sub;
}

// ——— Staff side ————————————————————————————————————————————————

export function markPaid(id: string, amount: number, note: string) {
  patch(id, { status: "paid", paidAt: new Date().toISOString(), paidAmount: amount, payNote: note.trim() || undefined });
}

export function declineSub(id: string, reason: DeclineReason, note: string) {
  patch(id, { status: "declined", declinedAt: new Date().toISOString(), declineReason: reason, declineNote: note.trim() || undefined });
}

export function reopenSub(id: string) {
  patch(id, {
    status: "pending",
    paidAt: undefined,
    paidAmount: undefined,
    payNote: undefined,
    declinedAt: undefined,
    declineReason: undefined,
    declineNote: undefined,
  });
}

/**
 * Demo only: the first time the admin opens in a browser, fill it with sample
 * requests so the dashboard has something to show. Runs once: after "Remove
 * sample requests" the list stays empty until "Reset demo data".
 */
export function seedSamplesOnce(plans: StorePlan[]) {
  try {
    if (window.localStorage.getItem(KEY) !== null) return;
  } catch {
    return;
  }
  loadSamples(plans);
}

export function clearSubs() {
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function removeSamples() {
  update((s) => ({ subs: s.subs.filter((x) => !x.sample), formOpens: s.formOpens.filter((t) => !t.endsWith("#")) }));
}

// ——— Dates ———————————————————————————————————————————————————————

const DAY = 864e5;

/** "2026-12-09" plus n days. */
export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d) + n * DAY).toISOString().slice(0, 10);
}

export function addMonths(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1 + n, d));
  return date.toISOString().slice(0, 10);
}

/** For a paid request: the last day of the membership, and whether it is running today. */
export function membershipWindow(sub: Subscription, today = cairoDate()) {
  const endsOn = addDays(addMonths(sub.startOn, Math.max(sub.months, 1)), -1);
  return { endsOn, upcoming: sub.startOn > today, active: sub.startOn <= today && today <= endsOn, ended: endsOn < today };
}

/** "3 min ago", "2 days ago", in the admin's language. */
export function timeAgo(iso: string, locale: Locale, now = Date.now()): string {
  const s = Math.round((new Date(iso).getTime() - now) / 1000);
  const rtf = new Intl.RelativeTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en", { numeric: "auto" });
  const abs = Math.abs(s);
  if (abs < 60) return rtf.format(0, "second");
  if (abs < 3600) return rtf.format(Math.round(s / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(s / 3600), "hour");
  if (abs < 86400 * 30) return rtf.format(Math.round(s / 86400), "day");
  return rtf.format(Math.round(s / (86400 * 30)), "month");
}

// ——— Analytics ——————————————————————————————————————————————————

export type Period = 7 | 30 | 90;

export interface Bucket {
  /** First day of the bucket, YYYY-MM-DD (Cairo). */
  from: string;
  to: string;
  paid: number;
  pending: number;
  declined: number;
}

export interface PlanRow {
  planId: string;
  name: Bilingual;
  requests: number;
  paid: number;
  revenue: number;
}

export interface Analytics {
  requests: number;
  paid: number;
  pending: number;
  declined: number;
  /** Paid out of requests already decided (paid + declined), 0–1. null when none decided yet. */
  paidRate: number | null;
  revenue: number;
  prev: { requests: number; revenue: number };
  /** Median hours from request to paid. null with no paid requests. */
  medianHoursToPay: number | null;
  formOpens: number;
  buckets: Bucket[];
  byPlan: PlanRow[];
  sections: Record<GymSection, number>;
  withOffer: number;
}

const dayOf = (iso: string) => cairoDate(new Date(iso));

/** The numbers for the last `days` days (today included), with the period before for comparison. */
export function analyticsFor(state: SubsState, days: Period, now = new Date()): Analytics {
  const today = cairoDate(now);
  const from = addDays(today, -(days - 1));
  const prevFrom = addDays(from, -days);
  const inRange = (iso: string, a: string, b: string) => {
    const d = dayOf(iso);
    return d >= a && d <= b;
  };

  const subs = state.subs.filter((s) => inRange(s.createdAt, from, today));
  const prevSubs = state.subs.filter((s) => inRange(s.createdAt, prevFrom, addDays(from, -1)));
  const count = (st: SubStatus, list = subs) => list.filter((s) => s.status === st).length;
  const revenueOf = (list: Subscription[]) => list.reduce((n, s) => n + (s.status === "paid" ? (s.paidAmount ?? s.price) : 0), 0);

  const paid = count("paid");
  const declined = count("declined");

  const hours = subs
    .filter((s) => s.status === "paid" && s.paidAt)
    .map((s) => (new Date(s.paidAt!).getTime() - new Date(s.createdAt).getTime()) / 36e5)
    .sort((a, b) => a - b);
  const median = hours.length ? (hours.length % 2 ? hours[(hours.length - 1) / 2] : (hours[hours.length / 2 - 1] + hours[hours.length / 2]) / 2) : null;

  // Daily bars up to a month; weekly for 90 days.
  const step = days === 90 ? 7 : 1;
  const buckets: Bucket[] = [];
  for (let start = from; start <= today; start = addDays(start, step)) {
    const end = addDays(start, step - 1) > today ? today : addDays(start, step - 1);
    const inBucket = subs.filter((s) => inRange(s.createdAt, start, end));
    buckets.push({ from: start, to: end, paid: count("paid", inBucket), pending: count("pending", inBucket), declined: count("declined", inBucket) });
  }

  const plans = new Map<string, PlanRow>();
  for (const s of subs) {
    const row = plans.get(s.planId) ?? { planId: s.planId, name: s.planName, requests: 0, paid: 0, revenue: 0 };
    row.requests++;
    if (s.status === "paid") {
      row.paid++;
      row.revenue += s.paidAmount ?? s.price;
    }
    plans.set(s.planId, row);
  }

  return {
    requests: subs.length,
    paid,
    pending: count("pending"),
    declined,
    paidRate: paid + declined ? paid / (paid + declined) : null,
    revenue: revenueOf(subs),
    prev: { requests: prevSubs.length, revenue: revenueOf(prevSubs) },
    medianHoursToPay: median,
    formOpens: state.formOpens.filter((t) => inRange(t.replace(/#$/, ""), from, today)).length,
    buckets,
    byPlan: [...plans.values()].sort((a, b) => b.requests - a.requests),
    sections: { men: subs.filter((s) => s.section === "men").length, ladies: subs.filter((s) => s.section === "ladies").length },
    withOffer: subs.filter((s) => s.offerTitle).length,
  };
}

// ——— Sample data, for previewing the dashboard ——————————————————

const SAMPLE_NAMES = [
  "Ahmed Mostafa", "محمد السيد", "Omar Khaled", "يوسف عبد الله", "Mariam Hassan", "Nour Adel", "سارة محمود",
  "Karim Fathy", "Hana Samir", "عمر حسن", "Mahmoud Ali", "فاطمة أحمد", "Youssef Tarek", "Salma Ibrahim",
  "Ali Hamdy", "منة الله سعيد", "Mostafa Gamal", "Laila Nabil", "خالد عمرو", "Ziad Ashraf",
];

/** Adds made-up requests over the last 90 days, marked `sample`, so the dashboard has something to show. */
export function loadSamples(plans: StorePlan[]) {
  const usable = plans.filter((p) => p.visible && p.price > 0);
  if (!usable.length) return;
  // Shorter plans are asked for more often.
  const weights = usable.map((p) => 1 / Math.sqrt(Math.max(p.months, 1)));
  const pickPlan = () => {
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < usable.length; i++) if ((r -= weights[i]) <= 0) return usable[i];
    return usable[0];
  };
  const state = read();
  const taken = new Set(state.subs.map((s) => s.ref));
  const subs: Subscription[] = [];
  const opens: string[] = [];
  const now = Date.now();

  for (let i = 0; i < 80; i++) {
    // The first few are fresh requests from the last day and a half, still
    // waiting, so the demo always has something to confirm. After that, more
    // recent days are busier.
    const fresh = i < 6;
    const ageDays = fresh ? 0 : Math.floor(Math.pow(Math.random(), 1.4) * 90);
    const created = new Date(now - (fresh ? (0.3 + i * 6 + Math.random() * 4) * 36e5 : ageDays * DAY + Math.random() * 10 * 36e5));
    const plan = pickPlan();
    const name = SAMPLE_NAMES[Math.floor(Math.random() * SAMPLE_NAMES.length)];
    const ar = /[؀-ۿ]/.test(name);
    const ladies = /Mariam|Nour|سارة|Hana|فاطمة|Salma|منة|Laila/.test(name);
    const roll = Math.random();
    // Recent requests are more likely still waiting.
    const status: SubStatus = fresh
      ? "pending"
      : ageDays < 2
        ? roll < 0.5 ? "pending" : "paid"
        : roll < 0.74 ? "paid" : roll < 0.88 ? "declined" : ageDays < 8 ? "pending" : "declined";
    const decided = new Date(created.getTime() + (2 + Math.random() * 40) * 36e5).toISOString();
    const startOn = addDays(cairoDate(created), Math.floor(Math.random() * 5));
    const ref = newRef(taken);
    taken.add(ref);
    subs.push({
      id: `sample-${i}-${created.getTime().toString(36)}`,
      ref,
      createdAt: created.toISOString(),
      locale: ar ? "ar" : "en",
      name,
      phone: `01${["0", "1", "2", "5"][i % 4]}${String(Math.floor(10000000 + Math.random() * 89999999))}`,
      section: ladies ? "ladies" : "men",
      startOn,
      planId: plan.id,
      planName: plan.name,
      months: plan.months,
      price: plan.price,
      regularPrice: plan.price,
      offerTitle: null,
      status,
      whatsappOpened: Math.random() > 0.06,
      ...(status === "paid" && { paidAt: decided, paidAmount: plan.price }),
      ...(status === "declined" && {
        declinedAt: decided,
        declineReason: (["noReply", "noReply", "changedMind", "duplicate"] as DeclineReason[])[Math.floor(Math.random() * 4)],
      }),
      sample: true,
    });
    // Two or three people open the form for every request sent. The trailing # marks them as sample.
    const extra = 1 + Math.round(Math.random() * 2);
    for (let k = 0; k < extra; k++) opens.push(new Date(created.getTime() - Math.random() * 6 * 36e5).toISOString() + "#");
    opens.push(created.toISOString() + "#");
  }
  subs.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  write({ subs: [...state.subs, ...subs], formOpens: [...state.formOpens, ...opens] });
}
