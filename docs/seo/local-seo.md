# SEO local et Google Business Profile

## NAP (Name, Address, Phone)

Source de vérité : `src/lib/site.ts` (données fournies par le garage, publiées sur le site).

| Champ | Valeur |
|---|---|
| Nom | Carrosserie de Vendeville |
| Adresse | 21 rue de Faches, 59175 Vendeville |
| Téléphone | 06 87 09 40 03 (+33 6 87 09 40 03) |
| E-mail | contact.carrosserie.cdv@gmail.com |
| Horaires | Du lundi au vendredi, 8 h – 18 h |
| Site | https://carrosserie-cdv.fr/ |

Ces valeurs apparaissent à l'identique sur l'accueil (pied de page), `/contact`, les pages de service, le JSON-LD
`AutoBodyShop`, `llms.txt` et `llms-full.txt`.

### Incohérences externes constatées (2026-12-20)

- Une fiche Bottin (https://www.bottin.fr/fiche-locale/gjcabdhahebfedicbcb--avatacar--vendeville.htm) associe le
  21 rue de Faches à « Avatacar », garage marqué fermé. Si c'est l'ancienne enseigne du même local : demander la
  mise à jour ou la fermeture de ces fiches (Bottin, Pages Jaunes, 118712, Mappy) pour qu'elles ne contredisent pas
  la Carrosserie de Vendeville.
- Aucune fiche « Carrosserie de Vendeville » n'a été trouvée dans les annuaires consultés : à créer (Pages Jaunes,
  idGarages, Mappy, Apple Plans, Bing Places) avec exactement le NAP ci-dessus.

## Google Business Profile — checklist (accès non disponible)

À faire par le propriétaire sur https://business.google.com :

1. **Revendiquer / créer** la fiche « Carrosserie de Vendeville » à l'adresse exacte ; vérifier le repère sur la carte.
2. **Catégorie principale** : « Carrosserie » (Auto body shop). **Secondaires** (seulement si exactes) :
   « Atelier de peinture automobile », « Service de réparation de pare-brise automobile », « Garage automobile »
   (mécanique), « Service de débosselage ».
3. **Prestations** : Réparation de carrosserie, Peinture automobile, Débosselage, Réparation / remplacement de
   pare-chocs, Remplacement de pare-brise, Mécanique, Entretien rapide — avec un lien vers la page correspondante.
4. **Horaires** : lundi-vendredi 8:00-18:00 ; samedi et dimanche fermés ; horaires exceptionnels (jours fériés).
5. **Téléphone** : 06 87 09 40 03. **Site** : `https://carrosserie-cdv.fr/` ; lien de rendez-vous/devis : `https://carrosserie-cdv.fr/devis`.
6. **Photos réelles** : façade et enseigne, atelier, équipe, véhicules avant/après (avec accord des clients,
   plaques masquées). Ajouter les mêmes photos au site pour remplacer l'image d'illustration.
7. **Description** : reprendre la description factuelle de `llms.txt` (750 caractères max).
8. **Avis** : demander un avis aux clients satisfaits (lien court GBP) et répondre à tous. **Jamais de faux avis**,
   ni d'avis achetés ou rédigés par le garage ; aucune note n'est déclarée dans le JSON-LD.
9. **Attributs** : moyens de paiement, accessibilité — seulement s'ils sont exacts.

Après création de la fiche : communiquer son URL publique et, si elles sont confirmées, les coordonnées GPS du
repère ; elles seront ajoutées au JSON-LD (`sameAs`, `geo`, `hasMap`).

## Zone desservie

Les communes voisines (Faches-Thumesnil, Lesquin, Templemars, Seclin, Ronchin) sont citées comme **information
d'accès** (« à proximité de »), pas comme zone d'intervention : le garage n'a pas confirmé de zone. `areaServed`
n'est donc pas déclaré. Pas de pages par ville.

## Citations et liens locaux (proposés)

- Annuaires : Pages Jaunes, idGarages, Mappy, Apple Business Connect, Bing Places, annuaire de la mairie de Vendeville.
- Partenaires réels (assureurs, experts, dépanneurs) s'ils acceptent de citer le garage.
