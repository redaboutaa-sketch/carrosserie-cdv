// Detailed service pages under /prestations/<slug>. Only services the garage confirmed it offers
// (carrosserie, peinture, débosselage, pare-chocs, pare-brise). No prices, lead times, warranties or
// insurer approvals here: none were supplied by the garage. Insurance wording comes from INSURANCE.

import { INSURANCE } from "./site";

export type Faq = { q: string; a: string };

export type ServicePage = {
  slug: string;
  /** Short name for links and breadcrumbs. */
  name: string;
  /** One sentence for the home page summary. */
  summary: string;
  /** schema.org Service.serviceType */
  serviceType: string;
  title: string;
  description: string;
  h1: string;
  intro: string[];
  situationsTitle: string;
  situations: string[];
  steps: { title: string; text: string }[];
  practical: string[];
  faq: Faq[];
  related: string[];
};

const QUOTE_STEP = {
  title: "Demande de devis",
  text: "Décrivez les dégâts avec le formulaire en ligne, en joignant des photos ou des vidéos, ou appelez l’atelier.",
};
const EXAM_STEP = {
  title: "Examen du véhicule",
  text: "Le véhicule est examiné à l’atelier pour confirmer l’étendue des dommages et la réparation adaptée.",
};
const AGREEMENT_STEP = {
  title: "Accord sur le devis",
  text: "Les travaux commencent après votre accord sur le devis.",
};
const RETURN_STEP = {
  title: "Restitution",
  text: "Vous récupérez votre véhicule à l’atelier, 21 rue de Faches à Vendeville.",
};

const INSURANCE_PRACTICAL = `En cas de sinistre : ${INSURANCE.text}`;
const PHOTOS_PRACTICAL =
  "Pour un premier devis, des photos nettes des dégâts (vue d’ensemble et gros plan) et le modèle du véhicule aident à préparer l’examen.";

export const SERVICE_PAGES: readonly ServicePage[] = [
  {
    slug: "carrosserie",
    name: "Réparation carrosserie",
    summary: "Éléments enfoncés ou rayés après un choc, un accrochage ou un accident.",
    serviceType: "Réparation de carrosserie automobile",
    title: "Réparation carrosserie à Vendeville après un accident",
    description:
      "Réparation de carrosserie après un choc, un accrochage ou un accident à Vendeville : débosselage, peinture, pare-chocs. Devis en ligne avec photos.",
    h1: "Réparation de carrosserie à Vendeville",
    intro: [
      "La Carrosserie de Vendeville répare les dégâts de carrosserie de votre véhicule après un choc, un accrochage ou un accident : éléments enfoncés ou rayés, pare-chocs abîmé, peinture à reprendre.",
      "L’atelier se trouve 21 rue de Faches à Vendeville, au sud de Lille. Vous pouvez demander un devis en ligne, avec photos ou vidéos des dommages, ou appeler l’atelier.",
    ],
    situationsTitle: "Quand faire appel au carrossier ?",
    situations: [
      "Après un accident ou un accrochage, avec ou sans déclaration à l’assurance.",
      "Portière, aile ou capot enfoncé ou bosselé.",
      "Pare-chocs fissuré, arraché ou déformé.",
      "Rayures profondes ou peinture endommagée.",
    ],
    steps: [
      QUOTE_STEP,
      EXAM_STEP,
      AGREEMENT_STEP,
      {
        title: "Réparation",
        text: "Selon les dégâts : débosselage, remise en forme ou remplacement des éléments, puis peinture.",
      },
      RETURN_STEP,
    ],
    practical: [PHOTOS_PRACTICAL, INSURANCE_PRACTICAL],
    faq: [
      {
        q: "Que faire après un accident avant de faire réparer la carrosserie ?",
        a: "Remplissez le constat amiable si un autre véhicule est en cause, déclarez le sinistre à votre assureur, puis demandez un devis à la carrosserie en joignant des photos des dégâts.",
      },
      {
        q: "Faut-il passer par son assurance ?",
        a: `Ce n’est pas obligatoire pour une petite réparation, mais c’est utile en cas de sinistre couvert par votre contrat. ${INSURANCE.text}`,
      },
      {
        q: "Comment obtenir un devis de carrosserie ?",
        a: "Avec le formulaire de devis en ligne (photos et vidéos acceptées), par téléphone au 06 87 09 40 03, ou directement à l’atelier du lundi au vendredi de 8 h à 18 h.",
      },
    ],
    related: ["peinture-automobile", "debosselage", "pare-chocs"],
  },
  {
    slug: "peinture-automobile",
    name: "Peinture automobile",
    summary: "Reprise de peinture après réparation, rayures et éclats.",
    serviceType: "Peinture automobile",
    title: "Peinture automobile à Vendeville – Carrosserie de Vendeville",
    description:
      "Peinture automobile à Vendeville : reprise de peinture après réparation, rayures, éléments abîmés. Demandez votre devis en ligne avec photos.",
    h1: "Peinture automobile à Vendeville",
    intro: [
      "La Carrosserie de Vendeville réalise la peinture des éléments de carrosserie : reprise après une réparation, rayures, éclats ou peinture abîmée sur une portière, une aile, un capot ou un pare-chocs.",
      "La peinture intervient le plus souvent à la fin d’une réparation de carrosserie, une fois l’élément redressé, réparé ou remplacé.",
    ],
    situationsTitle: "Quand faut-il refaire la peinture ?",
    situations: [
      "Rayure qui a traversé le vernis ou la peinture.",
      "Élément réparé ou remplacé à remettre à la teinte du véhicule.",
      "Éclats ou peinture abîmée après un choc.",
    ],
    steps: [
      QUOTE_STEP,
      EXAM_STEP,
      AGREEMENT_STEP,
      {
        title: "Préparation et peinture",
        text: "La surface est préparée, puis l’élément est peint à la teinte de votre véhicule.",
      },
      RETURN_STEP,
    ],
    practical: [PHOTOS_PRACTICAL, INSURANCE_PRACTICAL],
    faq: [
      {
        q: "Quelle est la différence entre peinture et débosselage ?",
        a: "Le débosselage redonne sa forme à une tôle enfoncée ; la peinture traite l’aspect de la surface. Une bosse sans dégât de peinture peut parfois être réparée sans repeindre ; une rayure profonde ou un élément remplacé demande une mise en peinture.",
      },
      {
        q: "Une simple rayure nécessite-t-elle de repeindre ?",
        a: "Cela dépend de sa profondeur. Envoyez une photo en gros plan avec votre demande de devis : l’atelier vous indiquera la réparation adaptée après examen.",
      },
    ],
    related: ["carrosserie", "debosselage", "pare-chocs"],
  },
  {
    slug: "debosselage",
    name: "Débosselage",
    summary: "Portière, aile, capot ou toit enfoncé remis en forme.",
    serviceType: "Débosselage automobile",
    title: "Débosselage à Vendeville – Carrosserie de Vendeville",
    description:
      "Débosselage automobile à Vendeville : portière, aile, capot ou toit enfoncé après un choc. Envoyez des photos pour votre devis.",
    h1: "Débosselage automobile à Vendeville",
    intro: [
      "Une portière, une aile, un capot ou un toit enfoncé après un choc ou un accrochage : la Carrosserie de Vendeville remet la tôle en forme.",
      "La méthode dépend de la taille de la bosse, de son emplacement et de l’état de la peinture ; elle est déterminée après examen du véhicule.",
    ],
    situationsTitle: "Quand faire débosseler son véhicule ?",
    situations: [
      "Bosse après un accrochage sur un parking.",
      "Portière ou aile enfoncée.",
      "Capot ou toit marqué par un choc.",
    ],
    steps: [
      QUOTE_STEP,
      EXAM_STEP,
      AGREEMENT_STEP,
      {
        title: "Débosselage",
        text: "La tôle est remise en forme ; si la peinture est touchée, l’élément est ensuite repeint.",
      },
      RETURN_STEP,
    ],
    practical: [
      "Pour une bosse, des photos prises de biais, avec la lumière qui se reflète sur la tôle, montrent mieux sa forme.",
      INSURANCE_PRACTICAL,
    ],
    faq: [
      {
        q: "Peut-on débosseler sans repeindre ?",
        a: "Parfois, lorsque la peinture n’est ni fissurée ni écaillée. Si elle est abîmée, le débosselage est suivi d’une mise en peinture. L’atelier vous le dira après examen.",
      },
      {
        q: "Quelles informations fournir pour un devis de débosselage ?",
        a: "Le modèle du véhicule, l’emplacement de la bosse et des photos (vue d’ensemble et gros plan). Le formulaire de devis en ligne accepte photos et vidéos.",
      },
    ],
    related: ["carrosserie", "peinture-automobile", "pare-chocs"],
  },
  {
    slug: "pare-chocs",
    name: "Pare-chocs",
    summary: "Pare-chocs fissuré, déformé ou arraché : réparé ou remplacé.",
    serviceType: "Réparation et remplacement de pare-chocs",
    title: "Réparation de pare-chocs à Vendeville",
    description:
      "Pare-chocs fissuré, déformé ou arraché ? Réparation ou remplacement de pare-chocs à Vendeville. Devis en ligne avec photos.",
    h1: "Réparation et remplacement de pare-chocs à Vendeville",
    intro: [
      "Un pare-chocs fissuré, déformé, rayé ou arraché après un choc : la Carrosserie de Vendeville le répare ou le remplace, puis le remet en peinture.",
      "Réparation ou remplacement : le choix dépend de l’étendue des dégâts et des fixations ; il est fait après examen du véhicule.",
    ],
    situationsTitle: "Que faire lorsqu’un pare-chocs est endommagé ?",
    situations: [
      "Pare-chocs qui pend ou dont les fixations ont cédé : faites-le examiner rapidement.",
      "Pare-chocs fissuré ou déformé après un choc à l’avant ou à l’arrière.",
      "Pare-chocs rayé ou dont la peinture est abîmée.",
    ],
    steps: [
      QUOTE_STEP,
      EXAM_STEP,
      AGREEMENT_STEP,
      {
        title: "Réparation ou remplacement",
        text: "Le pare-chocs est réparé ou remplacé, puis peint à la teinte du véhicule.",
      },
      RETURN_STEP,
    ],
    practical: [PHOTOS_PRACTICAL, INSURANCE_PRACTICAL],
    faq: [
      {
        q: "Un pare-chocs fissuré peut-il être réparé ?",
        a: "Selon la taille et l’emplacement de la fissure, et l’état des fixations. Sinon, il est remplacé. L’atelier vous propose la solution adaptée après examen.",
      },
      {
        q: "Que faire lorsqu’un pare-chocs est endommagé ?",
        a: "S’il pend ou se détache, évitez de rouler longtemps ainsi. Prenez des photos, déclarez le sinistre à votre assureur si un tiers est en cause, et demandez un devis.",
      },
    ],
    related: ["carrosserie", "peinture-automobile", "debosselage"],
  },
  {
    slug: "pare-brise",
    name: "Pare-brise",
    summary: "Remplacement du pare-brise fissuré ou impacté.",
    serviceType: "Remplacement de pare-brise",
    title: "Remplacement de pare-brise à Vendeville",
    description:
      "Remplacement de pare-brise à Vendeville. Franchise remboursée et sans avance de frais, sous conditions. Toutes compagnies d’assurance.",
    h1: "Remplacement de pare-brise à Vendeville",
    intro: [
      "Pare-brise fissuré ou impacté : la Carrosserie de Vendeville remplace le pare-brise de votre véhicule.",
      INSURANCE.text,
    ],
    situationsTitle: "Quand remplacer son pare-brise ?",
    situations: [
      "Fissure sur le pare-brise.",
      "Impact dans le champ de vision du conducteur.",
      "Pare-brise endommagé lors d’un accident.",
    ],
    steps: [
      {
        title: "Prise de contact",
        text: "Appelez l’atelier ou demandez un devis en ligne avec une photo du pare-brise.",
      },
      {
        title: "Assurance",
        text: "Munissez-vous de votre contrat d’assurance : la garantie bris de glace couvre souvent le pare-brise.",
      },
      { title: "Remplacement", text: "Le pare-brise est remplacé à l’atelier." },
      RETURN_STEP,
    ],
    practical: [
      "Indiquez le modèle du véhicule et joignez une photo du pare-brise à votre demande.",
      INSURANCE_PRACTICAL,
    ],
    faq: [
      {
        q: "Mon assurance prend-elle en charge le pare-brise ?",
        a: `Si votre contrat comprend la garantie bris de glace. ${INSURANCE.text}`,
      },
    ],
    related: ["carrosserie"],
  },
];

export function getServicePage(slug: string): ServicePage | undefined {
  return SERVICE_PAGES.find((p) => p.slug === slug);
}

/** General questions for /questions-frequentes. Answers must stay consistent with the site. */
export const GENERAL_FAQ: readonly Faq[] = [
  {
    q: "Où faire réparer sa carrosserie près de Vendeville ?",
    a: "La Carrosserie de Vendeville se trouve 21 rue de Faches, 59175 Vendeville, au sud de Lille, à proximité de Faches-Thumesnil, Lesquin, Templemars, Seclin et Ronchin. L’atelier est ouvert du lundi au vendredi de 8 h à 18 h.",
  },
  {
    q: "Comment demander un devis de carrosserie ?",
    a: "Avec le formulaire de devis en ligne, en joignant jusqu’à 5 photos et 2 vidéos des dégâts, par WhatsApp, ou par téléphone au 06 87 09 40 03.",
  },
  {
    q: "Quelles informations fournir pour un devis ?",
    a: "Vos coordonnées, la marque, le modèle et l’immatriculation du véhicule, la prestation souhaitée et une description des dégâts, avec des photos nettes : une vue d’ensemble et des gros plans.",
  },
  {
    q: "Comment se déroule une réparation après un accident ?",
    a: "Déclarez le sinistre à votre assureur (avec un constat amiable si un tiers est en cause), demandez un devis, puis le véhicule est examiné à l’atelier. Les travaux commencent après votre accord : débosselage ou remplacement des éléments, puis peinture.",
  },
  {
    q: "Quelle est la différence entre peinture et débosselage ?",
    a: "Le débosselage remet en forme une tôle enfoncée ; la peinture traite l’aspect de la surface (rayures, éclats, élément remplacé). Les deux se combinent souvent après un choc.",
  },
  {
    q: "Que faire lorsqu’un pare-chocs est endommagé ?",
    a: "S’il pend ou se détache, évitez de rouler longtemps ainsi. Prenez des photos, déclarez le sinistre si un tiers est en cause, et demandez un devis : il sera réparé ou remplacé selon les dégâts.",
  },
  {
    q: "Travaillez-vous avec les assurances ?",
    a: INSURANCE.text,
  },
  {
    q: "Quelles sont les autres prestations de l’atelier ?",
    a: "En plus de la carrosserie, de la peinture, du débosselage, des pare-chocs et du pare-brise, l’atelier assure la mécanique et l’entretien rapide de votre véhicule.",
  },
];
