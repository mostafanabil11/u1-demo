// U1 Gym's real offer, taken from u1gym.vercel.app (December 2026).
// All prices are whole Egyptian pounds.

// Phone and WhatsApp point to the site builder for now, not the gym, so demo
// visitors cannot message U1 by mistake. The gym's number is +20 10 6668 5878.
export const CONTACT = {
  phoneDisplay: "+20 10 2059 8691",
  phoneTel: "+201020598691",
  whatsapp: "201020598691",
  instagram: "https://www.instagram.com/u1gymeg",
  facebook: "https://www.facebook.com/U1GymEG",
  tiktok: "https://www.tiktok.com/@u1gym",
  maps: "https://maps.app.goo.gl/UnkZtGBVn61oXhRw6",
  mapEmbed: "https://maps.google.com/maps?q=29.3243408203125,30.8575496673584&z=17&hl=en&output=embed",
  geo: { lat: 29.3243408203125, lng: 30.8575496673584 },
} as const;

export type PerkKey = "inbody" | "pt" | "steam" | "sauna" | "jacuzzi" | "invitation";
export const PERK_ORDER: PerkKey[] = ["inbody", "pt", "sauna", "steam", "jacuzzi", "invitation"];

export type PlanId = "1m" | "2m" | "3m" | "6m" | "12m" | "vip";

export interface Plan {
  id: PlanId;
  months: number;
  listPrice: number;
  price: number;
  perks: Partial<Record<PerkKey, number>>;
  freezeDays: number;
  vip?: boolean;
}

export const PLANS: Plan[] = [
  { id: "1m", months: 1, listPrice: 1500, price: 1350, perks: {}, freezeDays: 0 },
  { id: "2m", months: 2, listPrice: 2500, price: 2000, perks: { inbody: 1, invitation: 1 }, freezeDays: 0 },
  {
    id: "3m", months: 3, listPrice: 4000, price: 3000,
    perks: { inbody: 1, pt: 1, steam: 1, sauna: 1, invitation: 2 }, freezeDays: 0,
  },
  {
    id: "6m", months: 6, listPrice: 7000, price: 5000,
    perks: { inbody: 2, pt: 1, steam: 2, sauna: 2, jacuzzi: 1, invitation: 3 }, freezeDays: 14,
  },
  {
    id: "12m", months: 12, listPrice: 9900, price: 6000,
    perks: { inbody: 5, pt: 3, steam: 5, sauna: 5, jacuzzi: 2, invitation: 5 }, freezeDays: 30,
  },
  {
    id: "vip", months: 12, listPrice: 12500, price: 6500, vip: true,
    perks: { inbody: 8, pt: 4, steam: 8, sauna: 8, jacuzzi: 4, invitation: 8 }, freezeDays: 30,
  },
];

/** Discount as the gym shows it: rounded down, so "28%" rather than "29%". */
export function savingPercent(plan: Plan): number {
  return Math.floor(((plan.listPrice - plan.price) / plan.listPrice) * 100);
}

export type PtMode = "solo" | "duo" | "trio";

export interface PtPackage {
  sessions: number;
  validity: { unit: "day" | "month"; value: number };
  price: Record<PtMode, number>;
}

// Note: the 10-session trio price (4,180) is higher per session than both the
// 8- and 16-session trio packages. It is reproduced as published; confirm it
// with the gym.
export const PT_PACKAGES: PtPackage[] = [
  { sessions: 1, validity: { unit: "day", value: 1 }, price: { solo: 200, duo: 340, trio: 480 } },
  { sessions: 8, validity: { unit: "month", value: 1 }, price: { solo: 1200, duo: 2050, trio: 2900 } },
  { sessions: 10, validity: { unit: "month", value: 1 }, price: { solo: 1400, duo: 2380, trio: 4180 } },
  { sessions: 16, validity: { unit: "month", value: 1 }, price: { solo: 2200, duo: 3740, trio: 5985 } },
  { sessions: 20, validity: { unit: "month", value: 2 }, price: { solo: 2700, duo: 4590, trio: 7345 } },
  { sessions: 25, validity: { unit: "month", value: 2 }, price: { solo: 3350, duo: 5695, trio: 8040 } },
  { sessions: 30, validity: { unit: "month", value: 3 }, price: { solo: 3950, duo: 6715, trio: 9480 } },
  { sessions: 40, validity: { unit: "month", value: 4 }, price: { solo: 5300, duo: 9010, trio: 12720 } },
];

export function formatEgp(n: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(n));
}

export function waLink(text: string): string {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
}

export type FacilityKey = "floor" | "spa" | "weights" | "lockers" | "kids" | "cafe";
export const FACILITY_IMAGES: Record<FacilityKey, string> = {
  floor: "/media/stills/neon.webp",
  spa: "/media/stills/jacuzzi.webp",
  weights: "/media/stills/dumbbells.webp",
  lockers: "/media/stills/lockers2.webp",
  kids: "/media/stills/kids.webp",
  cafe: "/media/stills/cafe.webp",
};

// The tour's photo strip. It sits on the same page as the facilities grid, so
// it leaves out the six photos the grid already shows.
export const GALLERY = [
  "exterior", "reception", "lounge", "corridor", "floor", "floor2", "rack", "pillar", "cardio", "lockers", "stairs",
].map((name) => `/media/stills/${name}.webp`);
