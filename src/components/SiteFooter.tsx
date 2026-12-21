import { Link, useLocation } from "@tanstack/react-router";

import { ContactDetails } from "@/components/ContactDetails";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { SERVICE_PAGES } from "@/lib/service-pages";
import { SITE } from "@/lib/site";

export function SiteFooter() {
  const { pathname } = useLocation();
  if (pathname === "/") {
    return (
      <footer className="bg-background">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-5 pt-8 pb-7 text-sm sm:flex-row sm:px-10 sm:text-base">
          <a href={SITE.directionsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary-glow">{SITE.street}, {SITE.city}</a>
          <p>{SITE.hours}</p>
        </div>
      </footer>
    );
  }
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2">
        <div>
          <div className="-ml-3">
            <Logo variant="full" />
          </div>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            Réparation de carrosserie, peinture, débosselage, pare-chocs, remplacement de pare-brise, mécanique et
            entretien rapide à Vendeville.
          </p>
          <Button asChild className="mt-6">
            <Link to="/devis">Demander un devis</Link>
          </Button>
        </div>
        <div className="grid gap-10 sm:grid-cols-2">
          <ContactDetails />
          <nav aria-label="Prestations">
            <p className="text-sm font-semibold">Prestations</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {SERVICE_PAGES.map((p) => (
                <li key={p.slug}>
                  <Link to="/prestations/$slug" params={{ slug: p.slug }} className="hover:text-foreground">
                    {p.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/questions-frequentes" className="hover:text-foreground">Questions fréquentes</Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
      <div className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
        © Carrosserie de Vendeville
      </div>
    </footer>
  );
}
