"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Ban, Check, Inbox, MessageCircle, Phone, RotateCcw, Search, Sparkles, Trash2 } from "lucide-react";
import { ADMIN_DICTS } from "@/lib/admin-i18n";
import { formatEgp } from "@/lib/data";
import type { Locale } from "@/lib/i18n";
import { cairoDate, formatDay, useSiteData } from "@/lib/site-store";
import {
  declineSub,
  formatPhone,
  loadSamples,
  markPaid,
  memberWaHref,
  membershipWindow,
  removeSamples,
  reopenSub,
  timeAgo,
  useSubs,
  type DeclineReason,
  type SubStatus,
  type Subscription,
} from "@/lib/subscriptions";
import type { ScreenProps } from "./admin-app";
import { Drawer, Field, GhostButton, inputClass, MoneyInput, PrimaryButton, ScreenHeader, useToast } from "./ui";

type Filter = SubStatus | "all";
type Mode = "view" | "pay" | "decline";

const FILTERS: Filter[] = ["pending", "paid", "declined", "all"];
const REASONS: DeclineReason[] = ["noReply", "changedMind", "duplicate", "other"];

/** Status pill colours: the same three the analytics chart uses, always with a label. */
export const STATUS_STYLE: Record<SubStatus, string> = {
  pending: "border-[#4f86d6]/40 bg-[#4f86d6]/12 text-[#8fb6ee]",
  paid: "border-lime/40 bg-lime/10 text-lime",
  declined: "border-[#e2604a]/40 bg-[#e2604a]/10 text-[#ff9a88]",
};

export function StatusPill({ status, locale }: { status: SubStatus; locale: Locale }) {
  const Icon = status === "paid" ? Check : status === "declined" ? Ban : Inbox;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.7rem] font-bold ${STATUS_STYLE[status]}`}>
      <Icon className="h-3 w-3" strokeWidth={2.5} />
      {ADMIN_DICTS[locale].subs.status[status]}
    </span>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

function dateTime(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Africa/Cairo",
  }).format(new Date(iso));
}

/** "8 December", with the year added when it isn't this year. */
function day(iso: string, locale: Locale) {
  const year = iso.slice(0, 4);
  return year === cairoDate().slice(0, 4) ? formatDay(iso, locale) : `${formatDay(iso, locale)} ${year}`;
}

/** One line about a paid membership: starts / active until / ended. */
function membershipLine(sub: Subscription, locale: Locale) {
  const s = ADMIN_DICTS[locale].subs;
  const w = membershipWindow(sub);
  if (w.upcoming) return { text: s.startsOn(day(sub.startOn, locale)), live: true };
  if (w.active) return { text: s.activeUntil(day(w.endsOn, locale)), live: true };
  return { text: s.endedOn(day(w.endsOn, locale)), live: false };
}

export function SubscriptionsScreen({ locale }: ScreenProps) {
  const a = ADMIN_DICTS[locale];
  const s = a.subs;
  const { subs } = useSubs();
  const data = useSiteData();
  const toast = useToast();

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { pending: 0, paid: 0, declined: 0, all: subs.length };
    for (const x of subs) c[x.status]++;
    return c;
  }, [subs]);

  const [filter, setFilter] = useState<Filter>("pending");
  const [query, setQuery] = useState("");
  // Land on "All" when nothing is waiting, once the data has loaded.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (settled || !subs.length) return;
    setSettled(true);
    if (!counts.pending) setFilter("all");
  }, [subs.length, counts.pending, settled]);

  const [openId, setOpenId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("view");
  const [amount, setAmount] = useState(0);
  const [note, setNote] = useState("");
  const [reason, setReason] = useState<DeclineReason>("noReply");
  const current = subs.find((x) => x.id === openId) ?? null;
  const [drawerOpen, setDrawerOpen] = useState(false);

  const open = (sub: Subscription, m: Mode = "view") => {
    setOpenId(sub.id);
    setMode(m);
    setAmount(sub.price);
    setNote("");
    setReason("noReply");
    setDrawerOpen(true);
  };
  const close = useCallback(() => setDrawerOpen(false), []);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/\s+/g, "");
    return subs
      .filter((x) => filter === "all" || x.status === filter)
      .filter((x) => !q || x.name.toLowerCase().replace(/\s+/g, "").includes(q) || x.phone.includes(q) || x.ref.toLowerCase().includes(q))
      .sort((x, y) => y.createdAt.localeCompare(x.createdAt));
  }, [subs, filter, query]);

  const hasSamples = subs.some((x) => x.sample);

  const confirmPay = () => {
    if (!current) return;
    markPaid(current.id, amount || current.price, note);
    toast(s.paidToast);
    setDrawerOpen(false);
  };
  const confirmDecline = () => {
    if (!current) return;
    declineSub(current.id, reason, note);
    toast(s.declinedToast);
    setDrawerOpen(false);
  };

  if (!subs.length) {
    return (
      <div>
        <ScreenHeader title={s.title} sub={s.sub} />
        <div className="relative mt-10 overflow-hidden rounded-3xl border border-dashed border-line-strong bg-surface px-6 py-14 text-center">
          <div aria-hidden className="absolute -top-24 start-1/2 h-48 w-80 -translate-x-1/2 rounded-full bg-lime/10 blur-[80px] rtl:translate-x-1/2" />
          <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-full bg-lime text-ink">
            <Inbox className="h-6 w-6" />
          </span>
          <h2 className="display relative mt-6 text-4xl text-text">{s.emptyTitle}</h2>
          <p className="relative mx-auto mt-3 max-w-md text-muted">{s.emptyBody}</p>
          <GhostButton
            className="relative mt-8"
            onClick={() => {
              loadSamples(data.plans);
              toast(s.sampleLoaded);
            }}
          >
            <Sparkles className="h-4 w-4" /> {s.loadSample}
          </GhostButton>
          <p className="relative mt-3 text-xs text-faint">{s.sampleHint}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ScreenHeader title={s.title} sub={s.sub} />

      {/* Filters and search */}
      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          {FILTERS.map((f) => (
            <button
              key={f}
              role="tab"
              type="button"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-bold transition ${
                filter === f ? "border-lime bg-lime text-ink" : "border-line bg-surface text-muted hover:border-line-strong hover:text-text"
              }`}
            >
              {s.filters[f]}
              <span className={`rounded-full px-1.5 text-xs tabular-nums ${filter === f ? "bg-ink/15" : "bg-surface-3 text-faint"}`}>{counts[f]}</span>
            </button>
          ))}
        </div>
        <label className="relative block sm:w-72">
          <span className="sr-only">{s.search}</span>
          <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={s.search}
            className={`${inputClass} h-11 ps-11 text-sm`}
          />
        </label>
      </div>

      {list.length === 0 ? (
        <p className="mt-6 rounded-3xl border border-dashed border-line-strong px-6 py-12 text-center text-sm text-muted">{s.emptyFiltered}</p>
      ) : (
        <ul className="mt-5 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface">
          {list.map((sub) => {
            const line = sub.status === "paid" ? membershipLine(sub, locale) : null;
            return (
              <li key={sub.id} className="relative transition hover:bg-surface-2">
                <button type="button" onClick={() => open(sub)} className="absolute inset-0" aria-label={`${sub.name} · ${sub.ref}`} />
                <div className="pointer-events-none flex items-start gap-3.5 px-4 py-4 sm:items-center sm:px-6">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold ${
                      sub.status === "pending" ? "bg-[#4f86d6]/15 text-[#8fb6ee] ring-1 ring-[#4f86d6]/40" : "bg-surface-3 text-muted"
                    }`}
                  >
                    {initials(sub.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="truncate font-bold text-text">{sub.name}</span>
                      {sub.sample && <span className="rounded-full border border-line-strong px-1.5 text-[0.65rem] font-semibold text-faint">{s.sampleTag}</span>}
                    </p>
                    <p className="mt-0.5 text-sm text-muted sm:truncate">
                      {sub.planName[locale]} · <bdi className="font-semibold text-text/85">{formatEgp(sub.price)} {a.egp}</bdi> · {s.sections[sub.section]}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-faint">
                      <bdi dir="ltr" className="font-semibold tracking-wide">{sub.ref}</bdi>
                      <span>·</span>
                      <span>{timeAgo(sub.createdAt, locale)}</span>
                      {line && (
                        <>
                          <span>·</span>
                          <span className={line.live ? "text-lime/90" : ""}>{line.text}</span>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <StatusPill status={sub.status} locale={locale} />
                    {sub.status === "pending" && (
                      <div className="pointer-events-auto relative z-10 hidden gap-1.5 sm:flex">
                        <button
                          type="button"
                          onClick={() => open(sub, "decline")}
                          className="h-9 rounded-full border border-line-strong px-3.5 text-xs font-bold text-muted transition hover:border-[#e2604a] hover:text-[#ff9a88]"
                        >
                          {s.decline}
                        </button>
                        <button
                          type="button"
                          onClick={() => open(sub, "pay")}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-lime px-3.5 text-xs font-bold text-ink transition hover:bg-lime-soft"
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={3} /> {s.confirmPaid}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                {/* Phones: the two actions get their own full-width row. */}
                {sub.status === "pending" && (
                  <div className="relative z-10 grid grid-cols-2 gap-2 px-4 pb-4 sm:hidden">
                    <button
                      type="button"
                      onClick={() => open(sub, "decline")}
                      className="h-10 rounded-full border border-line-strong text-xs font-bold text-muted"
                    >
                      {s.decline}
                    </button>
                    <button
                      type="button"
                      onClick={() => open(sub, "pay")}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-lime text-xs font-bold text-ink"
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} /> {s.confirmPaid}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Sample data controls, for the demo */}
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-faint">
        <button
          type="button"
          onClick={() => {
            loadSamples(data.plans);
            toast(s.sampleLoaded);
          }}
          className="inline-flex items-center gap-1.5 transition hover:text-text"
        >
          <Sparkles className="h-3.5 w-3.5" /> {s.loadSample}
        </button>
        {hasSamples && (
          <button
            type="button"
            onClick={() => {
              removeSamples();
              toast(s.sampleRemoved);
            }}
            className="inline-flex items-center gap-1.5 transition hover:text-[#ff9a88]"
          >
            <Trash2 className="h-3.5 w-3.5" /> {s.removeSample}
          </button>
        )}
      </div>

      <Drawer
        open={drawerOpen}
        title={mode === "pay" ? s.confirmTitle : mode === "decline" ? s.declineTitle : (current?.name ?? "")}
        closeLabel={a.close}
        onClose={close}
        headerExtra={current && mode === "view" ? <StatusPill status={current.status} locale={locale} /> : null}
        footer={
          current &&
          (mode === "pay" ? (
            <>
              <GhostButton onClick={() => setMode("view")}>{a.cancel}</GhostButton>
              <PrimaryButton onClick={confirmPay}>
                <Check className="h-4 w-4" strokeWidth={3} /> {s.confirmPaid}
              </PrimaryButton>
            </>
          ) : mode === "decline" ? (
            <>
              <GhostButton onClick={() => setMode("view")}>{a.cancel}</GhostButton>
              <button
                type="button"
                onClick={confirmDecline}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#e2604a] px-6 text-sm font-bold text-ink transition hover:bg-[#ec7764]"
              >
                <Ban className="h-4 w-4" /> {s.decline}
              </button>
            </>
          ) : current.status === "pending" ? (
            <>
              <GhostButton onClick={() => setMode("decline")}>{s.decline}</GhostButton>
              <PrimaryButton onClick={() => setMode("pay")}>
                <Check className="h-4 w-4" strokeWidth={3} /> {s.confirmPaid}
              </PrimaryButton>
            </>
          ) : (
            <>
              <span />
              <GhostButton
                onClick={() => {
                  reopenSub(current.id);
                  toast(s.reopenedToast);
                }}
              >
                <RotateCcw className="h-4 w-4" /> {s.reopen}
              </GhostButton>
            </>
          ))
        }
      >
        {current && <Details sub={current} locale={locale} mode={mode} amount={amount} setAmount={setAmount} note={note} setNote={setNote} reason={reason} setReason={setReason} />}
      </Drawer>
    </div>
  );
}

function Details({
  sub,
  locale,
  mode,
  amount,
  setAmount,
  note,
  setNote,
  reason,
  setReason,
}: {
  sub: Subscription;
  locale: Locale;
  mode: Mode;
  amount: number;
  setAmount: (n: number) => void;
  note: string;
  setNote: (s: string) => void;
  reason: DeclineReason;
  setReason: (r: DeclineReason) => void;
}) {
  const a = ADMIN_DICTS[locale];
  const s = a.subs;
  const line = sub.status === "paid" ? membershipLine(sub, locale) : null;

  // Summary card shown in every mode, so staff always see who and what.
  const summary = (
    <div className="rounded-2xl border border-line bg-ink p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-bold text-text">{mode === "view" ? sub.planName[locale] : sub.name}</p>
          <p className="mt-0.5 text-sm text-muted">{mode === "view" ? s.sections[sub.section] : sub.planName[locale]}</p>
        </div>
        <p className="shrink-0 text-end" dir="ltr">
          <span className="display text-3xl text-lime">{formatEgp(sub.price)}</span> <span className="text-xs font-bold text-muted">{a.egp}</span>
        </p>
      </div>
      {sub.offerTitle && (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-lime">
          <Sparkles className="h-3.5 w-3.5" /> {sub.offerTitle[locale]}
          {sub.regularPrice > sub.price && <span className="font-normal text-faint line-through">{formatEgp(sub.regularPrice)}</span>}
        </p>
      )}
    </div>
  );

  if (mode === "pay") {
    return (
      <>
        {summary}
        <Field label={s.amount} hint={s.amountHint}>
          {(id) => <MoneyInput id={id} value={amount} onChange={setAmount} suffix={a.egp} placeholder={formatEgp(sub.price)} />}
        </Field>
        <Field label={s.note}>
          {(id) => <textarea id={id} rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={s.notePlaceholder} className={`${inputClass} h-auto py-3`} />}
        </Field>
      </>
    );
  }

  if (mode === "decline") {
    return (
      <>
        {summary}
        <div className="grid grid-cols-2 gap-2">
          {REASONS.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={reason === r}
              onClick={() => setReason(r)}
              className={`h-12 rounded-2xl border px-3 text-sm font-bold transition ${
                reason === r ? "border-[#e2604a] bg-[#e2604a]/12 text-[#ff9a88]" : "border-line-strong text-muted hover:text-text"
              }`}
            >
              {s.reasons[r]}
            </button>
          ))}
        </div>
        <Field label={s.note}>
          {(id) => (
            <textarea id={id} rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={s.declineNotePlaceholder} className={`${inputClass} h-auto py-3`} />
          )}
        </Field>
      </>
    );
  }

  const rows: [string, React.ReactNode][] = [
    [s.request, <bdi key="ref" dir="ltr" className="font-bold tracking-wide">{sub.ref}</bdi>],
    [s.start, day(sub.startOn, locale)],
    [s.language, s.languages[sub.locale]],
  ];

  const events: { at: string; label: string; tone: "lime" | "red" | "plain"; note?: string }[] = [
    { at: sub.createdAt, label: s.requested, tone: "plain" },
    ...(sub.whatsappOpened ? [{ at: sub.createdAt, label: s.openedWhatsApp, tone: "plain" as const }] : []),
    ...(sub.paidAt ? [{ at: sub.paidAt, label: s.paidEvent(formatEgp(sub.paidAmount ?? sub.price)), tone: "lime" as const, note: sub.payNote }] : []),
    ...(sub.declinedAt
      ? [
          {
            at: sub.declinedAt,
            label: `${s.declinedEvent} · ${s.reasons[sub.declineReason ?? "other"]}`,
            tone: "red" as const,
            note: sub.declineNote,
          },
        ]
      : []),
  ];

  return (
    <>
      {/* Contact */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-ink p-4">
        <div>
          <p className="text-xs font-semibold text-faint">{s.mobile}</p>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-text" dir="ltr">
            {formatPhone(sub.phone)}
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href={`tel:${sub.phone}`}
            aria-label={s.call}
            title={s.call}
            className="grid h-11 w-11 place-items-center rounded-full border border-line-strong text-text transition hover:border-lime hover:text-lime"
          >
            <Phone className="h-4 w-4" />
          </a>
          <a
            href={memberWaHref(sub.phone)}
            target="_blank"
            rel="noopener"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-lime/10 px-4 text-sm font-bold text-lime ring-1 ring-lime/30 transition hover:bg-lime hover:text-ink"
          >
            <MessageCircle className="h-4 w-4" /> {s.whatsapp}
          </a>
        </div>
      </div>

      {summary}
      {line && (
        <p className={`-mt-2 text-sm font-semibold ${line.live ? "text-lime" : "text-faint"}`}>{line.text}</p>
      )}

      <dl className="divide-y divide-line rounded-2xl border border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
            <dt className="text-muted">{k}</dt>
            <dd className="text-text">{v}</dd>
          </div>
        ))}
      </dl>

      <div>
        <p className="text-sm font-semibold text-muted">{s.history}</p>
        <ol className="mt-3 space-y-0">
          {events.map((e, i) => (
            <li key={i} className="relative flex gap-3 pb-5 last:pb-0">
              {i < events.length - 1 && <span aria-hidden className="absolute start-[5px] top-4 h-full w-px bg-line-strong" />}
              <span
                aria-hidden
                className={`relative mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full ${
                  e.tone === "lime" ? "bg-lime" : e.tone === "red" ? "bg-[#e2604a]" : "border-2 border-line-strong bg-surface"
                }`}
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text">{e.label}</p>
                <p className="text-xs text-faint">{dateTime(e.at, locale)}</p>
                {e.note && <p className="mt-1 text-sm text-muted">“{e.note}”</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
