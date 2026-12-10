import type { Locale } from "@/lib/i18n";

/**
 * Grey blocks in the shape of a page hero and its first section, gently
 * pulsing. NavProgress lays it over the page while the next page is on its
 * way; the header stays on top of it.
 */
export function PageSkeleton({ locale }: { locale: Locale }) {
  return (
    <>
      <div aria-busy="true">
        <span className="sr-only" role="status">
          {locale === "ar" ? "جارٍ التحميل" : "Loading"}
        </span>
        <section aria-hidden className="relative isolate overflow-hidden pb-10 pt-32 lg:pb-14 lg:pt-44">
          <div className="glow absolute -top-40 start-1/4 -z-10 h-80 w-[40rem] text-lime/15" />
          <div className="mx-auto max-w-7xl animate-pulse px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-8 rounded-full bg-lime/50" />
              <span className="h-3 w-28 rounded-full bg-surface-3" />
            </div>
            <div className="mt-5 h-[clamp(2.6rem,9vw,6rem)] w-[85%] max-w-3xl rounded-xl bg-surface-3" />
            <div className="mt-3 h-[clamp(2.6rem,9vw,6rem)] w-[55%] max-w-xl rounded-xl bg-surface-3" />
            <div className="mt-7 max-w-2xl space-y-3">
              <div className="h-3.5 w-full rounded-full bg-surface-2" />
              <div className="h-3.5 w-[92%] rounded-full bg-surface-2" />
              <div className="h-3.5 w-[60%] rounded-full bg-surface-2" />
            </div>
            <div className="mt-8 h-11 w-56 rounded-full border border-line bg-surface" />
          </div>
        </section>
        <section aria-hidden className="mx-auto max-w-7xl animate-pulse px-5 pb-24 sm:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="h-72 rounded-3xl border border-line bg-surface" />
            <div className="hidden h-72 rounded-3xl border border-line bg-surface sm:block" />
            <div className="hidden h-72 rounded-3xl border border-line bg-surface lg:block" />
          </div>
        </section>
      </div>
    </>
  );
}
