import { ImmersiveEventWorld } from "../components/world/experience-page";
import { config } from "../lib/config";

export const dynamic = "force-dynamic";

export default function Home() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: config.name,
    url: config.url,
    image: config.url ? new URL("/logo.jpeg", config.url).href : undefined,
    areaServed: "Gujarat",
    sameAs: ["https://www.instagram.com/devsatya_events?jplx=eHBrcWhjZ2w5cnZx"],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Vadodara",
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <ImmersiveEventWorld />
    </>
  );
}
