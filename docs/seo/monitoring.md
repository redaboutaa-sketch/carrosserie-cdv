# Suivi SEO/GEO — rapport hebdomadaire

## Système en place

| Élément | Emplacement |
|---|---|
| Kit générique (scripts, modèle, configuration par site) | `/opt/seo-geo-kit` (hors dépôt, mode 700) |
| Script de rapport | `/opt/seo-geo-kit/monitoring/weekly_report.py <site>` |
| Configuration du site | `/opt/seo-geo-kit/sites/carrosserie-cdv.env` (aucun secret : la clé MCP est lue dans `/opt/open-seo/MCP_API_KEY`, 600) |
| Planification | `/etc/cron.d/seo-geo-weekly` — **lundi 08:00, heure de Paris** (fuseau du VPS : Europe/Paris) |
| Rapports | `/opt/seo-geo-kit/reports/carrosserie-cdv/AAAA-MM-JJ.md` + `.json` (comparaison avec la semaine précédente) |
| Journal | `/opt/seo-geo-kit/logs/weekly.log` |
| Sauvegarde OpenSEO | `/etc/cron.d/openseo-backup` — dimanche 03:20, 4 sauvegardes conservées |

Lancer à la main : `python3 /opt/seo-geo-kit/monitoring/weekly_report.py carrosserie-cdv` (≈ 45 s ;
`--no-lighthouse` pour aller plus vite). Code de sortie 1 s'il y a des anomalies.

## Contenu du rapport

| Section | Source | Coût |
|---|---|---|
| État du site, disponibilité HTTP, compression, certificat TLS | requêtes directes | gratuit |
| robots.txt, sitemap.xml, llms.txt, llms-full.txt (statut, type, contenu non HTML) | requêtes directes | gratuit |
| Pages du sitemap : title, description, canonical, H1, JSON-LD, mots, noindex ; liens internes cassés | HTML serveur | gratuit |
| Erreurs SEO techniques | audit OpenSEO (crawl sans Lighthouse ni rendu JS) | gratuit |
| Performances mobile / ordinateur et évolution | Lighthouse 12 local | gratuit |
| Impressions, clics, pages indexées | Search Console via OpenSEO | gratuit, **après connexion Google** |
| Positions, visibilité IA | OpenSEO rank tracker / AI visibility | **payant, désactivé** (`PAID_ENABLED=0`) |
| Concurrents | texte de configuration ; mesure via `find_serp_competitors` | payant, désactivé |
| Anomalies et actions prioritaires | calculées | — |

Le rapport **ne modifie rien et ne publie rien** : les actions proposées sont à valider par un humain.

Premier rapport : `/opt/seo-geo-kit/reports/carrosserie-cdv/2026-12-20.md` (production actuelle :
anomalie « performance mobile 86 < 90 », corrigée par la PR de consolidation une fois déployée).

## Suivi de positions prévu (à activer après budget)

Projet OpenSEO : « Carrosserie de Vendeville » (`996876b8-4127-40d7-aab4-ae0cc3f680fb`).
Localisation : DataForSEO propose la ville (« Lille,Hauts-de-France,France » ou équivalent — nom exact à obtenir
avec `search_serp_locations`, qui exige la clé) ; Vendeville n'est probablement pas une localisation DataForSEO :
utiliser **Lille** pour l'organique, et la **grille locale Google Maps** (`get_local_rank_grid`, centrée sur
l'atelier, 3×3, 2 km) pour le pack local. Appareil : mobile. Profondeur : 40.

| # | Mot-clé | Localisation | Page cible | Intention | Position initiale | Fréquence |
|---|---|---|---|---|---|---|
| 1 | carrosserie de vendeville | Lille | / | marque | n.d. | hebdo |
| 2 | carrosserie vendeville | Lille | / | transactionnelle locale | n.d. | hebdo |
| 3 | carrossier vendeville | Lille | / | transactionnelle locale | n.d. | hebdo |
| 4 | garage vendeville | Lille | / | transactionnelle locale | n.d. | hebdo |
| 5 | réparation carrosserie vendeville | Lille | /prestations/carrosserie | transactionnelle | n.d. | hebdo |
| 6 | réparation voiture accidentée lille | Lille | /prestations/carrosserie | transactionnelle | n.d. | hebdo |
| 7 | carrosserie lille sud | Lille | / | transactionnelle locale | n.d. | hebdo |
| 8 | carrosserie faches-thumesnil | Lille | / | transactionnelle locale | n.d. | hebdo |
| 9 | carrosserie lesquin | Lille | / | transactionnelle locale | n.d. | hebdo |
| 10 | carrosserie seclin | Lille | / | transactionnelle locale | n.d. | hebdo |
| 11 | carrosserie templemars | Lille | / | transactionnelle locale | n.d. | hebdo |
| 12 | carrosserie ronchin | Lille | / | transactionnelle locale | n.d. | hebdo |
| 13 | peinture automobile vendeville | Lille | /prestations/peinture-automobile | transactionnelle | n.d. | hebdo |
| 14 | peinture voiture lille sud | Lille | /prestations/peinture-automobile | transactionnelle | n.d. | hebdo |
| 15 | débosselage lille | Lille | /prestations/debosselage | transactionnelle | n.d. | hebdo |
| 16 | réparation pare-chocs lille | Lille | /prestations/pare-chocs | transactionnelle | n.d. | hebdo |
| 17 | remplacement pare-brise vendeville | Lille | /prestations/pare-brise | transactionnelle | n.d. | hebdo |
| 18 | pare-brise sans avance de frais lille | Lille | /prestations/pare-brise | transactionnelle | n.d. | hebdo |
| 19 | devis carrosserie en ligne | France | /devis | transactionnelle | n.d. | mensuelle |
| 20 | que faire pare-chocs endommagé | France | /questions-frequentes | informationnelle | n.d. | mensuelle |

### Coûts estimés (tarifs publics DataForSEO, à confirmer avec `estimate_rank_tracker_cost` avant activation)

- Suivi organique : de l'ordre de 0,002 $ par mot-clé et par relevé en mode « live » (moins en mode file d'attente) ;
  20 mots-clés × ~4,3 relevés/mois ≈ **0,2 à 0,5 $/mois** (OpenSEO estime au plus deux lectures par mot-clé).
- Volumes et difficulté (`get_keyword_metrics`, 20 mots-clés, une fois) : **≈ 0,05 à 0,15 $**.
- Grille locale Maps 3×3 (9 recherches) × 5 mots-clés, mensuelle : **≈ 0,1 à 0,3 $/mois**.
- Visibilité IA (OpenRouter + DataForSEO) : estimer avec `estimate_ai_visibility_cost` ; ordre de grandeur
  quelques centimes par prompt et par moteur.
- Contrainte réelle : DataForSEO exige un **dépôt minimal de 50 $** (1 $ offert) ; treg.to permet de payer à l'appel.

### Activation (après validation du budget)

1. Mettre `DATAFORSEO_API_KEY` dans `/opt/open-seo/deploy/standalone/.env` et recréer `init web crawl-gateway`.
2. Via MCP : `search_serp_locations` (gratuit) → `create_rank_tracker` (planification **manuelle** par défaut) →
   `add_rank_tracking_keywords` → `estimate_rank_tracker_cost` → validation humaine → `set_rank_tracker_schedule`
   (hebdomadaire, lundi 06:00 Europe/Paris, avant le rapport).
3. Renseigner `RANK_TRACKER_ID` et `PAID_ENABLED=1` dans `sites/carrosserie-cdv.env`, et ajouter `--paid` dans
   `run-weekly.sh` : seule la lecture des résultats est faite par le rapport.
