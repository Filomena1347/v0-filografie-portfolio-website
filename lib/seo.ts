import type { CategoryKey } from "@/lib/media"
import type { RouteLang } from "@/lib/category-routes"

/** The live domain. Every canonical URL, hreflang link and the sitemap point here. */
export const SITE_URL = "https://filography.cz"

export const OG_IMAGE = {
  url: `${SITE_URL}/og-image.jpg`,
  width: 750,
  height: 750,
  alt: "Filoména – event photographer and videographer",
}

export const HOME_SEO: Record<RouteLang, { title: string; description: string; ogTitle: string }> = {
  en: {
    title: "Event Photographer & Videographer in Prague and across Europe | Filoména",
    description:
      "Event, conference and trade fair photography and video in Prague, the Czech Republic and across the EU. Weddings too. Reportage style, edited photos for social media the same day.",
    ogTitle: "Filoména – event photographer & videographer, Prague and Europe",
  },
  cs: {
    title: "Eventová fotografka a kameramanka – Praha, celá ČR i EU | Filoména",
    description:
      "Focení a natáčení eventů, konferencí, veletrhů a firemních akcí v Praze, po celé ČR i v Evropě. Fotím i svatby. Reportážní styl, upravené fotky pro sociální sítě ještě ten den.",
    ogTitle: "Filoména – eventová fotografka a kameramanka, Praha a celá ČR",
  },
}

/** Page titles and descriptions for each gallery category, written for what people actually search. */
export const CATEGORY_SEO: Partial<Record<CategoryKey, Record<RouteLang, { title: string; description: string }>>> = {
  events: {
    en: {
      title: "Event Photography – Conferences, Trade Fairs & Corporate Events | Filoména",
      description:
        "Event photographer for conferences, trade fairs, product launches and corporate parties in Prague, the Czech Republic and across Europe. Photos for press and social media the same day.",
    },
    cs: {
      title: "Focení eventů, konferencí a veletrhů | Filoména",
      description:
        "Eventová fotografka na konference, veletrhy, firemní večírky a uvedení produktů. Praha, celá ČR i Evropa. Fotky pro tiskovou zprávu a sociální sítě ještě ten den.",
    },
  },
  weddings: {
    en: {
      title: "Wedding Photographer & Videographer in Prague and Europe | Filoména",
      description:
        "Wedding photography and video from getting ready to the first dance. Reportage style, in the Czech Republic and abroad.",
    },
    cs: {
      title: "Svatební fotografka a kameramanka | Filoména",
      description: "Svatební fotografie a video od příprav po první tanec. Reportážní styl, po celé ČR i v zahraničí.",
    },
  },
  video: {
    en: {
      title: "Event Videography & Reels for Brands | Filoména",
      description: "Event aftermovies, reels and short vertical videos for Instagram and TikTok. Filmed, edited and delivered with captions.",
    },
    cs: {
      title: "Video z eventů a reels pro značky | Filoména",
      description: "Aftermovie z akcí, reels a krátká videa na výšku pro Instagram a TikTok. Natočím, sestříhám a dodám s titulky.",
    },
  },
  gastro: {
    en: {
      title: "Food & Restaurant Photography in Prague | Filoména",
      description: "Food, drinks and restaurant photography for menus, websites and Instagram.",
    },
    cs: {
      title: "Gastro fotografie pro restaurace a bary | Filoména",
      description: "Focení jídla, drinků a atmosféry podniku pro menu, web a Instagram.",
    },
  },
  portraits: {
    en: { title: "Portrait Photography | Filoména", description: "Portraits and personal branding photos in Prague and on location." },
    cs: { title: "Portréty | Filoména", description: "Portrétní a brandové focení v Praze i na místě." },
  },
  graphics: {
    en: { title: "Graphic Design for Social Media | Filoména", description: "Visual identity and social media graphics for brands." },
    cs: { title: "Grafika pro sociální sítě | Filoména", description: "Vizuální identita a grafika pro sociální sítě značek." },
  },
  products: {
    en: { title: "Product Photography | Filoména", description: "Product photos for e-shops, catalogues and social media." },
    cs: { title: "Produktová fotografie | Filoména", description: "Produktové fotky pro e-shopy, katalogy a sociální sítě." },
  },
}

/**
 * Structured data for Google and AI search: a photography and video service run by one person,
 * serving Prague, the whole Czech Republic and the EU. No street address is published (service-area business).
 */
export function businessJsonLd(lang: RouteLang) {
  const url = lang === "cs" ? `${SITE_URL}/cs` : SITE_URL
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#business`,
        name: "Filografie – Filoména",
        alternateName: ["Filografie", "Filoména Veronika Mrštná"],
        url,
        image: OG_IMAGE.url,
        logo: `${SITE_URL}/icon.svg`,
        description: HOME_SEO[lang].description,
        email: "info@filography.cz",
        telephone: "+420604889980",
        priceRange: "$$",
        address: { "@type": "PostalAddress", addressLocality: "Praha", addressCountry: "CZ" },
        areaServed: [
          { "@type": "City", name: "Prague" },
          { "@type": "City", name: "Brno" },
          { "@type": "Country", name: "Czech Republic" },
          { "@type": "Place", name: "European Union" },
        ],
        knowsLanguage: ["cs", "en"],
        knowsAbout: [
          "event photography",
          "conference photography",
          "trade fair photography",
          "corporate event photography",
          "event videography",
          "wedding photography",
          "wedding videography",
          "reels",
          "food photography",
        ],
        founder: { "@id": `${SITE_URL}/#person` },
        sameAs: ["https://www.instagram.com/filografka/"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: lang === "cs" ? "Služby" : "Services",
          itemListElement: [
            ["Event photography", "Focení eventů a konferencí"],
            ["Event videography and reels", "Video z eventů a reels"],
            ["Wedding photography and video", "Svatební foto a video"],
            ["Food photography", "Gastro fotografie"],
          ].map(([en, cs]) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: lang === "cs" ? cs : en },
          })),
        },
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: "Filoména Veronika Mrštná",
        jobTitle: lang === "cs" ? "Fotografka a kameramanka" : "Photographer and videographer",
        url,
        sameAs: ["https://www.instagram.com/filografka/"],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "Filografie",
        inLanguage: lang,
        publisher: { "@id": `${SITE_URL}/#business` },
      },
    ],
  }
}
