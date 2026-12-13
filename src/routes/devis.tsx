import { createFileRoute } from "@tanstack/react-router";
import { Phone } from "lucide-react";

import { DevisForm } from "@/components/DevisForm";
import { SITE } from "@/lib/site";

const DESCRIPTION =
  "Demandez un devis à la Carrosserie de Vendeville : carrosserie, mécanique, service rapide ou pare-brise.";

export const Route = createFileRoute("/devis")({
  head: () => ({
    meta: [
      { title: "Demander un devis – Carrosserie de Vendeville" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Demander un devis – Carrosserie de Vendeville" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Devis,
});

function Devis() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="text-5xl font-bold sm:text-6xl">Demander un devis</h1>
      <p className="mt-5 text-lg text-muted-foreground">
        Décrivez votre besoin, ou appelez-nous au{" "}
        <a href={SITE.phoneHref} className="inline-flex items-center gap-1.5 font-semibold text-foreground">
          <Phone className="size-4 text-primary-glow" aria-hidden="true" />
          {SITE.phoneDisplay}
        </a>
        .
      </p>
      <div className="mt-10 rounded-lg border border-border bg-card p-5 sm:p-8">
        <DevisForm />
      </div>
    </section>
  );
}
