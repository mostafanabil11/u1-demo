// The U1 mark, traced to polygons from the gym's own logo artwork, so it stays
// sharp at any size and takes its colour from CSS (currentColor).
const MARK =
  "M1 37 L23 255 L203 320 L323 234 L280 22 L149 4 L124 87 L173 118 L236 87 L234 183 L178 227 L86 183 L92 10 Z M453 0 L380 5 L314 47 L332 122 L391 86 L385 314 L480 313 Z";

export function LogoMark({ className = "", title = "U1 Gym" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 480 320" className={className} role="img" aria-label={title} fill="currentColor">
      <path d={MARK} />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} dir="ltr">
      <LogoMark className="h-7 w-auto text-lime" />
      <span className="font-display text-[1.35rem] leading-none font-extrabold tracking-wide text-text uppercase">
        Gym
      </span>
    </span>
  );
}
