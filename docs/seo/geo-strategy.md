# GEO — compréhension par les moteurs de réponse et assistants IA

Objectif : que l'entreprise et ses prestations soient **identifiables sans ambiguïté** (nom, lieu, services,
coordonnées) et que les réponses aux questions courantes soient **factuelles et citables**. Aucune citation
dans ChatGPT, Perplexity ou Google AI Overviews ne peut être garantie.

## Ce qui a été fait

- **Entité unique** : `AutoBodyShop` avec `@id` stable, NAP identique sur toutes les pages et dans `llms.txt`.
- **Pages de service** structurées de la même manière : description, situations, déroulement, informations
  pratiques, questions fréquentes, appel à l'action, prestations complémentaires.
- **Page `/questions-frequentes`** répondant en clair à : où faire réparer sa carrosserie près de Vendeville,
  comment demander un devis, quelles informations fournir, déroulement après accident, différence peinture /
  débosselage, pare-chocs endommagé, assurances, autres prestations.
- **HTML sémantique** rendu côté serveur : `h1`-`h3`, listes, `dl` pour les FAQ, fil d'Ariane.
- **`/llms.txt`** (format https://llmstxt.org/) : nom, description courte, coordonnées, liens vers les pages réelles,
  section `Optional`.
- **`/llms-full.txt`** : contenu public complet (coordonnées, prestations, déroulements, FAQ), daté, avec la
  mention « les pages du site font foi ».

Ces deux fichiers sont **générés depuis le code des pages** (`src/lib/seo-files.ts`) : ils ne peuvent pas diverger
du site sans faire échouer les tests. Ils ne contiennent aucune donnée client, interne, de l'application métier ni
aucune promesse non publiée. `llms.txt` n'est pas un facteur de classement Google ; son usage varie selon les
outils IA.

## Règles de contenu

- Aucun prix, délai, garantie, agrément d'assureur ou zone d'intervention tant que le garage ne les a pas confirmés.
- La phrase d'assurance est reprise mot pour mot du site (`INSURANCE` dans `src/lib/site.ts`).
- Pas de réécriture artificielle pour les IA : le texte est écrit pour les clients.

## Ce qui renforcerait la visibilité (à fournir par le garage)

1. **Photos réelles** de l'atelier, de l'équipe et de réparations (avant/après) — l'image actuelle semble
   illustrative.
2. Présentation de l'entreprise : date de création, expérience, nom du responsable, équipements (cabine de
   peinture, etc.) — uniquement des faits vérifiables.
3. Fiche Google Business Profile et avis réels ; profils d'annuaires cohérents (voir `local-seo.md`).
4. Exemples de réparations réelles, avec accord des clients.

## Mesure

OpenSEO (avec clés DataForSEO + OpenRouter) : `generate_ai_visibility_prompts` puis `save_ai_visibility_tracker`
pour suivre si l'entreprise est citée sur des prompts du type « carrossier près de Vendeville ». Estimer le coût
avec `estimate_ai_visibility_cost` avant toute activation.
