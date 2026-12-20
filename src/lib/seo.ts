// Per-page <head> tags rendered on the server: title, description, canonical, Open Graph, Twitter,
// JSON-LD. Every indexable route builds its head() with pageHead(); the root route sets no canonical,
// og:url or og:image, so a page never inherits another page's values.

import type { MetaHTMLAttributes } from "react";

import { SITE } from "./site";
import type { Faq, ServicePage } from "./service-pages";

export const SHARE_IMAGE = {
  path: "/images/carrosserie-de-vendeville-partage.jpg",
  width: 1200,
  height: 630,
  alt: "Voiture grise dans un atelier de carrosserie lumineux",
} as const;

export const LOGO_PATH = "/images/logo-carrosserie-de-vendeville.png";

/** Stable identifier of the business entity, shared by every JSON-LD block. */
export const BUSINESS_ID = `${SITE.url}/#entreprise`;
export const WEBSITE_ID = `${SITE.url}/#site`;

export function absoluteUrl(path: string): string {
  return path === "/" ? `${SITE.url}/` : `${SITE.url}${path}`;
}

type JsonLd = Record<string, unknown>;
// TanStack Router renders { "script:ld+json": data } entries of meta as <script type="application/ld+json">,
// but its meta type only lists <meta> attributes.
type MetaTag = MetaHTMLAttributes<HTMLMetaElement> | { title: string };

function jsonLdTag(data: JsonLd): MetaTag {
  return { "script:ld+json": data } as unknown as MetaTag;
}

export function pageHead({
  path,
  title,
  description,
  jsonLd = [],
}: {
  path: string;
  title: string;
  description: string;
  jsonLd?: JsonLd[];
}) {
  const url = absoluteUrl(path);
  const image = absoluteUrl(SHARE_IMAGE.path);
  const meta: MetaTag[] = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { property: "og:image:width", content: String(SHARE_IMAGE.width) },
    { property: "og:image:height", content: String(SHARE_IMAGE.height) },
    { property: "og:image:alt", content: SHARE_IMAGE.alt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
    ...jsonLd.map(jsonLdTag),
  ];
  return { meta, links: [{ rel: "canonical", href: url }] };
}

const ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: SITE.street,
  postalCode: SITE.postalCode,
  addressLocality: SITE.locality,
  addressCountry: "FR",
};

/** The garage itself. Only facts published on the site (src/lib/site.ts); no rating, geo or sameAs yet. */
export function businessJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "AutoBodyShop",
    "@id": BUSINESS_ID,
    name: SITE.name,
    url: absoluteUrl("/"),
    logo: absoluteUrl(LOGO_PATH),
    image: absoluteUrl(SHARE_IMAGE.path),
    telephone: SITE.phoneE164,
    email: SITE.email,
    address: ADDRESS,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: SITE.openingDays,
        opens: SITE.opens,
        closes: SITE.closes,
      },
    ],
    hasMap: SITE.directionsUrl,
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: absoluteUrl("/"),
    name: SITE.name,
    inLanguage: "fr-FR",
    publisher: { "@id": BUSINESS_ID },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function serviceJsonLd(page: ServicePage): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(`/prestations/${page.slug}`)}#service`,
    name: page.name,
    serviceType: page.serviceType,
    description: page.description,
    url: absoluteUrl(`/prestations/${page.slug}`),
    provider: { "@id": BUSINESS_ID },
  };
}

export function faqJsonLd(faq: readonly Faq[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** Every indexable URL path, in sitemap order. src/test/seo.test.ts keeps public/sitemap.xml and llms.txt in step. */
export function indexablePaths(servicePages: readonly { slug: string }[]): string[] {
  return [
    "/",
    "/prestations",
    ...servicePages.map((p) => `/prestations/${p.slug}`),
    "/questions-frequentes",
    "/contact",
    "/devis",
  ];
}
