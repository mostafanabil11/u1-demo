"use client";

import { useEffect, useRef } from "react";

/**
 * A looping, muted hero clip. The phone hero uses one; the desktop hero shows
 * three side by side.
 *
 * None of them autoplays from markup: each starts itself only when it is
 * actually displayed (hidden copies are display:none) and on screen, so a
 * phone visitor downloads one video, not four, and clips pause once scrolled
 * past. Anyone who asked their system for reduced motion gets the poster.
 */
export function HeroVideo({
  src = "/media/hero.mp4",
  poster = "/media/hero-poster.jpg",
  className = "",
}: {
  src?: string;
  poster?: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Breakpoints where a copy can appear or disappear.
    const queries = ["(min-width: 1024px)", "(min-width: 1280px)"].map((q) => window.matchMedia(q));
    let inView = true;
    // Browsers only autoplay muted video; set it here too, not just in markup.
    video.muted = true;

    const sync = () => {
      const shown = video.getClientRects().length > 0;
      if (shown && inView && !reduce.matches) {
        video.preload = "auto";
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    io.observe(video);
    sync();
    // Breakpoint events are enough in browsers; resize is the backstop.
    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(sync, 150);
    };
    for (const q of [reduce, ...queries]) q.addEventListener("change", sync);
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      for (const q of [reduce, ...queries]) q.removeEventListener("change", sync);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <video
      ref={ref}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
      muted
      loop
      playsInline
      preload="none"
      poster={poster}
      aria-hidden
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
