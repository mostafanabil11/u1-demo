"use client";

import { useEffect, useRef } from "react";

/** Fades its child up into place the first time it scrolls into view. */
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
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    // Already on screen when the page loads? Play the entrance straight away
    // rather than waiting on the observer's first report.
    const r = el.getBoundingClientRect();
    const t = r.top < window.innerHeight && r.bottom > 0 ? window.setTimeout(() => el.classList.add("is-in"), 60) : 0;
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
