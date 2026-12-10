/**
 * The header of every page except the homepage: eyebrow, page title (the h1)
 * and an intro line over a dimmed photo of the club. Sections that follow it
 * hide their own titles, so each page has exactly one.
 */
export function PageHero({
  eyebrow,
  title,
  body,
  image,
  children,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  image?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden pb-10 pt-32 lg:pb-14 lg:pt-44">
      {image && (
        <img
          src={image}
          alt=""
          aria-hidden
          className="absolute inset-0 -z-20 h-full w-full scale-105 object-cover opacity-40 blur-[2px]"
        />
      )}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/60 via-ink/80 to-ink" />
      <div aria-hidden className="absolute -top-40 start-1/4 -z-10 h-80 w-[40rem] rounded-full bg-lime/10 blur-[120px]" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8" style={{ animation: "rise 0.35s var(--ease-out-expo) both" }}>
        <p className="eyebrow flex items-center gap-3">
          <span aria-hidden className="neon-line h-0.5 w-8" />
          {eyebrow}
        </p>
        <h1 className="display mt-4 max-w-4xl text-[clamp(3.25rem,11vw,7.5rem)] text-text">{title}</h1>
        {body && <p className="mt-5 max-w-2xl text-base leading-relaxed text-text/75 sm:text-lg">{body}</p>}
        {children}
      </div>
    </section>
  );
}
