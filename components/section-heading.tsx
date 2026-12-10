import { Reveal } from "./reveal";

export function SectionHeading({
  eyebrow,
  title,
  body,
  align = "start",
}: {
  eyebrow: string;
  title: string;
  body?: string;
  align?: "start" | "center";
}) {
  return (
    <Reveal className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p className={`eyebrow flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`}>
        <span aria-hidden className="neon-line h-0.5 w-8" />
        {eyebrow}
      </p>
      <h2 className="display mt-4 text-5xl text-text sm:text-6xl lg:text-7xl">{title}</h2>
      {body && <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{body}</p>}
    </Reveal>
  );
}
