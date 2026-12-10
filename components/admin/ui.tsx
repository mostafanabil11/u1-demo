"use client";

import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Minus, Plus, X } from "lucide-react";

// Small building blocks shared by every admin screen.

export const inputClass =
  "block h-12 w-full rounded-xl border border-line-strong bg-ink px-4 text-base text-text placeholder:text-faint transition focus:border-lime focus:outline-none focus:ring-2 focus:ring-lime/25";

export function Field({
  label,
  hint,
  error,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  error?: string;
  children: (id: string) => React.ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-semibold text-muted">
        {label}
      </label>
      <div className="mt-2">{children(id)}</div>
      {error ? (
        <p className="mt-1.5 text-sm font-semibold text-[#ff8a7a]">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-faint">{hint}</p>
      ) : null}
    </div>
  );
}

/** A whole-pounds number field that may be left empty (empty reads as 0). */
export function MoneyInput({
  id,
  value,
  onChange,
  suffix,
  placeholder,
}: {
  id: string;
  value: number;
  onChange: (n: number) => void;
  suffix?: string;
  placeholder?: string;
}) {
  return (
    <div className="relative" dir="ltr">
      <input
        id={id}
        inputMode="numeric"
        value={value ? new Intl.NumberFormat("en-US").format(value) : ""}
        placeholder={placeholder}
        onChange={(e) => onChange(Number(e.target.value.replace(/[^\d]/g, "").slice(0, 7)) || 0)}
        className={`${inputClass} tabular-nums ${suffix ? "pe-14" : ""}`}
      />
      {suffix && <span className="pointer-events-none absolute inset-y-0 end-4 grid place-items-center text-sm text-faint">{suffix}</span>}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  small = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={`relative shrink-0 rounded-full transition-colors duration-300 ${checked ? "bg-lime" : "bg-surface-3"} ${
        small ? "h-6 w-11" : "h-7 w-12"
      }`}
    >
      <span
        className={`absolute top-1 rounded-full shadow transition-all duration-300 ease-[var(--ease-out-expo)] ${
          checked ? "bg-ink" : "bg-faint"
        } ${small ? "h-4 w-4" : "h-5 w-5"} ${
          checked ? (small ? "start-6" : "start-6") : "start-1"
        }`}
      />
    </button>
  );
}

/** A labelled row with a switch at the end, for drawer forms. */
export function SwitchRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-line bg-ink px-4 py-3.5">
      <span className="text-sm font-semibold text-text">{label}</span>
      <Switch checked={checked} onChange={onChange} label={label} />
    </label>
  );
}

export function Stepper({ label, value, onChange, max = 99 }: { label: string; value: number; onChange: (n: number) => void; max?: number }) {
  return (
    <div className={`flex items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 transition-colors ${value > 0 ? "border-lime/30 bg-lime/5" : "border-line bg-ink"}`}>
      <span className={`text-sm font-semibold ${value > 0 ? "text-text" : "text-muted"}`}>{label}</span>
      <span className="flex items-center gap-1" dir="ltr">
        <button
          type="button"
          aria-label={`${label} −`}
          onClick={() => onChange(Math.max(0, value - 1))}
          className="grid h-8 w-8 place-items-center rounded-full border border-line-strong text-muted transition hover:border-lime hover:text-lime disabled:opacity-30"
          disabled={value === 0}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-7 text-center font-bold tabular-nums text-text">{value}</span>
        <button
          type="button"
          aria-label={`${label} +`}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="grid h-8 w-8 place-items-center rounded-full border border-line-strong text-muted transition hover:border-lime hover:text-lime"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </span>
    </div>
  );
}

export function PrimaryButton({ children, onClick, type = "button", className = "" }: { children: React.ReactNode; onClick?: () => void; type?: "button" | "submit"; className?: string }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-full bg-lime px-6 text-sm font-bold text-ink shadow-[0_0_30px_rgb(198_239_12/0.25)] transition hover:bg-lime-soft active:scale-[0.98] ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostButton({ children, onClick, className = "" }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-sm font-bold text-text transition hover:border-lime hover:text-lime active:scale-[0.98] ${className}`}
    >
      {children}
    </button>
  );
}

/** A delete button that needs a second tap within a few seconds. */
export function DeleteButton({ label, confirmLabel, onConfirm }: { label: string; confirmLabel: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = window.setTimeout(() => setArmed(false), 3500);
    return () => window.clearTimeout(id);
  }, [armed]);
  return (
    <button
      type="button"
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      className={`inline-flex h-12 items-center justify-center rounded-full px-4 text-sm font-bold transition ${
        armed ? "bg-[#ff5a45] text-ink" : "text-[#ff8a7a] hover:bg-[#ff5a45]/10"
      }`}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}

/**
 * The slide-in editor: a panel from the side on desktop, a sheet from the
 * bottom on phones. Escape or the backdrop closes it.
 */
export function Drawer({
  open,
  title,
  closeLabel,
  onClose,
  headerExtra,
  footer,
  children,
}: {
  open: boolean;
  title: string;
  closeLabel: string;
  onClose: () => void;
  headerExtra?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  // Kept mounted for the closing animation, then removed.
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(id);
    }
    setVisible(false);
    const id = window.setTimeout(() => setMounted(false), 450);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusId = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>("input, select, textarea")?.focus({ preventScroll: true }), 350);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      window.clearTimeout(focusId);
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={title}>
      <div
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-500 ${visible ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className={`absolute inset-x-0 bottom-0 top-8 flex flex-col overflow-hidden rounded-t-[2rem] border border-line-strong bg-surface shadow-2xl transition-transform duration-500 ease-[var(--ease-out-expo)] sm:inset-y-3 sm:end-3 sm:start-auto sm:top-3 sm:w-[30rem] sm:rounded-[2rem] ${
          visible ? "translate-x-0 translate-y-0" : "translate-y-full sm:translate-y-0 sm:translate-x-[110%] sm:rtl:-translate-x-[110%]"
        }`}
      >
        <div aria-hidden className="neon-line absolute inset-x-8 top-0 h-px" />
        <div aria-hidden className="mx-auto mt-3 h-1 w-10 rounded-full bg-line-strong sm:hidden" />
        <header className="flex items-center justify-between gap-4 px-6 pb-4 pt-4 sm:pt-6">
          <h2 className="display text-3xl text-text">{title}</h2>
          <div className="flex items-center gap-2">
            {headerExtra}
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-muted transition hover:border-lime hover:text-lime"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>
        <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-6 pb-8">{children}</div>
        {footer ? (
          <footer className="flex items-center justify-between gap-3 border-t border-line bg-ink/60 px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
            {footer}
          </footer>
        ) : (
          <div className="pb-[env(safe-area-inset-bottom)]" />
        )}
      </div>
    </div>,
    document.body,
  );
}

/**
 * Renders straight into <body>. Fixed-position bars need it: the screens'
 * entrance animation uses a transform, which would otherwise become their
 * containing block.
 */
export function Portal({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? createPortal(children, document.body) : null;
}

// "Saved" confirmations, shown at the bottom of the screen.
const ToastContext = createContext<(message: string) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);
  return (
    <ToastContext.Provider value={(message) => setToast({ id: Date.now(), message })}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[80] flex justify-center px-4 lg:bottom-8">
        {toast && (
          <p
            key={toast.id}
            className="inline-flex items-center gap-2.5 rounded-full border border-lime/40 bg-ink/95 px-5 py-3 text-sm font-semibold text-text shadow-[0_10px_40px_rgb(0_0_0/0.6)] backdrop-blur"
            style={{ animation: "rise 0.5s var(--ease-out-expo) both" }}
          >
            <span className="grid h-5 w-5 place-items-center rounded-full bg-lime text-ink">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            {toast.message}
          </p>
        )}
      </div>
    </ToastContext.Provider>
  );
}

/** Title, one line under it, and the main action, at the top of each screen. */
export function ScreenHeader({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="display text-5xl text-text sm:text-6xl">{title}</h1>
        {sub && <p className="mt-3 max-w-xl text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

/** Two inputs side by side: English and Arabic. */
export function BilingualField({
  labelEn,
  labelAr,
  value,
  onChange,
  error,
  multiline = false,
  placeholders,
}: {
  labelEn: string;
  labelAr: string;
  value: { en: string; ar: string };
  onChange: (v: { en: string; ar: string }) => void;
  error?: { en?: string; ar?: string };
  multiline?: boolean;
  placeholders?: { en: string; ar: string };
}) {
  const cls = multiline ? `${inputClass} h-28 resize-none py-3 leading-relaxed` : inputClass;
  return (
    <div className="grid gap-4">
      <Field label={labelEn} error={error?.en}>
        {(id) =>
          multiline ? (
            <textarea id={id} dir="ltr" lang="en" value={value.en} placeholder={placeholders?.en} onChange={(e) => onChange({ ...value, en: e.target.value })} className={cls} />
          ) : (
            <input id={id} dir="ltr" lang="en" value={value.en} placeholder={placeholders?.en} onChange={(e) => onChange({ ...value, en: e.target.value })} className={cls} />
          )
        }
      </Field>
      <Field label={labelAr} error={error?.ar}>
        {(id) =>
          multiline ? (
            <textarea id={id} dir="rtl" lang="ar" value={value.ar} placeholder={placeholders?.ar} onChange={(e) => onChange({ ...value, ar: e.target.value })} className={cls} />
          ) : (
            <input id={id} dir="rtl" lang="ar" value={value.ar} placeholder={placeholders?.ar} onChange={(e) => onChange({ ...value, ar: e.target.value })} className={cls} />
          )
        }
      </Field>
    </div>
  );
}
