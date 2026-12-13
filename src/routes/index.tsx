import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import atelier from "@/assets/atelier-vendeville.png.asset.json";
import { InsuranceBanner } from "@/components/InsuranceBanner";
import { ServicesGrid } from "@/components/ServicesGrid";
import { Button } from "@/components/ui/button";

const DESCRIPTION =
  "Réparation de carrosserie, remplacement de pare-brise, mécanique et entretien rapide à Vendeville. Demandez votre devis.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Carrosserie de Vendeville – Votre carrossier à Vendeville" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Carrosserie de Vendeville – Votre carrossier à Vendeville" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <section className="relative overflow-hidden">
        {/* Desktop: the photo fills the section, its dark left half sits behind the text. */}
        <img
          src={atelier.url}
          alt=""
          width={2160}
          height={720}
          fetchPriority="high"
          className="absolute inset-0 hidden h-full w-full object-cover object-center lg:block"
        />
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
        <img
          src={atelier.url}
          alt="Voiture grise dans un atelier de carrosserie lumineux"
          width={2160}
          height={720}
          fetchPriority="high"
          className="aspect-video w-full object-cover object-right lg:hidden"
        />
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
    </>
  );
}
