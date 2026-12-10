# U1 Gym — rebuild plan

A new website and gym platform for **U1 Gym, Fayoum** (Dala, in front of
Al-Hayah Hospital 2), built from scratch to pitch to the owners. PrimeX is a
reference for ideas only; no PrimeX code, branding, photos or data come across.

**Rule for now:** everything runs locally. Nothing is deployed, and no
Cloudflare account is touched until we decide to go live.

---

## 1. Where things stand

| Done | Notes |
| --- | --- |
| Project scaffolded | Cloudflare's official Next.js starter (vinext + Vite), TypeScript, Tailwind v4. Package versions pinned. |
| Hero video edited | `public/media/hero.mp4`: 9.7 s seamless loop of the main floor and neon ceiling, no audio, 2.0 MB, 720×1280 portrait |
| Poster frame | `public/media/hero-poster.jpg`: shown while the video loads, and for anyone who has reduced motion turned on |
| Tour video | `public/media/tour.mp4`: the full 29 s walkthrough without the shoe close-up, no audio, 4.3 MB |
| 17 real photos from the video | `public/media/stills/*.webp`: exterior, reception, lounge, corridor, floor, neon, cardio, dumbbells, rack, pillar, lockers ×2, stairs, jacuzzi, kids area, cafe |

| Logo | Traced to a vector from the gym's artwork: `public/brand/u1-logo*.svg`, plus app icons and favicon |
| Public site v2 | Short homepage plus five pages (Memberships, Personal Training, The Club, Ladies, Visit), English and Arabic. See section 4. |
| Admin demo | `/admin` and `/ar/admin`: Overview, Plans, Offers, Personal training, Hours, Site content. Front-end only for now: edits are saved in the browser (`lib/site-store.ts`, localStorage) and show up on the site pages straight away. No login yet. Moves to D1 + staff login in phase 2. |

Source video: `Desktop/u1-images/MHGJ3195.MP4` (untouched). Copies of every
image, the logo files and the edited videos are in `Desktop/u1-images/`
(`logo/`, `photos/`, `edited-video/`).

Run locally: `npm run dev`, then open http://localhost:5173 (Arabic: `/ar`).

---

## 2. Architecture — all on Cloudflare

```
Browser ──► Cloudflare Worker (vinext: Next.js App Router)
              ├─ D1        database (SQLite) — members, plans, leads, content
              ├─ R2        uploaded files — coach photos, gallery, admin uploads
              ├─ Images    on-the-fly resizing of photos
              ├─ Assets    static files — hero/tour video, stills, fonts
              ├─ Cron      daily jobs — expiry reminders, freeze end, cleanup
              └─ Turnstile spam protection on public forms
```

| Piece | Choice | Why |
| --- | --- | --- |
| Framework | **vinext** (Cloudflare's Next.js engine, beta) | Cloudflare's recommended path for new Next.js apps. The code stays standard Next.js App Router, so if vinext gets in the way we switch to the OpenNext adapter without rewriting pages. |
| Database | **D1 + Drizzle ORM** | Native to Workers, free tier is plenty for one gym, and migrations are SQL files in the repo. Runs locally through Wrangler with no setup. |
| Files | **R2** | Admin uploads (coach photos, gallery). Simulated locally. |
| Auth | Own sessions in D1, httpOnly cookies, PBKDF2 via WebCrypto | No external auth service. bcrypt's native module does not run on Workers. |
| Email | Decide later (Cloudflare Email Service or Brevo) | Egyptian members live on WhatsApp, so email is secondary. |
| Analytics | Cloudflare Web Analytics | Free and cookie-less, so no consent banner needed. |
| Video | Static assets for now | 2 MB + 4.3 MB is fine. Cloudflare Stream only if they add many videos. |

**Local development:** `npm run dev` runs the Worker locally with D1, R2 and
Cron all simulated, and the data stays in `.wrangler/state`. A seed script fills
the database with U1's real plans, prices and hours.

---

## 3. Ideas taken from PrimeX (rewritten, not copied)

PrimeX's NestJS + MongoDB backend can't run on Workers, so we take the
*design*, not the code:

- **Feature flags.** Ship as a showcase site first and switch on member
  accounts and online payment later with a flag, not a rebuild.
- **The WhatsApp reservation funnel.** The visitor fills a short form, it is
  saved as a lead, a pre-filled WhatsApp message opens, and staff confirm.
  Payment is cash at the desk.
- **Membership tracking separate from online sales.** Staff record a
  subscription and a cash payment from the admin side.
- **The freeze logic:** freeze days per plan, start/end, and pushing the
  expiry date forward.
- **Guest invitations** as a counted allowance.
- **Admin areas:** dashboard, members, plans, coaches, content editor,
  enquiries inbox, staff accounts, audit log.
- **Hardening:** security headers, structured data (LocalBusiness / ExerciseGym)
  for Google, a sitemap, proper link previews.

Not taken: the clothing shop, multi-branch support, Paymob (possible later),
MongoDB/NestJS code.

---

## 4. The public site (English at `/`, Arabic at `/ar`)

English is the main language at `/`. Arabic (right-to-left, its own fonts)
lives at `/ar`, and each has its own root layout so `<html lang dir>` is right
from the first byte. Every string comes from one dictionary (`lib/i18n.ts`) so
the two stay in step.

**Look:** black, U1 neon lime, cinematic. It matches their Instagram (glowing
lime lines on black). Big condensed display type, thin neon rules echoing the
ceiling lights in the video, and real footage everywhere instead of stock.

### Pages (built)

The homepage is a short trailer that sells the club and hands people on; the
detail lives on its own page. Each page exists in English and in Arabic under
`/ar/...`. The navbar has five links (Memberships, Personal Training, The Club, Ladies,
Visit) plus the language switch and Join now, and highlights the current page.

| Page | What's on it |
| --- | --- |
| **Home** `/` | Hero video with live open/closed pills, marquee, key numbers, "Inside U1" (four photo cards: Personal Training, Spa & recovery, Ladies, Tour the club), memberships preview (3 months, Annual, Annual VIP, each opening that plan on the memberships page), "Today at U1" (today's hours for both sections, address, map, book a visit) |
| **Memberships** `/memberships` | Term tabs, plan card, comparison list, plan finder, FAQ, closing call to action. `#plan-<id>` opens a given plan. |
| **Personal Training** `/personal-training` | PT packages as published on their old site: Solo / Duo / Trio × 1–40 sessions, showing total, price per session and validity. No wording about what Duo and Trio mean until the gym confirms it. |
| **The Club** `/club` | Facilities grid and the services list, then the tour video and the photo gallery (no photo repeated) |
| **Ladies** `/ladies` | Welcome video from the coaches, ladies' hours with live status, book a ladies' visit |
| **Visit** `/visit` | Book-a-visit form, map, contact, then the full live hours board (`#hours`) |

Code: `components/pages.tsx` composes every page; the route files under
`app/(en)` and `app/(ar)/ar` only pick a page and its metadata
(`pageMetadata` in `components/root-shell.tsx`). Links come from
`pagePath(locale, page, hash)` in `lib/i18n.ts`.

### Pages (still to come)

| Page | What's on it |
| --- | --- |
| **Coaches** | A full coaches page (names, specialties, photos), once the gym sends the details |
| **Classes** | Class cards and the timetable, once we have the real schedule |
| **Tools** `/tools/bmi` | BMI and daily calorie calculator, leading to "book an InBody scan" |

### Signature features

1. **Live "open now" board.** Men's and ladies' sections, worked out in Cairo
   time, including the overnight men's hours (4 PM – 6 AM). Shows "Ladies open
   until 4 PM" or "Men open in 2 h 15 m". This fixes the most confusing part of
   their current site.
2. **Plan finder.** Three questions (how long, how often, which extras matter)
   lead to the recommended plan with a pre-filled WhatsApp message.
3. **PT calculator.** Turns their 24-price table into one interactive control.
4. **Book a visit.** Name, phone, section (men / ladies), plan of interest,
   preferred day. Saved to D1 as a lead **and** opens WhatsApp pre-filled, so
   nothing is lost if the chat is never sent.
5. **Hero video.** Full-screen portrait on phones, which is how most visitors
   will see it. On desktop, split layout: headline on one side, the video in a
   tall frame on the other, with a blurred copy of the same video lighting the
   background.

---

## 5. Phase 2: admin and members (behind flags)

**Admin `/admin` (staff login)**
- Dashboard: new leads, active members, expiring this week, revenue this month
- Leads inbox from the website forms, with status (new → contacted → joined / lost)
- Members: profile, phone, section, subscription history, payments
- Record a subscription and its cash payment. Perks are granted automatically
  from the plan.
- **Perk redemptions:** tick off an InBody scan, sauna, steam, jacuzzi, PT
  session or invitation, so the balance is always right
- Freeze requests: approve and set dates. The expiry moves automatically.
- Edit plans and prices, PT packages, hours, facilities, classes, coaches, and
  homepage text, in both languages
- Staff accounts with roles (owner / reception), plus an audit log

**Member area `/account`**
- Digital membership card with a QR code (reception can scan it)
- Days left, expiry date, renew button (WhatsApp)
- Perks remaining: "3 of 5 sauna left", "1 invitation left"
- Request a freeze, or send an invitation to a friend
- Login method still to decide (see open questions)

**Daily cron:** expiry reminders (7 days and 1 day before), end freezes,
expire subscriptions, clean up old sessions.

---

## 6. Database (D1) — first draft

| Table | Key columns |
| --- | --- |
| `plans` | slug, name_ar, name_en, duration_days, list_price, price, is_vip, freeze_days, sort |
| `plan_perks` | plan_id, perk (inbody / pt / steam / sauna / jacuzzi / invitation), quantity |
| `pt_packages` | sessions, validity_days, price_solo, price_duo, price_trio |
| `hours` | section (men / ladies), weekday, opens, closes (closes < opens means overnight) |
| `facilities`, `classes`, `coaches` | bilingual name/description, image, sort, active |
| `content` | key, value_ar, value_en (editable homepage text) |
| `leads` | name, phone, section, interest, preferred_day, source, status, notes |
| `members` | member_no, name, phone, section, birth_date, notes |
| `subscriptions` | member_id, plan_id, starts_on, ends_on, price_paid, status |
| `perk_balances` / `perk_redemptions` | subscription_id, perk, granted / used, redeemed_at, staff_id |
| `freezes` | subscription_id, starts_on, ends_on, status |
| `payments` | subscription_id / pt purchase, amount, method (cash / instapay / card), received_by |
| `staff`, `sessions`, `audit_log` | auth and accountability |

All money is stored as whole Egyptian pounds (integers), and times as Cairo
local time with the offset handled in one helper.

### Website subscriptions (front-end built, Dec 2026, backend to do)

The admin's Subscriptions section and the Overview analytics already run on
`lib/subscriptions.ts` (localStorage). Its `Subscription` type is the contract
for the backend; swap its `read`/`write` for API calls and the screens stay.

Flow: visitor taps Subscribe on a plan → form (name, mobile, section, start
date) → request saved as `pending` with a short ref (U1-7KQ2) → WhatsApp opens
with the ref filled in → staff confirm it as `paid` (amount + note) or
`declined` (reason + note) → a paid membership runs from `start_on` for the
plan's months.

| Table | Columns |
| --- | --- |
| `subscription_requests` | id, ref (unique), created_at, locale, name, phone (01xxxxxxxxx), section, start_on, plan_id, plan_name_en/ar, months, price, regular_price, offer_title_en/ar, status (pending / paid / declined), whatsapp_opened, paid_at, paid_amount, pay_note, declined_at, decline_reason, decline_note, handled_by (staff_id) |
| `events` | id, type (`subscribe_form_open`), at, plan_id: the funnel's first step |

Endpoints: `POST /api/subscriptions` (public, rate-limited, validates the phone),
`GET /api/admin/subscriptions?status=` and `POST /api/admin/subscriptions/:id/{paid,decline,reopen}`
(staff login), `GET /api/admin/analytics?days=7|30|90`. A paid request should
also create/attach a `members` row and a `payments` row. Live "new request"
alerts can poll or use a Durable Object later.

---

## 7. U1's real data (from u1gym.vercel.app, Dec 2026)

**Memberships (EGP, list → price):** 1 month 1,500 → 1,350 · 2 months
2,500 → 2,000 · 3 months 4,000 → 3,000 · 6 months 7,000 → 5,000 · Annual
9,900 → 6,000 · Annual VIP 12,500 → 6,500. Perks per plan as listed on their site.

**PT (solo / duo / trio):** 1 session 200/340/480 (1 day) · 8: 1,200/2,050/2,900 (1 mo) ·
10: 1,400/2,380/4,180 (1 mo) · 16: 2,200/3,740/5,985 (1 mo) · 20: 2,700/4,590/7,345 (2 mo) ·
25: 3,350/5,695/8,040 (2 mo) · 30: 3,950/6,715/9,480 (3 mo) · 40: 5,300/9,010/12,720 (4 mo).
⚠ The 10-session trio price (4,180) costs more per session than the 8- and 16-session
trio packages. Probably a typo; confirm with the gym.

**Hours:** Men: Fri/Sat/Mon/Wed 4 PM – 6 AM; Sun/Tue/Thu 7 AM – 1 PM and 9 PM – 6 AM.
Ladies: Fri/Sat/Mon/Wed 7 AM – 4 PM; Sun/Tue/Thu 1 PM – 9 PM.

**Contact:** +20 10 6668 5878 (phone and WhatsApp) · Instagram @u1gymeg (6.8K) ·
Facebook U1GymEG (20K) · TikTok @u1gym · Maps: maps.app.goo.gl/UnkZtGBVn61oXhRw6

**Facilities:** 1,800 m², open 24 h, spa, sauna, steam, jacuzzi, massage,
physiotherapy, nutrition doctor, cafe, kids area, "the latest locker systems".

---

## 8. Phases

| # | Phase | Result |
| --- | --- | --- |
| 0 | Setup ✅ | Project, video, photos |
| 1 | **Public demo site** | Every page in section 4, Arabic + English, real data from a seed file, running locally. **This is what gets pitched.** |
| 2 | Database + admin | D1 schema and migrations, leads saved, admin can edit prices, hours and content |
| 3 | Members | Subscriptions, perks, freezes, member card, cron jobs |
| 4 | Go live (only when you say) | Cloudflare account, domain, D1/R2 created remotely, secrets, deploy |

---

## 9. Open questions

**For you**
- U1's logo as a file (ideally SVG). Their site has `logo.png`. Until then the
  demo uses a text wordmark.
- Is a WhatsApp-only funnel enough for the pitch, or should the demo show the
  admin side too (phase 2) to make the sale bigger?

**For the gym (after the pitch)**
- Coach names, photos and specialties
- Class timetable (days and times)
- The 10-session trio price
- Photos of the ladies' area (and whether women may appear in photos at all)
- Domain name (e.g. u1gym.com / u1gym.com.eg)
- How members should log in: phone + password set at reception, or a one-time
  code (SMS and WhatsApp codes cost money per message)
- Online payment (InstaPay / Paymob) or cash only
