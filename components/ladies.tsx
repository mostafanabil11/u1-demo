"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { cairoNow, formatClock, WEEK_ORDER, weekdayName, type Schedule, type Weekday } from "@/lib/hours";
import { DICTS, type Locale } from "@/lib/i18n";
import { describeStatus, StatusDot, useLiveStatus } from "./open-now";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { WhatsAppIcon } from "./brand-icons";
import { useSiteData, waHref } from "@/lib/site-store";

/** Days with identical ladies' slots, grouped in week order: "Sat · Mon · Wed · Fri  7 AM – 4 PM". */
function ladiesHourGroups(schedule: Schedule) {
  const groups: { days: Weekday[]; slots: [number, number][] }[] = [];
  for (const day of WEEK_ORDER) {
    const slots = schedule.ladies[day] ?? [];
    const key = JSON.stringify(slots);
    const group = groups.find((g) => JSON.stringify(g.slots) === key);
    if (group) group.days.push(day);
    else groups.push({ days: [day], slots });
  }
  return groups;
}

export function Ladies({ locale, heading = true }: { locale: Locale; heading?: boolean }) {
  const t = DICTS[locale];
  const l = t.ladies;
  const status = useLiveStatus()?.ladies;
  const [today, setToday] = useState<Weekday | null>(null);
  useEffect(() => setToday(cairoNow().day), []);
  const d = useSiteData();
  const groups = ladiesHourGroups(d.hours);

  return (
    <section id="ladies" className={`relative overflow-hidden ${heading ? "py-24 lg:py-32" : "pb-24 pt-4 lg:pb-32"}`}>
      <div
        aria-hidden
        className="absolute -start-40 top-1/3 h-96 w-96 rounded-full bg-lime/10 blur-[120px]"
      />
      {/* Phones: heading, video, then details. Desktop: the video fills the
          start column and the heading and details stack beside it. */}
      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[24rem_1fr] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-20 lg:gap-y-0">
        {heading && (
          <div className="lg:col-start-2 lg:row-start-2">
            <SectionHeading eyebrow={l.eyebrow} title={l.title} body={l.body} />
          </div>
        )}

        <Reveal className="mx-auto w-full max-w-sm lg:col-start-1 lg:row-span-4 lg:row-start-1">
          <WelcomeVideo locale={locale} />
        </Reveal>

        <div className="lg:col-start-2 lg:row-start-3">
          <Reveal delay={80}>
            <ul className="mt-8 flex flex-wrap gap-2">
              {l.points.map((point) => (
                <li
                  key={point}
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-text"
                >
                  <Check aria-hidden className="h-4 w-4 text-lime" strokeWidth={3} />
                  {point}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={160}>
            <div
              className={`relative mt-8 overflow-hidden rounded-3xl border p-6 sm:p-7 ${
                status?.open ? "border-lime/40 bg-ink" : "border-line bg-surface"
              }`}
            >
              {status?.open && <div aria-hidden className="neon-line absolute inset-x-0 top-0 h-px" />}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="display text-3xl text-text">{l.hoursTitle}</h3>
                <p className="flex items-center gap-2 text-sm" aria-live="polite">
                  {status ? (
                    <>
                      <StatusDot open={status.open} />
                      <span className={`font-bold ${status.open ? "text-lime" : "text-text"}`}>
                        {status.open ? t.status.open : t.status.closed}
                      </span>
                      <span className="text-muted">· {describeStatus(status, locale)}</span>
                    </>
                  ) : (
                    <span className="h-4 w-44 animate-pulse rounded bg-surface-3" />
                  )}
                </p>
              </div>

              <ul className="mt-5 divide-y divide-line border-t border-line">
                {groups.map((g) => {
                  const isToday = today !== null && g.days.includes(today);
                  return (
                    <li key={g.days.join()} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                      <span className={`flex flex-wrap items-center gap-x-2 text-sm font-semibold ${isToday ? "text-text" : "text-muted"}`}>
                        {g.days.map((d, i) => (
                          <span key={d} className={d === today ? "text-lime" : ""}>
                            {weekdayName(d, locale, "short")}
                            {i < g.days.length - 1 && <span aria-hidden className="ms-2 text-faint">·</span>}
                          </span>
                        ))}
                      </span>
                      {/* Each clock is isolated so "7:00 ص" keeps its order inside right-to-left text. */}
                      <span className={`tabular-nums ${isToday ? "font-bold text-text" : "text-muted"}`}>
                        {g.slots.map(([s, e], i) => (
                          <span key={s}>
                            {i > 0 && "  ·  "}
                            <bdi>{formatClock(s, locale)}</bdi> – <bdi>{formatClock(e, locale)}</bdi>
                          </span>
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={220}>
            <a
              href={waHref(d, l.message)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex h-14 items-center justify-center gap-3 rounded-full bg-lime px-8 text-base font-bold text-ink shadow-[0_0_40px_rgb(198_239_12/0.3)] transition hover:bg-lime-soft max-sm:w-full"
            >
              <WhatsAppIcon className="h-5 w-5" />
              {l.cta}
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/**
 * The coaches' welcome clip. It starts by itself, muted, when it is mostly on
 * screen, plays once and stops on its last frame (the "Welcome U1" title), so
 * it never jumps back to the empty corridor. Scrolling away pauses it. Visitors
 * who asked for reduced motion get a play button instead of autoplay.
 */
function WelcomeVideo({ locale }: { locale: Locale }) {
  const l = DICTS[locale].ladies;
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!reduce && !video.ended) {
            video.preload = "auto";
            video.play().catch(() => {});
          }
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  const start = () => {
    const video = ref.current;
    if (!video) return;
    if (video.ended) video.currentTime = 0;
    setEnded(false);
    video.play().catch(() => {});
  };

  const toggleSound = () => {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    // Turning the sound on after the clip finished means "play it with sound".
    if (!video.muted && video.ended) start();
  };

  return (
    <figure className="relative aspect-[9/16] w-full overflow-hidden rounded-[2rem] border border-line-strong bg-surface shadow-[0_0_0_1px_rgb(198_239_12/0.12),0_40px_120px_-30px_rgb(198_239_12/0.3)]">
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover"
        src="/media/ladies.mp4"
        poster="/media/ladies-start.jpg"
        muted
        playsInline
        preload="none"
        aria-label={l.videoLabel}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setEnded(true);
        }}
      />
      <div aria-hidden className="neon-line absolute inset-x-8 top-0 h-px" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink/70 to-transparent" />

      {!playing && !ended && (
        <button
          type="button"
          onClick={start}
          aria-label={l.play}
          className="absolute inset-0 m-auto grid h-20 w-20 place-items-center rounded-full bg-lime text-ink shadow-[0_0_60px_rgb(198_239_12/0.5)] transition hover:scale-105"
        >
          <Play className="h-8 w-8 translate-x-0.5 fill-current" />
        </button>
      )}

      <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? l.soundOn : l.soundOff}
          aria-pressed={!muted}
          className="grid h-11 w-11 place-items-center rounded-full border border-line-strong bg-ink/60 text-text backdrop-blur-md transition hover:border-lime hover:text-lime"
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        {ended && (
          <button
            type="button"
            onClick={start}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong bg-ink/60 px-4 text-sm font-bold text-text backdrop-blur-md transition hover:border-lime hover:text-lime"
          >
            <RotateCcw aria-hidden className="h-4 w-4" />
            {l.replay}
          </button>
        )}
      </div>
      <figcaption className="sr-only">{l.videoLabel}</figcaption>
    </figure>
  );
}
