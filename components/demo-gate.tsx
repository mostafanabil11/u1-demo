"use client";

import { useLayoutEffect, useState } from "react";
import { LogoMark } from "./logo";

const STORAGE_KEY = "u1-demo-ok";

/**
 * Runs in <head> before first paint: if the visitor already accepted the notice in this tab,
 * mark <html> so the gate is hidden by CSS and never flashes on reloads or deep links.
 */
export const demoGateScript = `(function(){try{if(sessionStorage.getItem("${STORAGE_KEY}"))document.documentElement.setAttribute("data-demo-ok","")}catch(e){}})()`;

/**
 * Full-screen notice shown before the site: this is a demo, not U1 Gym's official site, and
 * not owned by the gym yet. The visitor must agree to continue. Remembered per browser tab
 * (sessionStorage), so a new visit shows it again. Always in Arabic (with an English line),
 * on the English pages too.
 */
export function DemoGate() {
  const [dismissed, setDismissed] = useState(false);

  // Already accepted in this tab: drop the (CSS-hidden) gate from the DOM. Also re-applies the
  // <html> flag after React's dev-mode remount clears it.
  useLayoutEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) {
        document.documentElement.setAttribute("data-demo-ok", "");
        setDismissed(true);
      }
    } catch {
      /* storage blocked: keep showing the gate */
    }
  }, []);

  if (dismissed) return null;

  const accept = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* storage blocked: still let them in for this page view */
    }
    document.documentElement.setAttribute("data-demo-ok", "");
    setDismissed(true);
  };

  return (
    <div
      className="demo-gate fixed inset-0 z-[1000] flex items-center justify-center overflow-y-auto bg-ink/95 p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-gate-title"
      aria-describedby="demo-gate-body"
      lang="ar"
      dir="rtl"
    >
      <div className="demo-gate-card relative my-auto w-full max-w-[560px] overflow-hidden rounded-[28px] border border-line-strong bg-surface p-7 text-center shadow-2xl sm:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-80 -translate-x-1/2 rounded-full bg-lime/15 blur-[80px]"
        />

        <div className="relative">
          <div className="flex justify-center">
            <LogoMark className="h-10 w-auto text-lime" />
          </div>

          <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-lime/40 bg-lime/10 px-4 py-1.5 text-[13px] font-semibold text-lime">
            <span aria-hidden className="size-1.5 rounded-full bg-lime" />
            نسخة تجريبية · DEMO
          </div>

          <h1 id="demo-gate-title" className="display mt-5 text-[28px] text-text sm:text-[34px]">
            تنبيه مهم قبل الدخول
          </h1>

          <div id="demo-gate-body" className="mt-5 space-y-4 text-[15px] leading-8 text-muted sm:text-base">
            <p>
              هذا الموقع <strong className="font-semibold text-text">نسخة تجريبية (Demo) للعرض فقط</strong>، وهو{" "}
              <strong className="font-semibold text-text">ليس الموقع الرسمي</strong>{" "}
              <span className="whitespace-nowrap">
                لـ <bdi>U1 Gym</bdi>،
              </span>{" "}
              و
              <strong className="font-semibold text-text">غير تابع أو مملوك للجيم حتى الآن</strong>.
            </p>
            <p className="text-faint">الأسعار والمواعيد والمعلومات المعروضة للتوضيح فقط، وقد لا تكون دقيقة.</p>
            <p lang="en" dir="ltr" className="border-t border-line pt-4 text-[13px] leading-6 text-faint">
              This website is a demo for preview purposes only. It is not the official U1 Gym website and is not
              affiliated with or owned by the gym yet.
            </p>
          </div>

          <button
            type="button"
            autoFocus
            onClick={accept}
            className="mt-8 inline-flex h-14 w-full items-center justify-center rounded-full bg-lime px-8 text-base font-bold text-ink shadow-[0_0_40px_rgb(198_239_12/0.3)] transition hover:bg-lime-soft sm:w-auto sm:min-w-[260px]"
          >
            موافق، متابعة إلى الموقع
          </button>
        </div>
      </div>
    </div>
  );
}
