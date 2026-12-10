"use client";

import { useState } from "react";
import { MapPin, Navigation, Phone } from "lucide-react";
import { CONTACT } from "@/lib/data";
import { DICTS, type Locale } from "@/lib/i18n";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "./brand-icons";
import { telHref, useSiteData, waHref } from "@/lib/site-store";

/** Egyptian mobile numbers: 010, 011, 012 or 015 followed by 8 digits, with or without +20. */
function normalisePhone(raw: string): string | null {
  const digits = raw.replace(/[^\d]/g, "").replace(/^0020|^20/, "0");
  return /^01[0125]\d{8}$/.test(digits) ? digits : null;
}

const field =
  "mt-2 block h-12 w-full rounded-xl border border-line-strong bg-ink px-4 text-base text-text placeholder:text-faint transition focus:border-lime focus:outline-none focus:ring-2 focus:ring-lime/30";

export function Visit({ locale, heading = true }: { locale: Locale; heading?: boolean }) {
  const t = DICTS[locale];
  const v = t.visit;
  const d = useSiteData();
  const [section, setSection] = useState<"men" | "ladies">("men");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = normalisePhone(String(data.get("phone") ?? ""));
    const next = { name: name ? undefined : v.errName, phone: phone ? undefined : v.errPhone };
    setErrors(next);
    if (next.name || next.phone) {
      (e.currentTarget.elements.namedItem(next.name ? "name" : "phone") as HTMLInputElement)?.focus();
      return;
    }
    // Phase 2 will also save this as a lead in D1 before opening WhatsApp.
    const text = v.message({
      name,
      phone: phone!,
      section: t.status[section],
      interest: String(data.get("interest")),
      when: String(data.get("when")),
    });
    window.open(waHref(d, text), "_blank", "noopener");
  };

  return (
    <section id="visit" className={`relative bg-ink ${heading ? "py-24 lg:py-32" : "pb-24 pt-4 lg:pb-32"}`}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {heading && <SectionHeading eyebrow={v.eyebrow} title={v.title} body={v.body} />}

        <div className={`${heading ? "mt-14" : ""} grid gap-4 lg:grid-cols-2`}>
          {/* Booking form */}
          <Reveal>
            <form onSubmit={onSubmit} noValidate className="h-full rounded-3xl border border-line bg-surface p-6 sm:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="v-name" className="text-sm font-semibold text-muted">{v.name}</label>
                  <input
                    id="v-name"
                    name="name"
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "v-name-err" : undefined}
                    className={field}
                  />
                  {errors.name && <p id="v-name-err" className="mt-1.5 text-sm text-red-400">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="v-phone" className="text-sm font-semibold text-muted">{v.phone}</label>
                  <input
                    id="v-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="010 1234 5678"
                    dir="ltr"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "v-phone-err" : undefined}
                    className={`${field} rtl:text-end`}
                  />
                  {errors.phone && <p id="v-phone-err" className="mt-1.5 text-sm text-red-400">{errors.phone}</p>}
                </div>
              </div>

              <fieldset className="mt-5">
                <legend className="text-sm font-semibold text-muted">{v.section}</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["men", "ladies"] as const).map((s) => (
                    <label
                      key={s}
                      className={`flex h-12 cursor-pointer items-center justify-center rounded-xl border text-sm font-bold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-lime/40 ${
                        section === s ? "border-lime bg-lime/10 text-lime" : "border-line-strong text-text"
                      }`}
                    >
                      <input
                        type="radio"
                        name="section"
                        value={s}
                        checked={section === s}
                        onChange={() => setSection(s)}
                        className="sr-only"
                      />
                      {t.status[s]}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="v-interest" className="text-sm font-semibold text-muted">{v.interest}</label>
                  <select id="v-interest" name="interest" className={field}>
                    {v.interests.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="v-when" className="text-sm font-semibold text-muted">{v.when}</label>
                  <select id="v-when" name="when" className={field}>
                    {v.whens.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="mt-8 inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-lime text-base font-bold text-ink shadow-[0_0_40px_rgb(198_239_12/0.3)] transition hover:bg-lime-soft"
              >
                <WhatsAppIcon className="h-5 w-5" />
                {v.send}
              </button>
            </form>
          </Reveal>

          {/* Map and contact */}
          <Reveal delay={120}>
            <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface">
              <div className="relative min-h-72 flex-1">
                <iframe
                  title={d.content.address[locale]}
                  src={CONTACT.mapEmbed}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 h-full w-full border-0 [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.6)_brightness(0.9)]"
                />
              </div>
              <div className="grid gap-5 p-6 sm:p-8">
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-lime" />
                  <div>
                    <p className="text-xs font-semibold text-faint">{v.addressLabel}</p>
                    <p className="mt-1 font-semibold text-text">{d.content.address[locale]}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <a href={d.content.maps} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-lime text-sm font-bold text-ink hover:bg-lime-soft">
                    <Navigation className="h-4 w-4" /> {v.directions}
                  </a>
                  <a href={telHref(d)} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-line-strong text-sm font-bold text-text hover:border-lime hover:text-lime">
                    <Phone className="h-4 w-4" /> {v.call}
                  </a>
                  <a href={waHref(d)} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-line-strong text-sm font-bold text-text hover:border-lime hover:text-lime">
                    <WhatsAppIcon className="h-4 w-4" /> {v.whatsapp}
                  </a>
                </div>
                <div className="flex items-center justify-between border-t border-line pt-5">
                  <p className="text-sm font-semibold text-muted">{v.follow}</p>
                  <div className="flex gap-2">
                    {[
                      { href: d.content.instagram, label: "Instagram", Icon: InstagramIcon },
                      { href: d.content.facebook, label: "Facebook", Icon: FacebookIcon },
                      { href: d.content.tiktok, label: "TikTok", Icon: TikTokIcon },
                    ].map(({ href, label, Icon }) => (
                      <a key={label} href={href} aria-label={label} className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-text/80 hover:border-lime hover:text-lime">
                        <Icon className="h-4 w-4" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
