# Stratégie de mots-clés — Carrosserie de Vendeville

Date : 2026-12-20.

## Limites des données

- **Aucun volume, difficulté ni position mesurés** : OpenSEO est installé mais sans clé DataForSEO (outil payant,
  budget non validé). Les colonnes « Volume », « Difficulté » et « Position » sont donc « n.d. » et devront être
  remplies par OpenSEO (`research_keywords`, `get_keyword_metrics`, `create_rank_tracker`) une fois la clé fournie.
- Les priorités ci-dessous sont des **hypothèses qualitatives** fondées sur les prestations confirmées par le garage
  (carrosserie, peinture, débosselage, pare-chocs, pare-brise, mécanique, service rapide) et la géographie.
- Le site étant en ligne depuis le 2026-12-19, il n'a pas encore de position observable.

## Zone de chalandise

L'atelier est au 21 rue de Faches, 59175 Vendeville, commune du sud de la métropole lilloise. Communes voisines
étudiées : Faches-Thumesnil, Lesquin, Templemars, Seclin, Ronchin, et le sud de Lille. Les recherches « carrosserie »
sont majoritairement locales (pack local Google Maps) : la fiche Google Business Profile pèsera davantage que le site
pour les requêtes « près de moi » et les requêtes de communes voisines.

Concurrents observés dans les résultats de recherche (2026-12-20, recherche web générale, à confirmer avec
`find_serp_competitors` / `get_local_serp_results`) :

- AD Carrosserie Lilloise II — 247 route d'Arras, Faches-Thumesnil (réseau AD).
- Carrosserie Flament — Seclin (réseau AD, présente sur idGarages).
- Frédéric Marinthe, carrossier — 187 rue du Général de Gaulle, Templemars.
- Concessions de marques à Faches-Thumesnil (Renault, Dacia) disposant d'ateliers carrosserie.
- Plateformes : idGarages, Pages Jaunes, AD.fr (fortes sur les requêtes génériques).

Sources : https://acceslibre.beta.gouv.fr/app/59-faches-thumesnil/a/carrosserie/erp/ad-carrosserie-lilloise-ii/ ,
https://www.ad.fr/garage/ad-carrosserie-flament-merlin , https://www.idgarages.com/fr-fr/garage/seclin/1023769_carrosserie-flament ,
https://www.auto-selection.com/services/annuaire/carrosserie/frederic-marinthe-templemars-59-fiche-61027 .

Aucune carrosserie concurrente n'apparaît sous le nom de Vendeville : la requête de marque et les requêtes
« … Vendeville » sont les plus accessibles.

## Mots-clés et pages cibles

| Mot-clé | Intention | Lieu | Volume | Diff. | Position | Page cible | Priorité |
|---|---|---|---|---|---|---|---|
| carrosserie de vendeville | Navigation (marque) | Vendeville | n.d. | n.d. | n.d. | `/` | Haute |
| carrosserie vendeville | Transaction locale | Vendeville | n.d. | n.d. | n.d. | `/` | Haute |
| carrossier vendeville | Transaction locale | Vendeville | n.d. | n.d. | n.d. | `/` | Haute |
| réparation carrosserie vendeville | Transaction | Vendeville | n.d. | n.d. | n.d. | `/prestations/carrosserie` | Haute |
| réparation voiture accidentée (+ ville) | Transaction | Vendeville / sud Lille | n.d. | n.d. | n.d. | `/prestations/carrosserie` | Haute |
| peinture automobile vendeville | Transaction | Vendeville | n.d. | n.d. | n.d. | `/prestations/peinture-automobile` | Moyenne |
| débosselage vendeville / débosselage lille sud | Transaction | Vendeville, Lille sud | n.d. | n.d. | n.d. | `/prestations/debosselage` | Moyenne |
| réparation pare-chocs (+ ville) | Transaction | Vendeville | n.d. | n.d. | n.d. | `/prestations/pare-chocs` | Moyenne |
| remplacement pare-brise vendeville | Transaction | Vendeville | n.d. | n.d. | n.d. | `/prestations/pare-brise` | Moyenne |
| carrosserie lille sud | Transaction locale | Lille sud | n.d. | n.d. | n.d. | `/` (pack local) | Moyenne |
| carrosserie seclin / carrossier lesquin / carrosserie faches-thumesnil / carrosserie ronchin / carrosserie templemars | Transaction locale | communes voisines | n.d. | n.d. | n.d. | `/` + `/contact` (mention d'accès) et fiche Google | Moyenne à faible |
| devis carrosserie en ligne | Transaction | — | n.d. | n.d. | n.d. | `/devis` | Moyenne |
| que faire après un accident carrosserie / pare-chocs endommagé que faire | Information | — | n.d. | n.d. | n.d. | `/questions-frequentes` | Faible (GEO) |

## Règles éditoriales

- Pas de pages par commune : les communes voisines sont citées une fois, comme information d'accès
  (accueil, contact, FAQ). Leur positionnement dépendra surtout de la fiche Google et des avis.
- Une page par prestation réellement proposée ; chaque mot-clé principal a une seule page cible (pas de cannibalisation).
- Le nom de la ville apparaît dans le title et le H1 des pages de service, puis naturellement dans le texte, sans répétition.

## Prochaines étapes (avec clé DataForSEO, budget à valider)

1. `get_keyword_metrics` sur la liste ci-dessus (location 2250 France, ou la zone Lille), ≈ quelques centimes.
2. `get_local_serp_results` / `find_serp_competitors` pour « carrosserie vendeville », « carrosserie seclin »,
   « carrosserie faches-thumesnil » afin de confirmer les concurrents réels.
3. Créer un suivi de positions (`create_rank_tracker`) sur 10 à 15 mots-clés, hebdomadaire — estimer le coût
   d'abord avec `estimate_rank_tracker_cost`.
