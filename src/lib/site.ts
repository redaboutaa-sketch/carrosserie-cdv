export const SITE = {
  name: "Carrosserie de Vendeville",
  // Canonical origin: www and http redirect here (Traefik). Used for canonical URLs, sitemap, JSON-LD.
  url: "https://carrosserie-cdv.fr",
  phoneE164: "+33687094003",
  phoneDisplay: "06 87 09 40 03",
  phoneHref: "tel:+33687094003",
  whatsappNumber: "33687094003",
  email: "contact.carrosserie.cdv@gmail.com",
  street: "21 rue de Faches",
  city: "59175 Vendeville",
  postalCode: "59175",
  locality: "Vendeville",
  // Monday to Friday, 8:00-18:00, as stated in `hours`.
  openingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  opens: "08:00",
  closes: "18:00",
  hours: "Du lundi au vendredi de 8 h à 18 h",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent("21 rue de Faches, 59175 Vendeville"),
} as const;

export const INSURANCE = {
  title: "Sinistre carrosserie ou pare-brise ?",
  text: "Franchise remboursée et sans avance de frais, sous conditions. Nous travaillons avec toutes les compagnies d’assurance.",
} as const;

export type ServiceKey = "carrosserie" | "mecanique" | "rapide" | "pare-brise";

// `page`: slug of the detailed page under /prestations/ (src/lib/service-pages.ts), when there is one.
export const SERVICES: ReadonlyArray<{ key: ServiceKey; title: string; text: string; page?: string }> = [
  {
    key: "carrosserie",
    title: "Carrosserie",
    text: "Réparation de carrosserie après un choc ou un sinistre : peinture, débosselage, pare-chocs.",
    page: "carrosserie",
  },
  { key: "mecanique", title: "Mécanique", text: "Mécanique et réparations pour votre véhicule." },
  { key: "rapide", title: "Service rapide", text: "Entretien rapide de votre véhicule." },
  { key: "pare-brise", title: "Pare-brise", text: "Remplacement de pare-brise.", page: "pare-brise" },
];
