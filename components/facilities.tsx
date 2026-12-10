import { FACILITY_IMAGES, type FacilityKey } from "@/lib/data";
import { DICTS, type Locale } from "@/lib/i18n";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

// Bento layout: the training floor leads, the spa is the tall second tile.
const TILES: { key: FacilityKey; className: string }[] = [
  { key: "floor", className: "col-span-2 row-span-2" },
  { key: "spa", className: "row-span-2" },
  { key: "weights", className: "" },
  { key: "lockers", className: "" },
  { key: "kids", className: "col-span-2" },
  { key: "cafe", className: "col-span-2 lg:col-span-2" },
];

export function Facilities({ locale, heading = true }: { locale: Locale; heading?: boolean }) {
  const t = DICTS[locale].facilities;
  return (
    <section id="facilities" className={`relative bg-ink ${heading ? "py-24 lg:py-32" : "pb-24 pt-4 lg:pb-32"}`}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {heading && <SectionHeading eyebrow={t.eyebrow} title={t.title} body={t.body} />}

        <div className={`${heading ? "mt-14" : ""} grid auto-rows-[200px] grid-cols-2 gap-3 sm:auto-rows-[240px] lg:auto-rows-[260px] lg:grid-cols-4 lg:gap-4`}>
          {TILES.map(({ key, className }, i) => (
            <Reveal key={key} delay={(i % 3) * 90} className={`${className} h-full`}>
              <figure className="group relative h-full overflow-hidden rounded-3xl border border-line bg-surface">
                <img
                  src={FACILITY_IMAGES[key]}
                  alt=""
                  loading="lazy"
                  width={720}
                  height={1280}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-105"
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 p-5 lg:p-6">
                  <h3 className="display text-2xl text-text lg:text-3xl">{t.items[key].title}</h3>
                  <p className="mt-1.5 max-w-sm text-sm leading-snug text-text/70 max-sm:line-clamp-2">
                    {t.items[key].body}
                  </p>
                </figcaption>
                <span
                  aria-hidden
                  className="neon-line absolute inset-x-6 top-0 h-px scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
                />
              </figure>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-16">
          <p className="eyebrow text-center">{t.servicesTitle}</p>
          <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
            {t.services.map((s) => (
              <li
                key={s}
                className="rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-text/90"
              >
                {s}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
