# Audit SEO initial — carrosserie-cdv.fr

Date : 2026-12-20. Version auditée : production, commit `d954127` (contenu identique à `main` pour les pages publiques).
Outils : requêtes HTTP (`curl`), analyse du HTML serveur, Lighthouse 12 (Chromium 130, simulation), audit OpenSEO
(auto-hébergé, crawl de 4 pages, sans Lighthouse ni rendu JavaScript).

## Domaine

| Contrôle | Constat |
|---|---|
| `https://carrosserie-cdv.fr/` | 200, certificat Let's Encrypt valide (Traefik) |
| `https://www.carrosserie-cdv.fr/` | 301 → `https://carrosserie-cdv.fr/` |
| `http://carrosserie-cdv.fr/` | 301 → HTTPS |
| `carrosserie-dv.fr` | **aucun enregistrement DNS** : domaine non utilisé, rien n'est configuré (non vérifié comme nous appartenant) |
| Slash final | `/prestations/` → 307 vers `/prestations` (redirection temporaire, sans impact : aucun lien ne pointe vers la version avec slash) |

Domaine canonique retenu : **`https://carrosserie-cdv.fr`**.

## Constats

| # | Anomalie | Impact | Gravité | Fichiers |
|---|---|---|---|---|
| 1 | Pas de `sitemap.xml` (404) | Découverte des pages par les moteurs moins fiable | Moyenne | `public/sitemap.xml` |
| 2 | `robots.txt` sans directive `Sitemap` | idem | Faible | `public/robots.txt` |
| 3 | Aucune URL canonique | Risque de duplication (paramètres, variantes), signal de page préférée absent | Moyenne | `src/routes/*.tsx` |
| 4 | Aucune donnée structurée (JSON-LD) | Entreprise locale non décrite pour Google et les moteurs IA | Élevée (SEO local) | `src/routes/*.tsx` |
| 5 | Contenu très court : 84 mots (accueil), 105 (contact), 116-125 (prestations) — signalé « thin content » par OpenSEO | Peu de signaux de pertinence pour les requêtes locales et de service | Élevée | `src/routes/index.tsx`, `prestations.tsx`, `contact.tsx` |
| 6 | Une seule page pour toutes les prestations ; peinture, débosselage, pare-chocs non mentionnés | Aucune page ne peut se positionner sur ces requêtes | Élevée | nouvelles routes |
| 7 | Hiérarchie de titres H1 → H3 sur `/prestations` (OpenSEO `heading-order-skip`) | Structure sémantique moins claire | Faible | `src/components/ServicesGrid.tsx` |
| 8 | Pas d'`og:url`, `og:image`, `og:site_name`, `og:locale`, ni `twitter:title/description/image` | Partages sociaux sans image, aperçus pauvres | Faible | `src/routes/__root.tsx`, routes |
| 9 | Image principale PNG de **1,9 Mo** (2160×720) en LCP | LCP mobile 14,8 s (Lighthouse, simulation 4G lente) | Élevée | `src/routes/index.tsx` |
| 10 | Logo PNG de 341 Ko affiché à 256 px, chargé en `loading="lazy"` dans l'en-tête (au-dessus de la ligne de flottaison) | Poids inutile, affichage retardé | Moyenne | `src/components/Logo.tsx`, `SiteHeader.tsx` |
| 11 | **Aucune compression HTTP** (HTML, JS de 609 Ko, CSS de 81 Ko envoyés bruts) | Poids total 2,9 Mo, FCP mobile 5,3 s | Élevée | labels Traefik (`/opt/carrosserie-cdv/docker-compose.yml`) |
| 12 | Images `/__l5e/*` servies sans `Cache-Control` | Rechargées à chaque visite | Faible | labels Traefik |
| 13 | Polices Google Fonts chargées en CSS externe bloquant | Retarde le premier rendu | Faible | `src/routes/__root.tsx` (non corrigé, voir `technical-seo.md`) |
| 14 | Image d'atelier vraisemblablement illustrative (rendu de synthèse), pas une photo réelle | Faible preuve d'expérience (E-E-A-T, GEO) | Moyenne | contenu à fournir par le garage |
| 15 | Annuaires en ligne : l'adresse 21 rue de Faches apparaît sous un autre nom (« Avatacar », fiche Bottin marquée fermée) | Incohérence NAP pour Google | Moyenne | hors site, voir `local-seo.md` |

## Points conformes

- Rendu serveur (SSR) : titres, textes, liens et formulaire présents dans le HTML sans JavaScript.
- `<html lang="fr">`, `title` et `meta description` uniques par page, un seul H1 par page.
- Liens internes sans 404 ; 404 réels (statut HTTP 404) pour les URLs inconnues.
- En-têtes de sécurité : HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.
- Fichiers `/assets/*` versionnés servis avec `Cache-Control: public, max-age=31536000, immutable`.
- `robots.txt` (200, `text/plain`) n'empêche aucun robot.
- Lighthouse : SEO 100, Accessibilité 100, Bonnes pratiques 100 (mobile et ordinateur).
- Aucune balise `noindex`.

## Mesures de référence (avant)

Lighthouse 12, page d'accueil, production, 2026-12-20 (laboratoire, pas des données terrain) :

| | Performance | LCP | CLS | TBT | FCP | Poids |
|---|---|---|---|---|---|---|
| Mobile | 58 | 14,8 s | 0 | 200 ms | 5,3 s | 2 935 Kio |
| Ordinateur | 84 | 2,5 s | 0 | 0 ms | 1,1 s | 2 935 Kio |

Aucune donnée terrain (CrUX / Search Console) n'est disponible : le site est trop récent et la Search Console n'est pas connectée.
