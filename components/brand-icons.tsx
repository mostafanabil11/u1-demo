// Social icons, drawn as simple outlines to match the lucide set used elsewhere.
type P = { className?: string };
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function InstagramIcon({ className }: P) {
  return (
    <svg {...base} className={className}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="0.6" fill="currentColor" />
    </svg>
  );
}

export function FacebookIcon({ className }: P) {
  return (
    <svg {...base} className={className}>
      <path d="M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5.5v4H8v7h4v-7h3l.5-4H12V7.8c0-.7.6-1.3 1.3-1.3H15V3Z" />
    </svg>
  );
}

export function TikTokIcon({ className }: P) {
  return (
    <svg {...base} className={className}>
      <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" />
      <path d="M14 3c.4 2.8 2.3 4.6 5 4.8" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: P) {
  return (
    <svg {...base} className={className}>
      <path d="M3.5 20.5 5 16.3A8.5 8.5 0 1 1 8 19.2l-4.5 1.3Z" />
      <path d="M9 8.6c0-.3.3-.6.6-.6h.8c.2 0 .4.1.5.3l.7 1.6c.1.2 0 .5-.1.7l-.5.6a5.5 5.5 0 0 0 2.6 2.6l.6-.5c.2-.1.5-.2.7-.1l1.6.7c.2.1.3.3.3.5v.8c0 .3-.3.6-.6.6A6.6 6.6 0 0 1 9 8.6Z" />
    </svg>
  );
}
