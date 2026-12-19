export const SITE = {
  name: "Carrosserie de Vendeville",
  phoneDisplay: "06 87 09 40 03",
  phoneHref: "tel:+33687094003",
  whatsappNumber: "33687094003",
  email: "contact.carrosserie.cdv@gmail.com",
  street: "21 rue de Faches",
  city: "59175 Vendeville",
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

export const SERVICES: ReadonlyArray<{ key: ServiceKey; title: string; text: string }> = [
  {
    key: "carrosserie",
    title: "Carrosserie",
    text: "Réparation de carrosserie après un choc ou un sinistre.",
  },
  { key: "mecanique", title: "Mécanique", text: "Mécanique et réparations pour votre véhicule." },
  { key: "rapide", title: "Service rapide", text: "Entretien rapide de votre véhicule." },
  { key: "pare-brise", title: "Pare-brise", text: "Remplacement de pare-brise." },
];
