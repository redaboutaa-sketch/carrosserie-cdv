# Phase 2 — rapport (2026-12-20)

## 1. Consolidation GitHub

| Branche | Commit | Contenu |
|---|---|---|
| `main` | `a415af2` | Version Lovable d'origine (WhatsApp) — **sans** Brevo, Supabase autonome, DeepSeek, SEO |
| `feat/brevo-email` (PR #1) | `fab91d9` | Brevo |
| `feat/self-hosted-supabase` (PR #2) | `1e3f259` | + Supabase autonome |
| `feat/deepseek-damage` (local, non poussée) | `d954127` | + DeepSeek |
| `feature/seo-geo-openseo` (PR #3) | `240b99b` | SEO/GEO (sur `main`) |
| `deploy/seo-geo` (local) | `03f7452` | `feat/deepseek-damage` + PR #3 = **production actuelle** |

Commits en production absents de `main` : `fab91d9`, `1e3f259`, `d954127`, `5c16c57`, `c52e2bb`, `2684fc6`,
`240b99b` et les deux fusions `51ffe03`, `03f7452`.

**Branche d'intégration `integration/production`** = `deploy/seo-geo` (tout ce qui tourne en production) +
phase 2. Elle remplace les PR #1, #2 et #3 (à fermer après fusion). Aucune fonctionnalité perdue : la branche
contient tous les commits de production (`git log origin/main..integration/production`), `deploy.sh` y trouve
Brevo, Supabase autonome et DeepSeek, et l'image Docker de production se construit avec ses tests.

Après fusion dans `main` : déployer avec `scripts/deploy.sh` (défaut `origin/main`), mettre à jour le RUNBOOK
(retirer la consigne `deploy/seo-geo`), supprimer les branches locales `deploy/seo-geo` et `feat/deepseek-damage`.
Attention : `main` est la branche synchronisée avec Lovable ; la fusion y fera apparaître ces commits.

**Infrastructure versionnée** : `deploy/vps/` (compose avec les deux labels Traefik — compression et cache
images —, Dockerfile, scripts, init Supabase, RUNBOOK), sans secret (valeurs dans `.env` / `runtime.env` 600) ;
`deploy/vps/check-sync.sh` vérifie l'égalité avec `/opt/carrosserie-cdv` (OK le 2026-12-20).

## 2. Performance mobile

| Changement | Effet |
|---|---|
| Montserrat auto-hébergée (WOFF2 variable 400-800, OFL, latin + latin-ext en `unicode-range`), préchargement du latin (38 Ko), repli Arial à métriques ajustées, suppression de Google Fonts | plus de CSS externe bloquant ni de connexion tierce |
| Retrait du middleware client `attachSupabaseAuth` (inutile : aucune authentification) | JS principal 582 → 357 Ko bruts ; supabase-js n'est plus téléchargé |
| Préchargement de l'image LCP (`imagesrcset`, priorité haute) | délai de chargement de l'image 1 261 → ~290 ms |
| Logo : variante 384 px, ré-encodage (512 px : 66 → 49 Ko), `fetchpriority="low"` | ne concurrence plus l'image LCP |

Mesures **A/B comparables** (Lighthouse 12, accueil, 3 runs chacun, mêmes conditions : image Docker de production
actuelle vs nouvelle, sur 127.0.0.1 derrière un nginx gzip) :

| | Avant (prod `03f7452`) | Après |
|---|---|---|
| Mobile — performance | 80 / 87 / 87 | **96 / 97 / 97** |
| Mobile — LCP | 3,9 / 3,2 / 3,3 s | **2,4 / 2,4 / 2,4 s** |
| Mobile — FCP | 3,6 / 2,9 / 3,0 s | 1,9 s |
| Mobile — poids | 380 Kio | 298 Kio |
| Ordinateur — performance | 100 ×3 | 100 ×3 (LCP 0,5-0,6 s, CLS 0) |
| CLS | 0 / 0,005 | 0 |

Production le 2026-12-20 (avant déploiement de la phase 2) : mobile 85-86, LCP 3,5 s ; ordinateur 99.
Les chiffres de production après déploiement seront à relever (rapport hebdomadaire). INP non mesurable en
laboratoire ; TBT 0 ms.

Non fait (gain faible, risque) : CSS critique en ligne (17 Ko compressés), découpage du JS restant (121 Ko
inutilisés au premier rendu, code React/TanStack).

## 3. Page d'accueil

Ajout de sections construites uniquement à partir d'informations déjà publiées : présentation locale
(+ mécanique / entretien), « Carrosserie, peinture et pare-brise » (5 cartes avec liens), « Comment demander un
devis ? » (3 étapes), 3 questions fréquentes avec lien vers la FAQ. Maquette et bandeau conservés ; ~140 → ~400 mots.

## 4-6. SEO local, citations, Google

- `local-citations.md` : seule fiche trouvée au 21 rue de Faches = **Bottin « Avatacar », FERMÉ, autre
  téléphone (01 73 00 03 37), autres horaires (lun.-sam.)** ; aucune fiche Carrosserie de Vendeville dans les
  annuaires consultés. Questions à poser au garage avant toute correction.
- `google-setup.md` : Search Console (propriété domaine, TXT), connexion à OpenSEO, Google Business Profile
  (catégories, description de 537 caractères, prestations, photos réelles, publications, avis authentiques),
  Bing Webmaster Tools, IndexNow (non activé).

## 7. OpenSEO / DataForSEO

Instance unique vérifiée (0.1.36, santé OK, ~0,8 Gio, loopback, fichiers 600, inscription fermée, MCP 401 sans
clé), sauvegarde créée et planifiée. DataForSEO absent : même `search_serp_locations` l'exige. Plan de suivi de
20 mots-clés, localisation, fréquence et coûts : `monitoring.md`.

## 8. GEO

`geo-benchmark.md` : 6 questions testées le 2026-12-20 sur le seul moteur IA accessible sans frais (recherche web
de Claude) → **0 mention sur 6** (site non encore indexé) ; aucun carrossier identifié à Vendeville par le moteur.
Protocole mensuel manuel + option OpenSEO payante non activée.

## 9. Reporting et modèle générique

- `/opt/seo-geo-kit` (dépôt Git local) : `monitoring/weekly_report.py` + `run-weekly.sh`, planifié **lundi 08:00
  heure de Paris** (`/etc/cron.d/seo-geo-weekly`) ; contrôles payants séparés et désactivés. Premier rapport :
  `reports/carrosserie-cdv/2026-12-20.md`.
- `template/` : code générique paramétré (`SiteConfig`), test, `PLAYBOOK.md`, `OPENSEO-MULTI-SITE.md`
  (une organisation et une clé MCP par client dans l'instance unique).

## 10. Tests

| Contrôle | Résultat |
|---|---|
| Vitest | 65/65 (47 de la branche SEO + 14 Brevo/Supabase/DeepSeek + 4 nouveaux garde-fous de performance) |
| TypeScript (`tsc --noEmit`) | OK (3 erreurs strictes corrigées dans les tests SEO) |
| Build Docker de production (Dockerfile du VPS, tests inclus) | OK |
| Formulaire de devis | appels serveur `describeDamage` / `submitDevis` identiques ancien/nouveau (validation, honeypot) ; CSRF cross-site → 403 sur les deux |
| Fichiers GEO | régénérés et testés |
| Traefik | `/opt/traefik` non modifié ; labels du site identiques à `deploy/vps` |
| Autres applications | inchangées ; `app.carrosserie-cdv.fr` 200 ; aucun conteneur dégradé par ces travaux (`zenfixo-worker` déjà « unhealthy » depuis 3 semaines) |

## Actions humaines

1. Relire et fusionner la PR de consolidation, puis déployer `origin/main` (ou valider un déploiement de la branche).
2. Ajouter le TXT Google Search Console (DNS) ; créer/revendiquer la fiche Google Business Profile.
3. Répondre aux questions de `local-citations.md` (Avatacar, samedi, pause de midi).
4. Décider du budget DataForSEO (dépôt minimal 50 $, usage estimé < 2 $/mois) et, si oui, fournir la clé.
5. Fournir des photos réelles de l'atelier.
