"use client";

import { useEffect, useState } from "react";
import { ADMIN_DICTS } from "@/lib/admin-i18n";
import { saveSiteData, useSiteData, type SiteContent } from "@/lib/site-store";
import type { ScreenProps } from "./admin-app";
import { BilingualField, Field, GhostButton, inputClass, Portal, PrimaryButton, ScreenHeader, useToast } from "./ui";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-surface p-5 sm:p-7">
      <h2 className="eyebrow">{title}</h2>
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  );
}

export function ContentScreen({ locale }: ScreenProps) {
  const a = ADMIN_DICTS[locale];
  const c = a.content;
  const data = useSiteData();
  const toast = useToast();
  const [draft, setDraft] = useState<SiteContent>(data.content);
  // Follow the saved version when it changes (first load, or another tab saved).
  useEffect(() => setDraft(data.content), [data.content]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(data.content);
  const set = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => setDraft({ ...draft, [key]: value });

  const text = (key: "phone" | "instagram" | "facebook" | "tiktok" | "maps", label: string, type = "url") => (
    <Field label={label}>
      {(id) => <input id={id} type={type} dir="ltr" value={draft[key]} onChange={(e) => set(key, e.target.value)} className={inputClass} />}
    </Field>
  );

  return (
    <div>
      <ScreenHeader title={c.title} sub={c.sub} />

      <div className="mt-10 space-y-4">
        <Card title={c.hero}>
          <BilingualField labelEn={`${c.heroLine1} · ${a.english}`} labelAr={`${c.heroLine1} · ${a.arabic}`} value={draft.heroLine1} onChange={(v) => set("heroLine1", v)} />
          <BilingualField labelEn={`${c.heroLine2} · ${a.english}`} labelAr={`${c.heroLine2} · ${a.arabic}`} value={draft.heroLine2} onChange={(v) => set("heroLine2", v)} />
          <BilingualField
            labelEn={`${c.heroBody} · ${a.english}`}
            labelAr={`${c.heroBody} · ${a.arabic}`}
            value={draft.heroBody}
            onChange={(v) => set("heroBody", v)}
            multiline
          />
        </Card>

        <Card title={c.contact}>
          <div className="grid gap-5 sm:grid-cols-2">
            {text("phone", c.phone, "tel")}
            <Field label={c.whatsapp} hint={c.whatsappHint}>
              {(id) => (
                <input
                  id={id}
                  inputMode="numeric"
                  dir="ltr"
                  value={draft.whatsapp}
                  onChange={(e) => set("whatsapp", e.target.value.replace(/[^\d]/g, ""))}
                  className={inputClass}
                />
              )}
            </Field>
          </div>
          <BilingualField labelEn={`${c.address} · ${a.english}`} labelAr={`${c.address} · ${a.arabic}`} value={draft.address} onChange={(v) => set("address", v)} />
        </Card>

        <Card title={c.social}>
          <div className="grid gap-5 sm:grid-cols-2">
            {text("instagram", c.instagram)}
            {text("facebook", c.facebook)}
            {text("tiktok", c.tiktok)}
            {text("maps", c.maps)}
          </div>
        </Card>
      </div>

      {/* Save bar, only while there are unsaved edits */}
      <Portal>
      <div
        className={`fixed inset-x-3 bottom-20 z-30 mx-auto max-w-xl transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] lg:bottom-6 lg:start-[calc(17rem+1.5rem)] lg:end-6 lg:mx-auto ${
          dirty ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        <div className="flex items-center justify-between gap-3 rounded-full border border-lime/40 bg-ink/95 py-2 pe-2 ps-5 shadow-[0_10px_40px_rgb(0_0_0/0.6)] backdrop-blur">
          <span className="text-sm font-semibold text-text">{c.unsaved}</span>
          <div className="flex gap-2">
            <GhostButton onClick={() => setDraft(data.content)} className="h-10 px-4">
              {c.discard}
            </GhostButton>
            <PrimaryButton
              onClick={() => {
                saveSiteData({ ...data, content: draft });
                toast(a.saved);
              }}
              className="h-10 px-5"
            >
              {c.saveAll}
            </PrimaryButton>
          </div>
        </div>
      </div>
      </Portal>
    </div>
  );
}
