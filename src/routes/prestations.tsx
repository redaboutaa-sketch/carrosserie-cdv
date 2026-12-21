import { createFileRoute, Link } from "@tanstack/react-router";

import { InsuranceBanner } from "@/components/InsuranceBanner";
import { ServicesGrid } from "@/components/ServicesGrid";
import { Button } from "@/components/ui/button";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";
import { SERVICE_PAGES } from "@/lib/service-pages";

const DESCRIPTION =
  "Carrosserie, peinture, débosselage, pare-chocs, pare-brise, mécanique et service rapide : les prestations de la Carrosserie de Vendeville, à Vendeville (59).";

export const Route = createFileRoute("/prestations")({
  head: () =>
    pageHead({
      path: "/prestations",
      title: "Prestations – Carrosserie de Vendeville",
      description: DESCRIPTION,
      jsonLd: [breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: "Prestations", path: "/prestations" }])],
    }),
  component: Prestations,
});

function Prestations() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <h1 className="text-5xl font-bold sm:text-6xl">Nos prestations</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          Réparation de carrosserie, peinture, débosselage, pare-chocs, remplacement de pare-brise, mécanique et
          entretien rapide, dans notre atelier de Vendeville.
        </p>
        <div className="mt-10">
          <ServicesGrid headingLevel={2} />
        </div>
        <h2 className="mt-12 text-3xl font-bold">Nos prestations en détail</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_PAGES.map((p) => (
            <li key={p.slug} className="rounded-lg border border-border bg-card p-6">
              <h3 className="text-xl font-bold">
                <Link to="/prestations/$slug" params={{ slug: p.slug }} className="hover:text-primary-glow">
                  {p.name}
                </Link>
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>
            </li>
          ))}
        </ul>
        <Button asChild size="lg" className="mt-10 h-12 text-base">
          <Link to="/devis">Demander un devis</Link>
        </Button>
      </section>
      <InsuranceBanner />
    </>
  );
}
