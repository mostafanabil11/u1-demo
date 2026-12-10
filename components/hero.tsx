"use client";

import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { DICTS, pagePath, type Locale } from "@/lib/i18n";
import { OpenNowPills } from "./open-now";
import { HeroVideo } from "./hero-video";
import { useSiteData } from "@/lib/site-store";
import { Reveal } from "./reveal";

/**
 * The hero is built around a portrait (9:16) phone video, and lays out
 * differently on phones and desktop.
 *
 * Phones ("curtain"): the first screen is the video alone, full screen and at
 * full brightness, pinned in place. A black panel peeks up from the bottom and,
 * as you scroll, slides up over the video carrying the headline, text and
 * buttons. The footage is never darkened to make text readable, because the
 * text is never on top of it.
 *
 * Desktop: a "reel" of three portrait clips (arrive, train, recover) stands
 * beside the headline, staggered, with a blurred poster lighting the
 * background. All the footage is 720 px wide phone video, so it is never
 * blown up to fill the screen; three panels give it presence while each one
 * stays sharp. Between 1024 and 1280 px only the last two panels show.
 */
export function Hero({ locale }: { locale: Locale }) {
  return (
    <>
      <MobileHero locale={locale} />
      <DesktopHero locale={locale} />
    </>
  );
}

/**
 * One piece of the hero copy. On phones (`soft`) it fades up into place
 * as the panel carries it onto the screen; anything already peeking on
 * the first screen plays the same entrance on load. On desktop it's plain.
 */
function Part({
  soft,
  as: Tag,
  delay = 0,
  className = "",
  children,
}: {
  soft: boolean;
  as: "p" | "span" | "div";
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  if (!soft) return <Tag className={className}>{children}</Tag>;
  return (
    <Reveal as={Tag} delay={delay} margin="0px" className={`reveal-soft ${className}`}>
      {children}
    </Reveal>
  );
}

function HeroCopy({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const t = DICTS[locale].hero;
  const c = useSiteData().content;
  return (
    <>
      <Part soft={compact} as="p" delay={100} className="eyebrow flex items-center gap-3">
        <span aria-hidden className="neon-line h-0.5 w-8" />
        {t.eyebrow}
      </Part>
      <h1
        className={`display text-text ${
          compact ? "mt-4 text-[clamp(3.5rem,16vw,5.5rem)]" : "mt-5 text-[clamp(4.5rem,6.5vw,7.5rem)]"
        }`}
      >
        <Part soft={compact} as="span" delay={200} className="block">
          {c.heroLine1[locale]}
        </Part>
        <Part soft={compact} as="span" delay={300} className="neon-text block text-lime">
          {c.heroLine2[locale]}
        </Part>
      </h1>
      <Part
        soft={compact}
        as="p"
        delay={150}
        className={`max-w-xl leading-relaxed text-text/80 ${compact ? "mt-5 text-[15px]" : "mt-6 text-lg"}`}
      >
        {c.heroBody[locale]}
      </Part>
      <Part soft={compact} as="div" delay={200} className={`flex gap-3 ${compact ? "mt-7 flex-col" : "mt-8 flex-row"}`}>
        <Link
          href={pagePath(locale, "memberships")}
          className="inline-flex h-14 items-center justify-center rounded-full bg-lime px-8 text-base font-bold text-ink shadow-[0_0_40px_rgb(198_239_12/0.35)] transition hover:bg-lime-soft"
        >
          {t.primary}
        </Link>
        <Link
          href={pagePath(locale, "visit")}
          className="inline-flex h-14 items-center justify-center rounded-full border border-line-strong bg-ink/40 px-8 text-base font-bold text-text backdrop-blur-md transition hover:border-lime hover:text-lime"
        >
          {t.secondary}
        </Link>
      </Part>
      <Part soft={compact} as="div" delay={250}>
        <OpenNowPills locale={locale} className="mt-7" />
      </Part>
    </>
  );
}

function MobileHero({ locale }: { locale: Locale }) {
  return (
    <section className="relative lg:hidden">
      {/* Pinned video. `sticky` keeps it fixed behind the panel for exactly as
          long as the panel is passing over it, then it scrolls away with it. */}
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <HeroVideo />
        {/* Poster stand-in for reduced motion. */}
        <div
          aria-hidden
          className="absolute inset-0 hidden bg-[url('/media/hero-poster.jpg')] bg-cover bg-center motion-reduce:block"
        />
        {/* Only a whisper of shade: under the header, and where the panel meets the video. */}
        <div aria-hidden className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink/70 to-transparent" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink/80 to-transparent" />
      </div>

      {/* The panel. It starts 150px above the bottom of the first screen so its
          top (handle, eyebrow, first line of the headline) peeks up and invites
          a scroll. */}
      <div className="relative z-10 -mt-[150px] rounded-t-[2rem] border-t border-lime/30 bg-ink px-5 pt-4 pb-14 shadow-[0_-30px_80px_rgb(0_0_0/0.6)] sm:px-8">
        <div aria-hidden className="neon-line absolute inset-x-10 top-0 h-px" />
        <div aria-hidden className="mx-auto mb-6 h-1 w-10 rounded-full bg-line-strong" />
        <HeroCopy locale={locale} compact />
      </div>
    </section>
  );
}

const REEL = [
  { src: "/media/reel-arrive.mp4", poster: "/media/reel-arrive-poster.jpg", shift: "translate-y-10", delay: "0.15s", wide: "hidden xl:block" },
  { src: "/media/hero.mp4", poster: "/media/hero-poster.jpg", shift: "-translate-y-6", delay: "0.3s", main: true },
  { src: "/media/reel-recover.mp4", poster: "/media/reel-recover-poster.jpg", shift: "translate-y-16", delay: "0.45s" },
];

function DesktopHero({ locale }: { locale: Locale }) {
  const labels = DICTS[locale].hero.reel;
  return (
    <section className="relative isolate hidden min-h-[max(100svh,760px)] overflow-hidden lg:block">
      {/* Ambient light: the blurred poster. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20 scale-125 bg-[url('/media/hero-poster.jpg')] bg-cover bg-center opacity-50 blur-[80px]"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/30 via-ink/60 to-ink" />

      <div className="mx-auto grid min-h-[max(100svh,760px)] max-w-[110rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-12 px-8 pt-20 xl:px-14">
        <div style={{ animation: "rise 0.5s var(--ease-out-expo) both" }}>
          <HeroCopy locale={locale} />
        </div>

        {/* The reel. Panel height follows the screen; width is half of it. */}
        <div aria-hidden className="flex items-center gap-4 [--reel-h:clamp(24rem,58svh,42rem)] xl:gap-5">
          {REEL.map((clip, i) => (
            <div key={clip.src} className={`${clip.wide ?? ""} ${clip.shift}`}>
              <div
                className={`relative overflow-hidden rounded-[1.75rem] border ${
                  clip.main
                    ? "h-[calc(var(--reel-h)*1.1)] w-[calc(var(--reel-h)*0.55)] border-lime/30 shadow-[0_0_0_1px_rgb(198_239_12/0.12),0_40px_120px_-20px_rgb(198_239_12/0.3)]"
                    : "h-[var(--reel-h)] w-[calc(var(--reel-h)/2)] border-line-strong shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)]"
                }`}
                style={{ animation: `rise 1.1s var(--ease-out-expo) ${clip.delay} both` }}
              >
                <HeroVideo src={clip.src} poster={clip.poster} />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent from-60% to-ink/70" />
                {clip.main && <div aria-hidden className="neon-line absolute inset-x-8 top-0 h-px" />}
                <p className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 px-5 pb-5 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-text/90">
                  <span className="text-lime tabular-nums">0{i + 1}</span>
                  <span aria-hidden className="h-px w-5 bg-text/40" />
                  {labels[i]}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <a
        href="#marquee"
        aria-hidden
        tabIndex={-1}
        className="absolute bottom-6 start-1/2 -translate-x-1/2 text-faint transition-colors hover:text-lime rtl:translate-x-1/2"
      >
        <ArrowDown className="h-5 w-5 animate-bounce" />
      </a>
    </section>
  );
}
