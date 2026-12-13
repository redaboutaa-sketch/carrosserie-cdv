import { createFileRoute, Link } from "@tanstack/react-router";

import atelier from "@/assets/atelier-carrosserie.jpg";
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
          src={atelier}
          alt=""
          width={1792}
          height={1008}
          fetchPriority="high"
          className="absolute inset-0 hidden h-full w-full object-cover object-right lg:block"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-xl py-12 sm:py-16 lg:py-32">
            <p className="text-sm font-semibold tracking-[0.2em] text-primary-glow uppercase">
              Carrosserie de Vendeville
            </p>
            <h1 className="mt-4 text-5xl font-bold sm:text-6xl lg:text-7xl">
              Votre carrossier <span className="text-primary-glow">à Vendeville</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Réparation de carrosserie, remplacement de pare-brise, mécanique et entretien rapide.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 text-base shadow-glow">
                <Link to="/devis">Demander un devis</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 text-base">
                <Link to="/prestations">Voir les prestations</Link>
              </Button>
            </div>
          </div>
        </div>
        {/* Mobile and tablet: the photo sits under the text, never behind it. */}
        <img
          src={atelier}
          alt="Berline noire dans l’atelier de carrosserie, sous un éclairage bleu"
          width={1792}
          height={1008}
          fetchPriority="high"
          className="aspect-[4/3] w-full object-cover object-[78%_center] sm:aspect-video lg:hidden"
        />
      </section>

      <InsuranceBanner />

      <section aria-labelledby="prestations-titre" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="prestations-titre" className="text-4xl font-bold sm:text-5xl">
            Nos prestations
          </h2>
          <Link to="/prestations" className="text-sm font-semibold text-primary-glow hover:underline">
            Voir les prestations
          </Link>
        </div>
        <div className="mt-8">
          <ServicesGrid />
        </div>
      </section>
    </>
  );
}
