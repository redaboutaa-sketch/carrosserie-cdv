// Builds the static crawler files from the same sources as the pages (site.ts, service-pages.ts).
// Write them with `bun scripts/generate-seo-files.ts`; src/test/seo.test.ts fails when a committed
// file in public/ differs from what these functions produce.

import { absoluteUrl, indexablePaths } from "./seo";
import { GENERAL_FAQ, SERVICE_PAGES } from "./service-pages";
import { INSURANCE, SERVICES, SITE } from "./site";

/** Date of the last significant content change, used as <lastmod>. Update it with the content. */
export const CONTENT_LAST_MODIFIED = "2026-12-20";

export function buildSitemap(): string {
  const urls = indexablePaths(SERVICE_PAGES)
    .map(
      (path) =>
        `  <url>\n    <loc>${absoluteUrl(path)}</loc>\n    <lastmod>${CONTENT_LAST_MODIFIED}</lastmod>\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function buildRobots(): string {
  return [
    "# Site vitrine de la Carrosserie de Vendeville : tout est public et indexable.",
    "# Les robots des moteurs de recherche et des assistants IA y sont autorisés.",
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${absoluteUrl("/sitemap.xml")}`,
    "",
  ].join("\n");
}

const ADDRESS = `${SITE.street}, ${SITE.city}`;
const OTHER_SERVICES = SERVICES.filter((s) => !s.page && s.key !== "carrosserie");

export function buildLlmsTxt(): string {
  return [
    `# ${SITE.name}`,
    "",
    `> Garage de carrosserie automobile situé ${ADDRESS}, au sud de Lille (Nord). Réparation de carrosserie après choc ou accident, peinture, débosselage, pare-chocs, remplacement de pare-brise, mécanique et entretien rapide.`,
    "",
    `Coordonnées : ${ADDRESS} · Téléphone ${SITE.phoneDisplay} · ${SITE.email}. Horaires : ${SITE.hours}.`,
    `Assurance : ${INSURANCE.text}`,
    "",
    "## Présentation",
    "",
    `- [Accueil](${absoluteUrl("/")}): présentation de l'atelier et de ses prestations`,
    `- [Contact et horaires](${absoluteUrl("/contact")}): adresse, horaires, téléphone, accès`,
    `- [Demander un devis](${absoluteUrl("/devis")}): formulaire de devis en ligne, photos et vidéos acceptées`,
    "",
    "## Prestations",
    "",
    `- [Toutes les prestations](${absoluteUrl("/prestations")})`,
    ...SERVICE_PAGES.map(
      (p) => `- [${p.name}](${absoluteUrl(`/prestations/${p.slug}`)}): ${p.description}`,
    ),
    ...OTHER_SERVICES.map((s) => `- ${s.title} : ${s.text} (présenté sur la page Prestations)`),
    "",
    "## Optional",
    "",
    `- [Questions fréquentes](${absoluteUrl("/questions-frequentes")}): devis, accident, assurance, peinture et débosselage`,
    `- [Version longue](${absoluteUrl("/llms-full.txt")}): contenu détaillé des pages publiques`,
    "",
  ].join("\n");
}

export function buildLlmsFullTxt(): string {
  const lines: string[] = [
    `# ${SITE.name}`,
    "",
    `> Garage de carrosserie automobile situé ${ADDRESS}, au sud de Lille (Nord), à proximité de Faches-Thumesnil, Lesquin, Templemars, Seclin et Ronchin.`,
    "",
    `Contenu public du site ${absoluteUrl("/")}, mis à jour le ${CONTENT_LAST_MODIFIED}. En cas de différence, les pages du site font foi.`,
    "",
    "## Coordonnées",
    "",
    `- Nom : ${SITE.name}`,
    `- Adresse : ${ADDRESS}`,
    `- Téléphone : ${SITE.phoneDisplay}`,
    `- E-mail : ${SITE.email}`,
    `- Horaires : ${SITE.hours}`,
    `- Devis : ${absoluteUrl("/devis")} (formulaire en ligne, photos et vidéos acceptées), par téléphone ou WhatsApp`,
    `- Assurance : ${INSURANCE.text}`,
    "",
    "## Prestations",
    "",
    ...SERVICES.map((s) => `- ${s.title} : ${s.text}`),
    "",
  ];
  for (const p of SERVICE_PAGES) {
    lines.push(
      `## ${p.h1}`,
      "",
      `Page : ${absoluteUrl(`/prestations/${p.slug}`)}`,
      "",
      ...p.intro.flatMap((t) => [t, ""]),
    );
    lines.push(`### ${p.situationsTitle}`, "", ...p.situations.map((s) => `- ${s}`), "");
    lines.push(
      "### Déroulement de l’intervention",
      "",
      ...p.steps.map((s, i) => `${i + 1}. ${s.title} : ${s.text}`),
      "",
    );
    lines.push(
      "### Questions fréquentes",
      "",
      ...p.faq.flatMap((f) => [`**${f.q}**`, "", f.a, ""]),
    );
  }
  lines.push(`## Questions fréquentes`, "", `Page : ${absoluteUrl("/questions-frequentes")}`, "");
  lines.push(...GENERAL_FAQ.flatMap((f) => [`### ${f.q}`, "", f.a, ""]));
  return lines.join("\n");
}

export const SEO_FILES: Record<string, () => string> = {
  "robots.txt": buildRobots,
  "sitemap.xml": buildSitemap,
  "llms.txt": buildLlmsTxt,
  "llms-full.txt": buildLlmsFullTxt,
};
