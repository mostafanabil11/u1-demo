import { CONTACT } from "@/lib/data";
import { DICTS, type Locale } from "@/lib/i18n";

/** Tells Google this is a gym, where it is, and how to reach it. */
export function GymSchema({ locale }: { locale: Locale }) {
  const t = DICTS[locale];
  const data = {
    "@context": "https://schema.org",
    "@type": "ExerciseGym",
    name: "U1 Gym",
    slogan: "Be the One. Be U1.",
    description: t.meta.description,
    telephone: CONTACT.phoneTel,
    image: "/media/stills/neon.webp",
    logo: "/brand/icon-512.png",
    address: {
      "@type": "PostalAddress",
      streetAddress: "In front of Al-Hayah Hospital 2, Dala",
      addressLocality: "Fayoum",
      addressCountry: "EG",
    },
    geo: { "@type": "GeoCoordinates", latitude: CONTACT.geo.lat, longitude: CONTACT.geo.lng },
    openingHours: "Mo-Su 00:00-23:59",
    priceRange: "££",
    amenityFeature: ["Spa", "Sauna", "Steam room", "Jacuzzi", "Massage", "Physiotherapy", "Kids area", "Café"].map(
      (name) => ({ "@type": "LocationFeatureSpecification", name, value: true }),
    ),
    sameAs: [CONTACT.instagram, CONTACT.facebook, CONTACT.tiktok],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
