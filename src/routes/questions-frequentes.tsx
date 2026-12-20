import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { GENERAL_FAQ, SERVICE_PAGES } from "@/lib/service-pages";

const DESCRIPTION =
  "Carrosserie près de Vendeville : comment demander un devis, réparation après accident, peinture ou débosselage, pare-chocs, assurance. Nos réponses.";

export const Route = createFileRoute("/questions-frequentes")({
  head: () =>
    pageHead({
      path: "/questions-frequentes",
      title: "Questions fréquentes – Carrosserie de Vendeville",
      description: DESCRIPTION,
      jsonLd: [
        breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Questions fréquentes", path: "/questions-frequentes" },
        ]),
        faqJsonLd(GENERAL_FAQ),
      ],
    }),
  component: QuestionsFrequentes,
});

function QuestionsFrequentes() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="text-5xl font-bold sm:text-6xl">Questions fréquentes</h1>
      <p className="mt-5 text-lg text-muted-foreground">
        Les réponses aux questions que l’on nous pose le plus souvent sur la réparation de
        carrosserie, les devis et les assurances.
      </p>
      <div className="mt-10 space-y-10">
        {GENERAL_FAQ.map((item) => (
          <div key={item.q}>
            <h2 className="text-2xl font-bold">{item.q}</h2>
            <p className="mt-2 text-muted-foreground">{item.a}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-14 text-2xl font-bold">Nos prestations</h2>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
        {SERVICE_PAGES.map((p) => (
          <li key={p.slug}>
            <Link
              to="/prestations/$slug"
              params={{ slug: p.slug }}
              className="text-primary-glow hover:underline"
            >
              {p.name}
            </Link>
          </li>
        ))}
      </ul>
      <Button asChild size="lg" className="mt-10 h-12 text-base">
        <Link to="/devis">Demander un devis</Link>
      </Button>
    </section>
  );
}
