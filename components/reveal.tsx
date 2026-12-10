"use client";

import { useEffect, useRef } from "react";

// False until the first page has mounted. Every Reveal on that page runs its
// effect in the same commit, before this timer fires; any Reveal mounted later
// arrived through an in-app page switch.
let booted = false;

/**
 * Fades its child up into place the first time it scrolls into view.
 *
 * On the first page of a visit, whatever is already on screen plays the
 * entrance. After a page switch, whatever is on screen shows at once, so the
 * new page never looks like it is still loading; only what you scroll down to
 * rises in.
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
  margin = "0px 0px -10% 0px",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section" | "article" | "p" | "span";
  /** IntersectionObserver rootMargin: how far into the screen it must come first. */
  margin?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const showNow = () => {
      el.style.transition = "none";
      el.classList.add("is-in");
      void el.offsetHeight; // apply it without animating
      el.style.transition = "";
    };
    // After a page switch, anything that is in view within the first moments
    // (a footer link scrolls the new page back to the top a beat later) is
    // part of the page arriving, not something scrolled to: show it at once.
    const softUntil = booted ? performance.now() + 600 : 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (performance.now() < softUntil) showNow();
          else el.classList.add("is-in");
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    const onScreen = () => {
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight && r.bottom > 0;
    };
    let t = 0;
    if (!booted) {
      window.setTimeout(() => (booted = true), 0);
      io.observe(el);
      // Already on screen when the page loads? Play the entrance straight away
      // rather than waiting on the observer's first report.
      if (onScreen()) t = window.setTimeout(() => el.classList.add("is-in"), 60);
    } else if (onScreen()) {
      showNow();
    } else {
      io.observe(el);
    }
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, [margin]);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
