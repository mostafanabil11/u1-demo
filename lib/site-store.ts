// Everything the admin dashboard can change, and the hook the site reads it with.
//
// For the demo there is no backend: the data lives in the visitor's browser
// (localStorage). The server always renders the defaults below, and the
// browser swaps in the saved version right after loading. When the database
// arrives, only this file changes: the admin screens and the site keep
// calling useSiteData() and saveSiteData().

import { useSyncExternalStore } from "react";
import { CONTACT, PLANS, PT_PACKAGES, type PerkKey, type PtPackage } from "./data";
import { DICTS, type Locale } from "./i18n";
import { SCHEDULE, type Schedule } from "./hours";

export type Bilingual = Record<Locale, string>;

export interface StorePlan {
  id: string;
  name: Bilingual;
  months: number;
  /** The "was" price. 0 or anything not above `price` shows no discount. */
  listPrice: number;
  price: number;
  perks: Partial<Record<PerkKey, number>>;
  freezeDays: number;
  /** Shows the "Best value" badge. */
  bestValue: boolean;
  /** Hidden plans stay in the admin but disappear from the site. */
  visible: boolean;
}

export interface Offer {
  id: string;
  title: Bilingual;
  /** The plan it discounts, or "" for a general announcement. */
  planId: string;
  /** Offer price for that plan. 0 means no special price. */
  price: number;
  /** Last day of the offer, YYYY-MM-DD. */
  endsOn: string;
  active: boolean;
}

export interface SiteContent {
  heroLine1: Bilingual;
  heroLine2: Bilingual;
  heroBody: Bilingual;
  address: Bilingual;
  /** As shown, e.g. "+20 10 2059 8691". */
  phone: string;
  /** International digits only, e.g. "201020598691". */
  whatsapp: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  maps: string;
}

export interface SiteData {
  plans: StorePlan[];
  offers: Offer[];
  pt: PtPackage[];
  hours: Schedule;
  content: SiteContent;
}

const both = (pick: (l: (typeof DICTS)["en"]) => string): Bilingual => ({ en: pick(DICTS.en), ar: pick(DICTS.ar) });

export const DEFAULT_DATA: SiteData = {
  plans: PLANS.map((p) => ({
    id: p.id,
    name: both((d) => d.plans.names[p.id]),
    months: p.months,
    listPrice: p.listPrice,
    price: p.price,
    perks: { ...p.perks },
    freezeDays: p.freezeDays,
    bestValue: Boolean(p.vip),
    visible: true,
  })),
  offers: [],
  pt: PT_PACKAGES.map((p) => ({ ...p, validity: { ...p.validity }, price: { ...p.price } })),
  hours: SCHEDULE,
  content: {
    heroLine1: both((d) => d.hero.line1),
    heroLine2: both((d) => d.hero.line2),
    heroBody: both((d) => d.hero.body),
    address: both((d) => d.visit.address),
    phone: CONTACT.phoneDisplay,
    whatsapp: CONTACT.whatsapp,
    instagram: CONTACT.instagram,
    facebook: CONTACT.facebook,
    tiktok: CONTACT.tiktok,
    maps: CONTACT.maps,
  },
};

const KEY = "u1-demo-site-v1";
const EVENT = "u1-site-data";

let cachedRaw: string | null | undefined;
let cached: SiteData = DEFAULT_DATA;

// Content saved from the admin before the contact switch still holds the gym's
// own number; point it at the current default so no demo message reaches U1.
const GYM_DIGITS = "201066685878";
function withoutGymNumber(data: SiteData): SiteData {
  const c = data.content;
  const isGym = (v: string) => v.replace(/\D/g, "").replace(/^0/, "20") === GYM_DIGITS;
  if (!isGym(c.whatsapp) && !isGym(c.phone)) return data;
  return {
    ...data,
    content: {
      ...c,
      whatsapp: isGym(c.whatsapp) ? CONTACT.whatsapp : c.whatsapp,
      phone: isGym(c.phone) ? CONTACT.phoneDisplay : c.phone,
    },
  };
}

function read(): SiteData {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    // Private mode or storage blocked: fall back to the defaults.
  }
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    cached = raw ? withoutGymNumber({ ...DEFAULT_DATA, ...(JSON.parse(raw) as Partial<SiteData>) }) : DEFAULT_DATA;
  } catch {
    cached = DEFAULT_DATA;
  }
  return cached;
}

function subscribe(onChange: () => void) {
  // `storage` fires in other tabs, so a site tab updates while the admin saves.
  const onStorage = (e: StorageEvent) => e.key === KEY && onChange();
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, onChange);
  };
}

export function useSiteData(): SiteData {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_DATA);
}

export function saveSiteData(next: SiteData) {
  window.localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
}

export function resetSiteData() {
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Today as YYYY-MM-DD in Cairo. */
export function cairoDate(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(date);
}

export type OfferState = "live" | "ended" | "off";

export function offerState(o: Offer, today = cairoDate()): OfferState {
  if (!o.active) return "off";
  return o.endsOn && o.endsOn < today ? "ended" : "live";
}

export function liveOffers(data: SiteData): Offer[] {
  const today = cairoDate();
  return data.offers.filter((o) => offerState(o, today) === "live");
}

/** The live offer that discounts a plan, if any (the cheapest when several do). */
export function planOffer(data: SiteData, planId: string): Offer | undefined {
  return liveOffers(data)
    .filter((o) => o.planId === planId && o.price > 0)
    .sort((a, b) => a.price - b.price)[0];
}

export function visiblePlans(data: SiteData): StorePlan[] {
  return data.plans.filter((p) => p.visible);
}

/** Discount as the gym shows it, rounded down: "28%" rather than "29%". */
export function savingPercent(listPrice: number, price: number): number {
  if (!listPrice || listPrice <= price) return 0;
  return Math.floor(((listPrice - price) / listPrice) * 100);
}

export function waHref(data: SiteData, text?: string): string {
  return `https://wa.me/${data.content.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function telHref(data: SiteData): string {
  return `tel:${data.content.phone.replace(/[^\d+]/g, "")}`;
}

/** "30 March" from "2026-03-30", in the site's language. */
export function formatDay(iso: string, locale: Locale): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
