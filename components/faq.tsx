import { Plus } from "lucide-react";
import { DICTS, type Locale } from "@/lib/i18n";
import { Reveal } from "./reveal";

/** Membership questions. Native <details>, so it works without JavaScript and with a keyboard. */
export function MembershipFaq({ locale }: { locale: Locale }) {
  const f = DICTS[locale].plans.faq;
  return (
    <section className="px-5 pb-24 sm:px-8 lg:pb-32">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <Reveal>
          <h2 className="display text-5xl text-text sm:text-6xl">{f.title}</h2>
        </Reveal>
        <Reveal delay={80}>
          <div className="divide-y divide-line border-y border-line">
            {f.items.map(({ q, a }) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-bold text-text transition-colors hover:text-lime [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-strong text-lime transition-transform duration-300 group-open:rotate-45">
                    <Plus className="h-4 w-4" />
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
