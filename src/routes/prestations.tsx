import { createFileRoute, Link } from "@tanstack/react-router";

import { InsuranceBanner } from "@/components/InsuranceBanner";
import { ServicesGrid } from "@/components/ServicesGrid";
import { Button } from "@/components/ui/button";

const DESCRIPTION =
  "Carrosserie, mécanique, service rapide et pare-brise : les prestations de la Carrosserie de Vendeville.";

export const Route = createFileRoute("/prestations")({
  head: () => ({
    meta: [
      { title: "Prestations – Carrosserie de Vendeville" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Prestations – Carrosserie de Vendeville" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Prestations,
});

function Prestations() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <h1 className="text-5xl font-bold sm:text-6xl">Nos prestations</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          Réparation de carrosserie, remplacement de pare-brise, mécanique et entretien rapide.
        </p>
        <div className="mt-10">
          <ServicesGrid />
        </div>
        <Button asChild size="lg" className="mt-10 h-12 text-base">
          <Link to="/devis">Demander un devis</Link>
        </Button>
      </section>
      <InsuranceBanner />
    </>
  );
}
