import { DICTS, type Locale } from "@/lib/i18n";
import { LogoMark } from "./logo";
import { Reveal } from "./reveal";

export function Marquee({ locale }: { locale: Locale }) {
  const items = DICTS[locale].marquee;
  // Rendered twice so the -50% loop is seamless.
  const row = [...items, ...items];
  return (
    <div id="marquee" className="relative overflow-hidden border-y border-lime/40 bg-lime py-4 text-ink">
      <div className="marquee-track flex w-max animate-marquee items-center gap-8" aria-hidden>
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-8">
            <span className="display text-3xl whitespace-nowrap sm:text-4xl">{item}</span>
            <LogoMark className="h-5 w-auto text-ink/80" title="" />
          </span>
        ))}
      </div>
      <p className="sr-only">{items.join(" · ")}</p>
    </div>
  );
}

export function Stats({ locale }: { locale: Locale }) {
  const stats = DICTS[locale].stats;
  return (
    <section aria-label="U1 in numbers" className="border-b border-line bg-ink">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal
            as="li"
            key={s.label}
            delay={i * 80}
            className="border-line px-5 py-10 sm:px-8 lg:py-14 [&:not(:nth-child(2n))]:border-e lg:[&:not(:last-child)]:border-e max-lg:[&:nth-child(-n+2)]:border-b"
          >
            <p className="display text-6xl text-text lg:text-7xl" dir="ltr">
              <span className="inline-block">{s.value}</span>
              {s.unit && <span className="ms-1 text-3xl text-lime lg:text-4xl">{s.unit}</span>}
            </p>
            <p className="mt-3 max-w-[16ch] text-sm leading-snug text-muted">{s.label}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
