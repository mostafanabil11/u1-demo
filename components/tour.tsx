"use client";

import { useRef, useState } from "react";
import { Play, X } from "lucide-react";
import { GALLERY } from "@/lib/data";
import { DICTS, type Locale } from "@/lib/i18n";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";

export function Tour({ locale }: { locale: Locale }) {
  const t = DICTS[locale].tour;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);

  const play = () => {
    const video = videoRef.current;
    if (!video) return;
    setPlaying(true);
    // Bring the panel into view when started from the desktop button beside it.
    video.scrollIntoView({ behavior: "smooth", block: "nearest" });
    // The clip has no audio track and is marked muted, so no browser's
    // autoplay rules can refuse it; if playback still fails, show the button again.
    video.play().catch(() => setPlaying(false));
  };

  return (
    <section id="tour" className="relative border-y border-line bg-surface py-24 lg:py-32">
      {/* The video column has a fixed width: an `auto` column sized itself to
          the panel's content, and the panel (w-full of that column) had none,
          so it collapsed to zero width on desktop. */}
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_24rem] lg:gap-20">
        <div>
          <SectionHeading eyebrow={t.eyebrow} title={t.title} body={t.body} />
          <Reveal className="mt-10 hidden lg:block">
            <button
              type="button"
              onClick={play}
              className="inline-flex h-14 items-center gap-3 rounded-full bg-lime px-8 text-base font-bold text-ink hover:bg-lime-soft"
            >
              <Play className="h-5 w-5 fill-current" />
              {t.play}
            </button>
          </Reveal>
        </div>

        <Reveal className="mx-auto w-full max-w-sm">
          <div className="relative aspect-[9/16] overflow-hidden rounded-[2rem] border border-line-strong bg-ink shadow-[0_40px_120px_-30px_rgb(198_239_12/0.3)]">
            <video
              ref={videoRef}
              className="absolute inset-0 h-full w-full object-cover"
              src="/media/tour.mp4"
              poster="/media/stills/exterior.webp"
              playsInline
              muted
              preload="metadata"
              controls={playing}
              onEnded={() => setPlaying(false)}
            />
            {!playing && (
              <button
                type="button"
                onClick={play}
                aria-label={t.play}
                className="group absolute inset-0 grid place-items-center bg-ink/30 transition hover:bg-ink/10"
              >
                <span className="grid h-20 w-20 place-items-center rounded-full bg-lime text-ink shadow-[0_0_60px_rgb(198_239_12/0.6)] transition-transform group-hover:scale-110">
                  <Play className="ms-1 h-8 w-8 fill-current" />
                </span>
              </button>
            )}
          </div>
        </Reveal>
      </div>

      {/* Photo strip, scrolls sideways */}
      <div className="mt-16">
        <p className="eyebrow mx-auto max-w-7xl px-5 sm:px-8">{t.gallery}</p>
        <ul className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:px-8 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          {GALLERY.map((src) => (
            <li key={src} className="shrink-0 snap-start">
              <button
                type="button"
                onClick={() => setLightbox(src)}
                className="group block h-72 w-44 overflow-hidden rounded-2xl border border-line sm:h-80 sm:w-48"
              >
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  width={720}
                  height={1280}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] grid place-items-center bg-ink/95 p-4 backdrop-blur-xl"
          onClick={() => setLightbox(null)}
          onKeyDown={(e) => e.key === "Escape" && setLightbox(null)}
        >
          <img src={lightbox} alt="" className="max-h-[90svh] w-auto rounded-3xl border border-line-strong" />
          <button
            type="button"
            autoFocus
            aria-label="Close"
            onClick={() => setLightbox(null)}
            className="absolute end-5 top-5 grid h-12 w-12 place-items-center rounded-full border border-line-strong bg-ink text-text"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}
