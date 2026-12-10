"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BadgePercent,
  ChevronRight,
  Clock,
  CreditCard,
  Dumbbell,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  MoreHorizontal,
  PenLine,
  Plus,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import { ADMIN_DICTS } from "@/lib/admin-i18n";
import { DICTS, pagePath, type Locale } from "@/lib/i18n";
import { cairoNow } from "@/lib/hours";
import { DEFAULT_DATA, liveOffers, resetSiteData, useSiteData, visiblePlans } from "@/lib/site-store";
import { clearSubs, seedSamplesOnce, useSubs } from "@/lib/subscriptions";
import { LogoMark } from "../logo";
import { describeStatus, StatusDot, useLiveStatus } from "../open-now";
import { Drawer, ScreenHeader, ToastProvider, useToast } from "./ui";
import { SubscriptionsScreen } from "./subscriptions-screen";
import { SubscriptionAnalytics } from "./analytics";
import { PlansScreen } from "./plans-screen";
import { OffersScreen } from "./offers-screen";
import { PtScreen } from "./pt-screen";
import { HoursScreen } from "./hours-screen";
import { ContentScreen } from "./content-screen";

export type Screen = "overview" | "subs" | "plans" | "offers" | "pt" | "hours" | "content";

const SCREENS: { key: Screen; Icon: LucideIcon }[] = [
  { key: "overview", Icon: LayoutDashboard },
  { key: "subs", Icon: Inbox },
  { key: "plans", Icon: CreditCard },
  { key: "offers", Icon: BadgePercent },
  { key: "pt", Icon: Dumbbell },
  { key: "hours", Icon: Clock },
  { key: "content", Icon: PenLine },
];

/** The phone tab bar shows these; the rest sit under "More". */
const PHONE_TABS: Screen[] = ["overview", "subs", "plans", "offers"];

/** Props every editing screen gets: open its "new" form when asked from the overview. */
export interface ScreenProps {
  locale: Locale;
  startNew: boolean;
  onStarted: () => void;
}

export function AdminApp({ locale }: { locale: Locale }) {
  return (
    <ToastProvider>
      <Shell locale={locale} />
    </ToastProvider>
  );
}

function Shell({ locale }: { locale: Locale }) {
  const a = ADMIN_DICTS[locale];
  const [screen, setScreen] = useState<Screen>("overview");
  const [startNew, setStartNew] = useState(false);

  // Demo: start with sample subscriptions the first time the admin opens.
  useEffect(() => seedSamplesOnce(DEFAULT_DATA.plans), []);

  // The screen lives in the address (#plans), so a refresh keeps your place.
  useEffect(() => {
    const fromHash = () => {
      const key = window.location.hash.slice(1) as Screen;
      if (SCREENS.some((s) => s.key === key)) setScreen(key);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const go = (key: Screen, openNew = false) => {
    setScreen(key);
    setStartNew(openNew);
    window.history.replaceState(null, "", key === "overview" ? window.location.pathname : `#${key}`);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const props: ScreenProps = { locale, startNew, onStarted: () => setStartNew(false) };
  const [moreOpen, setMoreOpen] = useState(false);
  const closeMore = useCallback(() => setMoreOpen(false), []);
  const pending = useNewRequestAlerts(locale);

  return (
    <div className="min-h-dvh bg-ink lg:grid lg:grid-cols-[17rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-e border-line bg-surface/60 px-4 py-6 lg:flex">
        <div className="flex items-center gap-3 px-3">
          <LogoMark className="h-7 w-auto text-lime" />
          <span className="text-sm font-bold text-muted">{a.brand}</span>
        </div>
        <nav className="mt-10 flex flex-col gap-1">
          {SCREENS.map(({ key, Icon }) => {
            const active = key === screen;
            return (
              <button
                key={key}
                type="button"
                onClick={() => go(key)}
                aria-current={active ? "page" : undefined}
                className={`group relative flex h-12 items-center gap-3 rounded-2xl px-3 text-start text-[15px] font-semibold transition-colors ${
                  active ? "bg-lime/10 text-lime" : "text-muted hover:bg-surface-2 hover:text-text"
                }`}
              >
                {active && <span aria-hidden className="neon-line absolute inset-y-3 start-0 w-0.5 rounded-full" />}
                <Icon className="h-5 w-5" />
                {a.nav[key]}
                {key === "subs" && pending > 0 && <CountBadge n={pending} className="ms-auto" />}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2">
          <a
            href={pagePath(locale)}
            target="_blank"
            rel="noopener"
            className="flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-semibold text-muted transition hover:bg-surface-2 hover:text-text"
          >
            <ExternalLink className="h-4 w-4" />
            {a.viewSite}
          </a>
          <a
            href={a.switchHref}
            className="flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-semibold text-muted transition hover:bg-surface-2 hover:text-text"
          >
            <span className="grid h-5 w-5 place-items-center text-xs font-bold">{locale === "en" ? "ع" : "En"}</span>
            {a.switchLang}
          </a>
          <DemoNote locale={locale} />
        </div>
      </aside>

      <div className="min-w-0">
        {/* Phone top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-ink/85 px-5 backdrop-blur-xl lg:hidden">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-6 w-auto text-lime" />
            <span className="text-sm font-bold text-muted">{a.brand}</span>
          </div>
          <div className="flex items-center gap-2">
            <a href={a.switchHref} className="grid h-10 min-w-10 place-items-center rounded-full border border-line-strong px-3 text-sm font-bold text-text">
              {a.switchLang}
            </a>
            <a
              href={pagePath(locale)}
              target="_blank"
              rel="noopener"
              aria-label={a.viewSite}
              className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-text"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </header>

        <main className="mx-auto max-w-4xl px-5 pb-36 pt-8 sm:px-8 lg:px-12 lg:pb-20 lg:pt-14">
          <div key={screen} style={{ animation: "rise 0.5s var(--ease-out-expo) both" }}>
            {screen === "overview" && <Overview locale={locale} go={go} />}
            {screen === "subs" && <SubscriptionsScreen {...props} />}
            {screen === "plans" && <PlansScreen {...props} />}
            {screen === "offers" && <OffersScreen {...props} />}
            {screen === "pt" && <PtScreen {...props} />}
            {screen === "hours" && <HoursScreen {...props} />}
            {screen === "content" && <ContentScreen {...props} />}
          </div>
        </main>
      </div>

      {/* Phone tab bar: the four daily screens, the rest under More. */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {[...PHONE_TABS, "more" as const].map((key) => {
            const isMore = key === "more";
            const active = isMore ? !PHONE_TABS.includes(screen) : key === screen;
            const Icon = isMore ? MoreHorizontal : SCREENS.find((x) => x.key === key)!.Icon;
            return (
              <button
                key={key}
                type="button"
                onClick={() => (isMore ? setMoreOpen(true) : go(key))}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[0.68rem] font-semibold transition-colors ${
                  active ? "text-lime" : "text-faint"
                }`}
              >
                {active && <span aria-hidden className="neon-line absolute inset-x-4 top-0 h-0.5 rounded-full" />}
                <span className="relative">
                  <Icon className="h-5 w-5" />
                  {key === "subs" && pending > 0 && <CountBadge n={pending} className="absolute -end-3 -top-2" />}
                </span>
                {a.tabs[key]}
              </button>
            );
          })}
        </div>
      </nav>

      <Drawer open={moreOpen} title={a.tabs.more} closeLabel={a.close} onClose={closeMore}>
        <ul className="-mx-2">
          {SCREENS.filter((x) => !PHONE_TABS.includes(x.key)).map(({ key, Icon }) => (
            <li key={key}>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  go(key);
                }}
                className={`flex h-14 w-full items-center gap-4 rounded-2xl px-3 text-start font-semibold transition hover:bg-surface-2 ${
                  key === screen ? "text-lime" : "text-text"
                }`}
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-lime/10 text-lime">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="flex-1">{a.nav[key]}</span>
                <ChevronRight className="h-4 w-4 text-faint rtl:-scale-x-100" />
              </button>
            </li>
          ))}
        </ul>
        <DemoNote locale={locale} />
      </Drawer>
    </div>
  );
}

function CountBadge({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={`grid h-5 min-w-5 place-items-center rounded-full bg-[#4f86d6] px-1.5 text-[0.68rem] font-bold tabular-nums text-white ${className}`}>
      {n > 99 ? "99+" : n}
    </span>
  );
}

/**
 * Pending requests, and a toast when a new one arrives while the admin is
 * open (sent from the site in another tab, or later from the server).
 */
function useNewRequestAlerts(locale: Locale): number {
  const { subs } = useSubs();
  const toast = useToast();
  const known = useRef<Set<string> | null>(null);
  useEffect(() => {
    const ids = new Set(subs.map((x) => x.id));
    if (known.current) {
      for (const x of subs) {
        if (!known.current.has(x.id) && !x.sample && x.status === "pending") toast(ADMIN_DICTS[locale].subs.newRequest(x.name));
      }
    }
    known.current = ids;
  }, [subs, toast, locale]);
  return subs.filter((x) => x.status === "pending").length;
}

function DemoNote({ locale }: { locale: Locale }) {
  const a = ADMIN_DICTS[locale];
  const toast = useToast();
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = window.setTimeout(() => setArmed(false), 3500);
    return () => window.clearTimeout(id);
  }, [armed]);
  return (
    <div className="rounded-2xl border border-line bg-ink/60 p-4">
      <p className="text-xs leading-relaxed text-faint">{a.demo}</p>
      <button
        type="button"
        onClick={() => {
          if (!armed) return setArmed(true);
          resetSiteData();
          clearSubs();
          seedSamplesOnce(DEFAULT_DATA.plans);
          setArmed(false);
          toast(a.resetDone);
        }}
        className={`mt-3 inline-flex items-center gap-2 text-xs font-bold transition-colors ${armed ? "text-[#ff8a7a]" : "text-muted hover:text-text"}`}
      >
        <RotateCcw className="h-3.5 w-3.5" />
        {armed ? a.confirmReset : a.reset}
      </button>
    </div>
  );
}

function Overview({ locale, go }: { locale: Locale; go: (s: Screen, openNew?: boolean) => void }) {
  const a = ADMIN_DICTS[locale];
  const o = a.overview;
  const st = DICTS[locale].status;
  const data = useSiteData();
  const status = useLiveStatus();
  const shown = visiblePlans(data).length;
  const offers = liveOffers(data);

  // Greeting by the time in Cairo, worked out after loading.
  const [greeting, setGreeting] = useState("");
  useEffect(() => {
    const hour = cairoNow().minute / 60;
    setGreeting(hour < 12 ? o.morning : hour < 17 ? o.afternoon : o.evening);
  }, [o]);

  const stats = [
    { label: o.plansOnSite, value: shown, note: data.plans.length > shown ? o.hidden(data.plans.length - shown) : "", screen: "plans" as Screen },
    { label: o.liveOffers, value: offers.length, note: offers.at(-1)?.title[locale] ?? o.noOffers, screen: "offers" as Screen },
    { label: o.ptPackages, value: data.pt.length, note: "", screen: "pt" as Screen },
  ];

  const actions: { label: string; Icon: LucideIcon; run: () => void }[] = [
    { label: o.addPlan, Icon: Plus, run: () => go("plans", true) },
    { label: o.addOffer, Icon: BadgePercent, run: () => go("offers", true) },
    { label: o.editHours, Icon: Clock, run: () => go("hours") },
    { label: o.editText, Icon: PenLine, run: () => go("content") },
  ];

  return (
    <div>
      <ScreenHeader title={greeting || " "} sub={o.sub} />

      <SubscriptionAnalytics locale={locale} onReview={() => go("subs")} />

      <h2 className="eyebrow mt-12">{a.analytics.site}</h2>
      <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => go(s.screen)}
            className="group relative overflow-hidden rounded-3xl border border-line bg-surface p-4 text-start transition hover:border-lime/40 sm:p-6"
          >
            <span className="block text-xs font-semibold leading-snug text-muted sm:text-sm">{s.label}</span>
            <span className="display mt-3 block text-5xl text-text transition-colors group-hover:text-lime sm:text-6xl">{s.value}</span>
            {s.note && <span className="mt-2 line-clamp-1 text-xs text-faint">{s.note}</span>}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6">
          <div aria-hidden className="neon-line absolute inset-x-0 top-0 h-px" />
          <h2 className="eyebrow">{o.sections}</h2>
          <ul className="mt-5 space-y-4">
            {(["men", "ladies"] as const).map((section) => {
              const s = status?.[section];
              return (
                <li key={section} className="flex items-center gap-3">
                  <StatusDot open={Boolean(s?.open)} />
                  <span className="font-bold text-text">{a.hours.sections[section]}</span>
                  <span className="ms-auto text-end text-sm text-muted">
                    {s ? (
                      <>
                        <span className={s.open ? "font-semibold text-lime" : ""}>{s.open ? st.open : st.closed}</span>
                        {describeStatus(s, locale) && <span className="block text-xs text-faint">{describeStatus(s, locale)}</span>}
                      </>
                    ) : (
                      <span className="inline-block h-4 w-24 animate-pulse rounded bg-surface-3" />
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-3xl border border-line bg-surface p-3">
          <h2 className="eyebrow px-3 pt-3">{o.quick}</h2>
          <ul className="mt-2">
            {actions.map(({ label, Icon, run }) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={run}
                  className="group flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-start transition hover:bg-surface-2"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lime/10 text-lime transition group-hover:bg-lime group-hover:text-ink">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="flex-1 font-semibold text-text">{label}</span>
                  <ChevronRight className="h-4 w-4 text-faint rtl:-scale-x-100" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-4 lg:hidden">
        <DemoNote locale={locale} />
      </div>
    </div>
  );
}
