import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Phone, X } from "lucide-react";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

const NAV = [
  { to: "/", label: "Accueil" },
  { to: "/prestations", label: "Prestations" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header sticky top-0 z-40 bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-24 max-w-7xl items-center justify-between gap-4 px-5 sm:px-10">
        <Link to="/" className="-ml-2 shrink-0" onClick={() => setOpen(false)}>
          <Logo variant="full" eager />
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-10 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: true }}
              className="border-b-4 border-transparent py-2 text-base font-semibold text-foreground transition-colors hover:text-primary data-[status=active]:border-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={SITE.phoneHref}
            className="hidden items-center gap-2 text-lg font-semibold whitespace-nowrap hover:text-primary-glow sm:flex"
          >
            <Phone className="size-6 fill-primary text-primary" aria-hidden="true" />
            {SITE.phoneDisplay}
          </a>
          <Button asChild className="hidden sm:inline-flex">
            <Link to="/devis">Demander un devis</Link>
          </Button>
          <Button
            asChild
            size="icon"
            variant="outline"
            className="sm:hidden"
            aria-label={`Appeler le ${SITE.phoneDisplay}`}
          >
            <a href={SITE.phoneHref}>
              <Phone aria-hidden="true" />
            </a>
          </Button>
          <Button
            size="icon"
            variant="outline"
            className="lg:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {open ? (
        <nav
          id="menu-mobile"
          aria-label="Navigation mobile"
          className="border-t border-border px-4 py-4 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  activeOptions={{ exact: true }}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-3 text-base font-medium text-muted-foreground data-[status=active]:bg-accent data-[status=active]:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-3 w-full">
            <Link to="/devis" onClick={() => setOpen(false)}>
              Demander un devis
            </Link>
          </Button>
        </nav>
      ) : null}
    </header>
  );
}
