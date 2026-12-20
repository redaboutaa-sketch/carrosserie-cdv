# Résultats SEO — référence avant / après

Mesures du 2026-12-20, production `https://carrosserie-cdv.fr`. Données de **laboratoire** (Lighthouse 12,
simulation) et de crawl (OpenSEO) : ce ne sont pas des données terrain. Aucune position, impression ni clic n'est
encore mesuré (Search Console et DataForSEO non connectés).

## Technique

| Contrôle | Avant | Après |
|---|---|---|
| Pages indexables | 4 | 10 |
| `sitemap.xml` | 404 | 200, XML valide, 10 URLs |
| `robots.txt` | 200, sans `Sitemap` | 200, avec `Sitemap` |
| `llms.txt` / `llms-full.txt` | 404 / 404 | 200 `text/plain; charset=utf-8` / 200 |
| Canonical | aucun | absolu sur les 10 pages |
| JSON-LD | aucun | AutoBodyShop, WebSite, Service ×5, BreadcrumbList, FAQPage |
| `og:image` / `og:url` | aucun | sur les 10 pages |
| Compression HTTP | aucune | gzip (Traefik) |
| Cache des images | aucun | 7 jours |
| Issues OpenSEO (crawl gratuit) | 4 : thin content ×3, saut de titre ×1 | 4 : thin content ×1 (accueil, 138 mots), title > 60 car. ×3 → titles corrigés ensuite |

## Lighthouse (production)

| Page / appareil | Perf. avant | Perf. après | LCP avant → après | FCP avant → après | Poids avant → après |
|---|---|---|---|---|---|
| Accueil, mobile | 58 | 85 | 14,8 s → 3,6 s | 5,3 s → 3,1 s | 2 935 → 365 Kio |
| Accueil, ordinateur | 84 | 100 | 2,5 s → 0,7 s | 1,1 s → 0,7 s | 2 935 → 348 Kio |
| Réparation carrosserie, mobile | — | 86 | — → 3,4 s | — → 3,1 s | 339 Kio |
| Réparation carrosserie, ordinateur | — | 100 | — → 0,7 s | — → 0,7 s | 298 Kio |

SEO, Accessibilité et Bonnes pratiques : 100 avant et après. CLS ≤ 0,005. TBT 0 ms après (200 ms avant sur mobile).
Le LCP mobile simulé reste au-dessus de 2,5 s : prochaine étape, héberger la police Montserrat localement
(feuille Google Fonts bloquante) et alléger le JavaScript initial. Les Core Web Vitals réels (75e percentile)
seront visibles dans la Search Console quand le trafic sera suffisant.

## Suivi proposé

Hebdomadaire (lundi), à partir de la connexion de la Search Console :

1. Search Console : pages indexées, impressions, clics, CTR, requêtes « vendeville » et communes voisines.
2. OpenSEO : audit de crawl gratuit (sans Lighthouse) — détecte régressions de titres, liens, contenu.
3. Conversions : demandes de devis enregistrées (`quote_requests`) et clics `tel:` / WhatsApp (à instrumenter si
   une mesure d'audience avec consentement est mise en place ; aucune n'est installée aujourd'hui, donc pas de
   double suivi ni de bandeau cookies nécessaire).
4. Avec budget validé : suivi de positions (10-15 mots-clés) et visibilité IA dans OpenSEO.

Séparer toujours les **données observées** (Search Console, demandes de devis) des **estimations d'outils**
(volumes, difficulté, visibilité IA).
