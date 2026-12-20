# SEO technique — mise en œuvre

Branche `feature/seo-geo-openseo`. Toutes les balises sont produites **côté serveur** (SSR TanStack Start) :
elles sont présentes dans le HTML initial, sans exécution JavaScript.

## Balises de tête (`src/lib/seo.ts`)

`pageHead({ path, title, description, jsonLd })` est utilisé par chaque route indexable et produit :

- `<title>` et `meta description` uniques (testés) ;
- `<link rel="canonical">` absolu sur `https://carrosserie-cdv.fr` ;
- Open Graph : `og:title`, `og:description`, `og:type`, `og:url`, `og:image` (1200×630, `public/images/carrosserie-de-vendeville-partage.jpg`), dimensions et `og:image:alt` ;
  `og:site_name` et `og:locale` (fr_FR) au niveau racine ;
- Twitter/X : `summary_large_image`, titre, description, image ;
- JSON-LD (voir ci-dessous), rendu en `<script type="application/ld+json">` par TanStack Router (`"script:ld+json"`).

La route racine ne définit ni canonical, ni `og:url`, ni `og:image` : une page ne peut pas hériter de ceux d'une autre.

## Pages

| URL | Title | JSON-LD |
|---|---|---|
| `/` | Carrosserie de Vendeville – Votre carrossier à Vendeville | AutoBodyShop, WebSite |
| `/prestations` | Prestations – Carrosserie de Vendeville | BreadcrumbList |
| `/prestations/carrosserie` | Réparation carrosserie à Vendeville, après accident ou sinistre | Service, BreadcrumbList, FAQPage |
| `/prestations/peinture-automobile` | Peinture automobile à Vendeville – … | Service, BreadcrumbList, FAQPage |
| `/prestations/debosselage` | Débosselage à Vendeville – … | Service, BreadcrumbList, FAQPage |
| `/prestations/pare-chocs` | Réparation de pare-chocs à Vendeville – … | Service, BreadcrumbList, FAQPage |
| `/prestations/pare-brise` | Remplacement de pare-brise à Vendeville – … | Service, BreadcrumbList, FAQPage |
| `/questions-frequentes` | Questions fréquentes – Carrosserie de Vendeville | BreadcrumbList, FAQPage |
| `/contact` | Contact et horaires – Carrosserie de Vendeville | AutoBodyShop, BreadcrumbList |
| `/devis` | Demander un devis – Carrosserie de Vendeville | BreadcrumbList |

Les pages de service sont servies par une seule route dynamique (`src/routes/prestations_.$slug.tsx`), alimentée par
`src/lib/service-pages.ts`. Un slug inconnu renvoie un vrai 404.

## Données structurées

- Entité principale : `AutoBodyShop` (sous-type de `AutomotiveBusiness` / `LocalBusiness`), `@id` stable
  `https://carrosserie-cdv.fr/#entreprise`. Champs : `name`, `url`, `logo`, `image`, `telephone`, `email`, `address`,
  `openingHoursSpecification` (lundi-vendredi 08:00-18:00), `hasMap`.
- **Volontairement absents** (non vérifiés) : `geo`, `sameAs` (URL de la fiche Google inconnue), `areaServed`,
  `priceRange`, `aggregateRating`, `review`. À ajouter quand le garage les confirme (voir `local-seo.md`).
- `Service` : un par page de prestation, `provider` → `@id` de l'entreprise.
- `FAQPage` : questions visibles sur la page uniquement. Google ne montre plus ce résultat enrichi que pour certains
  sites d'autorité ; le balisage reste valide et utile aux moteurs de réponse.
- `BreadcrumbList` sur toutes les pages internes.

Validation : JSON parsé et types vérifiés automatiquement (script de contrôle + tests Vitest). Contrôle manuel conseillé
après déploiement : https://search.google.com/test/rich-results et https://validator.schema.org/.

## Fichiers pour robots (`public/`)

Générés depuis le code par `bun scripts/generate-seo-files.ts` (`src/lib/seo-files.ts`) ; le test
`src/test/seo.test.ts` échoue si un fichier publié diffère de sa source, si le sitemap oublie une page ou si
`llms.txt` contient un lien inconnu.

- `robots.txt` : tout autorisé pour tous les robots (moteurs classiques et IA), directive `Sitemap`.
  Ce n'est pas un mécanisme de sécurité ; l'application métier `app.carrosserie-cdv.fr` est un autre hôte, non concerné.
- `sitemap.xml` : les 10 URLs canoniques indexables, `lastmod` = `CONTENT_LAST_MODIFIED` (à mettre à jour lors d'un
  changement de contenu significatif, pas à chaque déploiement).
- `llms.txt` / `llms-full.txt` : voir `geo-strategy.md`.

## Performance

| Action | Fichier |
|---|---|
| Image d'accueil en WebP 960/1600/2160 px (25-73 Ko au lieu de 1,9 Mo), `srcset` + PNG d'origine en repli | `src/routes/index.tsx`, `public/images/` |
| Logo en WebP 256/512 px (26/68 Ko au lieu de 341 Ko) ; chargement immédiat dans l'en-tête, différé dans le pied de page | `src/components/Logo.tsx`, `SiteHeader.tsx` |
| Compression gzip/brotli par Traefik (middleware `carrosserie-cdv-compress`) | `/opt/carrosserie-cdv/docker-compose.yml` (hors dépôt) |
| `Cache-Control: public, max-age=604800` sur `/images/*` et `/__l5e/*` (routeur Traefik dédié) | idem |

Non traité (proposé) : héberger Montserrat localement (paquet `@fontsource/montserrat`) pour supprimer la feuille de
style Google Fonts bloquante ; réduire le JavaScript initial (609 Ko non compressés, composants Radix inutilisés).

## Accessibilité

Structure de titres sans saut (H1 → H2 → H3), fil d'Ariane `nav` + `aria-current`, textes alternatifs conservés,
liens explicites. Lighthouse Accessibilité 100 avant et après.
