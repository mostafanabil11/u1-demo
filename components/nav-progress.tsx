"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { PageSkeleton } from "./page-skeleton";

/**
 * What a tap on a link shows while the next page is on its way: a loading
 * skeleton over the page (the header stays on top) and a thin lime bar
 * across the top.
 *
 * Both start the moment the link is tapped but only fade in after a beat, so
 * when the next page is already fetched (a fast connection) it replaces the
 * old one before either shows. On slow mobile data the old page is covered at
 * once instead of sitting there looking frozen.
 */
export function NavProgress({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const safety = useRef(0);

  useEffect(() => {
    // Capture phase: Link cancels the click's default before it bubbles.
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      setState("loading");
      window.clearTimeout(safety.current);
      safety.current = window.setTimeout(() => setState("idle"), 10000);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(safety.current);
    };
  }, []);

  // The new page is here: finish the bar and lift the skeleton.
  useEffect(() => {
    window.clearTimeout(safety.current);
    setState((s) => (s === "loading" ? "done" : "idle"));
    const t = window.setTimeout(() => setState("idle"), 400);
    return () => window.clearTimeout(t);
  }, [pathname]);

  if (state === "idle") return null;
  const loading = state === "loading";
  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 z-[45] overflow-hidden bg-ink"
        style={
          loading
            ? { animation: "fade-in 0.18s ease-out 0.08s both" }
            : { opacity: 0, transition: "opacity 0.2s ease-out" }
        }
      >
        <PageSkeleton locale={locale} />
      </div>
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
        <div
          className="h-full origin-left bg-lime shadow-[0_0_12px_rgb(198_239_12/0.8)] rtl:origin-right"
          style={
            loading
              ? { animation: "nav-progress 8s cubic-bezier(0.1, 0.7, 0.3, 1) 0.15s both" }
              : { transform: "scaleX(1)", opacity: 0, transition: "transform 0.2s ease-out, opacity 0.3s ease-out 0.15s" }
          }
        />
      </div>
    </>
  );
}
