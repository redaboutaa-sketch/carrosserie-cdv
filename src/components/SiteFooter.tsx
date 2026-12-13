import { Link, useLocation } from "@tanstack/react-router";

import { ContactDetails } from "@/components/ContactDetails";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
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
            Réparation de carrosserie, remplacement de pare-brise, mécanique et entretien rapide.
          </p>
          <Button asChild className="mt-6">
            <Link to="/devis">Demander un devis</Link>
          </Button>
        </div>
        <ContactDetails />
      </div>
      <div className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
        © Carrosserie de Vendeville
      </div>
    </footer>
  );
}
