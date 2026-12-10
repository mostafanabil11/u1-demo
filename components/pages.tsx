import { DICTS, type Locale, type PageKey } from "@/lib/i18n";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { GymSchema } from "./structured-data";
import { PageHero } from "./page-hero";
import { CtaBand } from "./cta-band";
import { Hero } from "./hero";
import { Marquee, Stats } from "./marquee-stats";
import { Doors, PlansPreview } from "./home-sections";
import { FindUs } from "./find-us";
import { Plans } from "./plans";
import { MembershipFaq } from "./faq";
import { PtCalculator } from "./pt-calculator";
import { Facilities } from "./facilities";
import { Tour } from "./tour";
import { Ladies } from "./ladies";
import { Visit } from "./visit";
import { HoursBoard } from "./hours-board";
import { OfferToast } from "./offer-toast";

// Every page of the site, in both languages. The route files under app/(en)
// and app/(ar)/ar only pick one of these and its metadata.

function SitePage({ locale, page, children }: { locale: Locale; page: PageKey; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader locale={locale} page={page} />
      <main id="main">{children}</main>
      <SiteFooter locale={locale} />
      <OfferToast locale={locale} />
    </>
  );
}

/** Home: a short trailer that sells the club and sends people to the right page. */
export function HomePage({ locale }: { locale: Locale }) {
  return (
    <SitePage locale={locale} page="home">
      <GymSchema locale={locale} />
      <Hero locale={locale} />
      <Marquee locale={locale} />
      <Stats locale={locale} />
      <Doors locale={locale} />
      <PlansPreview locale={locale} />
      <FindUs locale={locale} />
    </SitePage>
  );
}

export function MembershipsPage({ locale }: { locale: Locale }) {
  const t = DICTS[locale].plans;
  return (
    <SitePage locale={locale} page="memberships">
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body} image="/media/stills/floor2.webp" />
      <Plans locale={locale} heading={false} />
      <MembershipFaq locale={locale} />
      <CtaBand locale={locale} />
    </SitePage>
  );
}

export function PersonalTrainingPage({ locale }: { locale: Locale }) {
  const t = DICTS[locale].pt;
  return (
    <SitePage locale={locale} page="personal-training">
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body} image="/media/stills/dumbbells.webp" />
      <PtCalculator locale={locale} heading={false} />
      <CtaBand locale={locale} />
    </SitePage>
  );
}

export function ClubPage({ locale }: { locale: Locale }) {
  const t = DICTS[locale].club;
  return (
    <SitePage locale={locale} page="club">
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body} image="/media/stills/neon.webp" />
      <Facilities locale={locale} heading={false} />
      <Tour locale={locale} />
      <div className="pt-24 lg:pt-32">
        <CtaBand locale={locale} />
      </div>
    </SitePage>
  );
}

export function LadiesPage({ locale }: { locale: Locale }) {
  const t = DICTS[locale].ladies;
  return (
    <SitePage locale={locale} page="ladies">
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body} image="/media/stills/corridor.webp" />
      <Ladies locale={locale} heading={false} />
      <CtaBand locale={locale} />
    </SitePage>
  );
}

export function VisitPage({ locale }: { locale: Locale }) {
  const t = DICTS[locale].visit;
  return (
    <SitePage locale={locale} page="visit">
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body} image="/media/stills/exterior.webp" />
      <Visit locale={locale} heading={false} />
      <HoursBoard locale={locale} />
    </SitePage>
  );
}
