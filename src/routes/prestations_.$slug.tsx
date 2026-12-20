import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { breadcrumbJsonLd, faqJsonLd, pageHead, serviceJsonLd } from "@/lib/seo";
import { getServicePage, SERVICE_PAGES } from "@/lib/service-pages";
import { SITE } from "@/lib/site";

// One page per confirmed service (src/lib/service-pages.ts). Unknown slugs are a real 404.
export const Route = createFileRoute("/prestations_/$slug")({
  loader: ({ params }) => {
    const page = getServicePage(params.slug);
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData: page }) =>
    page
      ? pageHead({
          path: `/prestations/${page.slug}`,
          title: page.title,
          description: page.description,
          jsonLd: [
            serviceJsonLd(page),
            breadcrumbJsonLd([
              { name: "Accueil", path: "/" },
              { name: "Prestations", path: "/prestations" },
              { name: page.name, path: `/prestations/${page.slug}` },
            ]),
            faqJsonLd(page.faq),
          ],
        })
      : {},
  component: ServicePageView,
});

function ServicePageView() {
  const page = Route.useLoaderData();
  const related = page.related
    .map((slug) => SERVICE_PAGES.find((p) => p.slug === slug))
    .filter((p) => p !== undefined);

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <nav aria-label="Fil d’Ariane" className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap gap-2">
          <li>
            <Link to="/" className="hover:text-foreground">
              Accueil
            </Link>{" "}
            /
          </li>
          <li>
            <Link to="/prestations" className="hover:text-foreground">
              Prestations
            </Link>{" "}
            /
          </li>
          <li aria-current="page" className="text-foreground">
            {page.name}
          </li>
        </ol>
      </nav>

      <h1 className="mt-6 text-4xl font-bold sm:text-5xl">{page.h1}</h1>
      {page.intro.map((text) => (
        <p key={text} className="mt-5 text-lg text-muted-foreground">
          {text}
        </p>
      ))}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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

      <section className="mt-14">
        <h2 className="text-3xl font-bold">{page.situationsTitle}</h2>
        <ul className="mt-4 list-disc space-y-2 pl-6 text-muted-foreground">
          {page.situations.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="text-3xl font-bold">Déroulement de l’intervention</h2>
        <ol className="mt-4 space-y-4">
          {page.steps.map((step, i) => (
            <li key={step.title} className="rounded-lg border border-border bg-card p-5">
              <h3 className="text-lg font-bold">
                {i + 1}. {step.title}
              </h3>
              <p className="mt-1 text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14">
        <h2 className="text-3xl font-bold">Informations pratiques</h2>
        <ul className="mt-4 list-disc space-y-2 pl-6 text-muted-foreground">
          {page.practical.map((s) => (
            <li key={s}>{s}</li>
          ))}
          <li>
            Atelier : {SITE.street}, {SITE.city}. {SITE.hours}.
          </li>
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="text-3xl font-bold">Questions fréquentes</h2>
        <dl className="mt-4 space-y-6">
          {page.faq.map((item) => (
            <div key={item.q}>
              <dt className="text-lg font-bold">{item.q}</dt>
              <dd className="mt-1 text-muted-foreground">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-14 rounded-lg border border-primary/40 bg-primary/10 p-6 sm:p-8">
        <h2 className="text-2xl font-bold">Besoin d’un devis ?</h2>
        <p className="mt-2 text-muted-foreground">
          Envoyez votre demande en ligne avec des photos ou des vidéos des dégâts, ou appelez
          l’atelier.
        </p>
        <Button asChild size="lg" className="mt-5 h-12 text-base">
          <Link to="/devis">Demander un devis</Link>
        </Button>
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-bold">Prestations complémentaires</h2>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
            {related.map((p) => (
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
            <li>
              <Link to="/questions-frequentes" className="text-primary-glow hover:underline">
                Questions fréquentes
              </Link>
            </li>
          </ul>
        </section>
      )}
    </article>
  );
}
