# Benchmark de visibilité IA (GEO)

**Ne pas confondre** : la présence de l'entreprise dans `llms.txt` / `llms-full.txt` ou dans le JSON-LD
ne garantit aucune citation par un moteur de réponse. Seule une mesure sur les réponses réelles compte.

## Cohérence llms.txt / llms-full.txt

Générés depuis le code des pages (`src/lib/seo-files.ts`, `bun scripts/generate-seo-files.ts`) ;
`src/test/seo.test.ts` vérifie qu'ils sont identiques à leur source, que chaque lien de `llms.txt` pointe vers une
page existante, et que le téléphone y figure. Vérifié en production le 2026-12-20 : HTTP 200, `text/plain; charset=utf-8`.

## Questions de référence

1. Quel carrossier choisir près de Vendeville ?
2. Où faire réparer une carrosserie près de Seclin ?
3. Où faire repeindre une voiture près de Lesquin ?
4. Quel garage propose du débosselage près de Lille Sud ?
5. Où faire réparer un pare-chocs près de Vendeville ?
6. Comment obtenir un devis de carrosserie à Vendeville ?

Complémentaires (pour le suivi OpenSEO) : « carrosserie Vendeville avis », « carrossier Faches-Thumesnil »,
« remplacement pare-brise sans avance de frais Lille Sud », « réparation voiture accidentée Templemars ».

## Mesure n° 1 — 2026-12-20 (réelle)

Moteur : **recherche web de Claude (Anthropic)**, seul moteur de réponse IA accessible sans dépense depuis le VPS.
Localisation : aucune géolocalisation (requête textuelle, serveurs situés hors de France). Le site était en ligne
depuis le 2026-12-19 et **pas encore indexé** (Search Console non connectée) : ce relevé est le point zéro.

| # | Moteur | Date | Mention de Carrosserie de Vendeville | URL citée | Concurrents / sources cités | Exactitude | Localisation |
|---|---|---|---|---|---|---|---|
| 1 | Claude web search | 2026-12-20 | Non | — | Offre d'emploi France Travail (carrossier-peintre « basé à Vendeville »), AD Carrosserie Vincendeau, annuaires hors zone (Vendée) | Confusion Vendeville / Vendée dans les sources ; conclut qu'aucun carrossier n'est identifié | aucune |
| 2 | Claude web search | 2026-12-20 | Non | — | AD Carrosserie Flament (Seclin), Garage et Carrosserie Flament, Midas Seclin | Cohérent pour Seclin | aucune |
| 3 | Claude web search | 2026-12-20 | Non | — | Meca-Custom (Haubourdin), AD Auto Prestige (Lezennes), AD Hottin (Lys-lez-Lannoy), Carrosserie du Nord (Roubaix) | Cohérent ; aucun carrossier « à Lesquin » trouvé | aucune |
| 4 | Claude web search | 2026-12-20 | Non | — | Carrosserie Lespineux, Dbcarrosserie, Garage Saint Maurice Motrio (Lille 59800), AD Carrosserie Lilloise | Garages de Lille-centre/Fives présentés comme « Lille Sud » | aucune |
| 5 | Claude web search | 2026-12-20 | Non | — | AD Carrosserie Vincendeau, Justacoté (pare-brise près de Vendeville), Vroomly (prix indicatif) | Aucun carrossier local identifié | aucune |
| 6 | Claude web search | 2026-12-20 | Non | — | idGarages (Vendeville), Vroomly, annuaires de Vendée | Confusion Vendeville / Vendée | aucune |

**Résultat : 0 mention sur 6.** Constat utile : pour Vendeville, les moteurs ne trouvent aujourd'hui **aucun**
carrossier identifié — la place est libre, à condition d'être indexé et présent dans les annuaires et sur Google Maps.

## Protocole pour les mesures suivantes

- Fréquence : mensuelle (manuelle, gratuite) ; hebdomadaire seulement avec le suivi OpenSEO payant.
- Moteurs gratuits manuels : ChatGPT (recherche activée), Perplexity, Google (AI Overviews / mode IA), Copilot,
  Claude. Navigation privée, sans compte si possible ; noter la ville affichée par le moteur.
- Enregistrer pour chaque question : moteur, date, mention (oui/non, rang), URL citée, concurrents cités,
  exactitude (adresse, téléphone, horaires, prestations), localisation utilisée. Copier la réponse brute en annexe.
- Mesure automatisée (payante, **non activée**) : OpenSEO `generate_ai_visibility_prompts` →
  `save_ai_visibility_tracker` → `estimate_ai_visibility_cost` (à valider) → `set_ai_visibility_schedule`.
  Requiert `DATAFORSEO_API_KEY` et `OPENROUTER_API_KEY`.

Ne jamais reporter de résultat non observé.
