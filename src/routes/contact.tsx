import { createFileRoute, Link } from "@tanstack/react-router";
import { Phone } from "lucide-react";

import { ContactDetails } from "@/components/ContactDetails";
import { Button } from "@/components/ui/button";
import { breadcrumbJsonLd, businessJsonLd, pageHead } from "@/lib/seo";
import { SITE } from "@/lib/site";

const DESCRIPTION =
  "Carrosserie de Vendeville, 21 rue de Faches, 59175 Vendeville. Ouvert du lundi au vendredi de 8 h à 18 h. Tél. 06 87 09 40 03.";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead({
      path: "/contact",
      title: "Contact et horaires – Carrosserie de Vendeville",
      description: DESCRIPTION,
      jsonLd: [businessJsonLd(), breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: "Contact", path: "/contact" }])],
    }),
  component: Contact,
});

function Contact() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="text-5xl font-bold sm:text-6xl">Contact et horaires</h1>
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
          <ContactDetails />
        </div>
        <div className="rounded-lg border border-primary/40 bg-primary/10 p-6 sm:p-8">
          <h2 className="text-3xl font-bold">Une question, un devis ?</h2>
          <p className="mt-3 text-muted-foreground">
            Appelez le garage ou envoyez votre demande de devis en ligne.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 text-base">
              <Link to="/devis">Demander un devis</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 text-base">
              <a href={SITE.phoneHref}>
                <Phone aria-hidden="true" />
                {SITE.phoneDisplay}
              </a>
            </Button>
          </div>
        </div>
      </div>
      <div className="mt-12 max-w-3xl">
        <h2 className="text-3xl font-bold">Accès à l’atelier</h2>
        <p className="mt-3 text-muted-foreground">
          L’atelier se trouve {SITE.street}, {SITE.city}, au sud de Lille, à proximité de Faches-Thumesnil,
          Lesquin, Templemars, Seclin et Ronchin.{" "}
          <a href={SITE.directionsUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary-glow hover:underline">
            Calculer l’itinéraire
          </a>
          .
        </p>
        <p className="mt-3 text-muted-foreground">
          Pour préparer votre visite, consultez nos{" "}
          <Link to="/prestations" className="font-semibold text-primary-glow hover:underline">prestations</Link> et les{" "}
          <Link to="/questions-frequentes" className="font-semibold text-primary-glow hover:underline">questions fréquentes</Link>.
        </p>
      </div>
    </section>
  );
}
