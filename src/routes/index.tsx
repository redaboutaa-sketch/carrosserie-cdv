import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import atelier from "@/assets/atelier-vendeville.png.asset.json";
import { InsuranceBanner } from "@/components/InsuranceBanner";
import { ServicesGrid } from "@/components/ServicesGrid";
import { Button } from "@/components/ui/button";
import { businessJsonLd, pageHead, websiteJsonLd } from "@/lib/seo";
import { SERVICE_PAGES } from "@/lib/service-pages";
import { SITE } from "@/lib/site";

const DESCRIPTION =
  "Carrossier à Vendeville, au sud de Lille : réparation de carrosserie, peinture, débosselage, pare-chocs, pare-brise, mécanique. Devis en ligne avec photos.";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      path: "/",
      title: "Carrosserie de Vendeville – Votre carrossier à Vendeville",
      description: DESCRIPTION,
      jsonLd: [businessJsonLd(), websiteJsonLd()],
    }),
  component: Index,
});

// WebP copies of the hero (public/images); the original PNG stays as fallback.
const HERO_SRCSET =
  "/images/atelier-vendeville-960.webp 960w, /images/atelier-vendeville-1600.webp 1600w, /images/atelier-vendeville-2160.webp 2160w";

function Index() {
  return (
    <>
      <section className="relative overflow-hidden">
        {/* Desktop: the photo fills the section, its dark left half sits behind the text. */}
        <picture>
          <source type="image/webp" srcSet={HERO_SRCSET} sizes="100vw" />
          <img
            src={atelier.url}
            alt=""
            width={2160}
            height={720}
            fetchPriority="high"
            className="absolute inset-0 hidden h-full w-full object-cover object-center lg:block"
          />
        </picture>
        <div className="home-hero-shade absolute inset-0 hidden lg:block" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-10">
          <div className="max-w-xl py-10 lg:py-11">
            <h1 className="text-4xl font-extrabold sm:text-5xl lg:text-[56px]">
              Votre carrossier<br />à Vendeville
            </h1>
            <p className="mt-2 max-w-lg text-lg leading-tight font-semibold text-muted-foreground lg:text-xl">
              Réparation de carrosserie, remplacement de pare-brise, mécanique et entretien rapide.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
              <Button asChild size="lg" className="h-12 text-base">
                <Link to="/devis">Demander un devis</Link>
              </Button>
              <Link to="/prestations" className="inline-flex items-center gap-2 py-3 text-base font-semibold hover:text-primary-glow">Voir les prestations <ArrowRight className="size-5" aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
        {/* Mobile and tablet: the photo sits under the text, never behind it. */}
        <picture>
          <source type="image/webp" srcSet={HERO_SRCSET} sizes="100vw" />
          <img
            src={atelier.url}
            alt="Voiture grise dans un atelier de carrosserie lumineux"
            width={2160}
            height={720}
            fetchPriority="high"
            className="aspect-video w-full object-cover object-right lg:hidden"
          />
        </picture>
      </section>

      <InsuranceBanner />

      <section aria-labelledby="prestations-titre" className="mx-auto w-full max-w-7xl px-5 pt-5 pb-7 sm:px-10">
        <div>
          <h2 id="prestations-titre" className="text-3xl font-bold sm:text-4xl">
            Nos prestations
          </h2>
        </div>
        <div className="mt-6">
          <ServicesGrid compact />
        </div>
      </section>

      <section aria-labelledby="atelier-titre" className="mx-auto w-full max-w-7xl px-5 pb-8 sm:px-10">
        <h2 id="atelier-titre" className="text-2xl font-bold sm:text-3xl">
          Votre carrosserie au sud de Lille
        </h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          La {SITE.name} vous accueille {SITE.street} à Vendeville, à proximité de Faches-Thumesnil, Lesquin,
          Templemars, Seclin et Ronchin. {SITE.hours}. Après un accrochage ou un accident, l’atelier répare
          la carrosserie de votre véhicule ; il travaille avec toutes les compagnies d’assurance.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
          {SERVICE_PAGES.map((p) => (
            <li key={p.slug}>
              <Link to="/prestations/$slug" params={{ slug: p.slug }} className="text-primary-glow hover:underline">
                {p.name}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/questions-frequentes" className="text-primary-glow hover:underline">
              Questions fréquentes
            </Link>
          </li>
        </ul>
      </section>
    </>
  );
}
