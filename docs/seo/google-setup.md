# Google Search Console, Google Business Profile, Bing Webmaster Tools, IndexNow

Aucun accès Google ni DNS n'a été fourni : rien n'a été créé ni modifié. Aucun jeton de vérification n'est inventé.

## 1. Google Search Console (priorité P0)

**Propriété de type domaine** (`carrosserie-cdv.fr`, couvre https, http et www) :

1. https://search.google.com/search-console → Ajouter une propriété → **Domaine** → `carrosserie-cdv.fr`.
2. Google affiche un enregistrement `TXT` (`google-site-verification=…`). L'ajouter à la **racine** de la zone DNS
   chez le registraire (le site pointe vers 76.13.44.177 ; le registraire n'est pas sur le VPS).
   → Action humaine, ou transmettre le jeton pour que l'ajout soit fait avec votre autorisation.
3. Cliquer sur Valider (la propagation peut prendre de quelques minutes à quelques heures).

Après validation :

- **Sitemaps** → soumettre `https://carrosserie-cdv.fr/sitemap.xml` (10 URLs).
- **Inspection d'URL** → « Demander l'indexation » dans cet ordre : `/`, `/prestations/carrosserie`, `/contact`,
  `/devis`, `/prestations`, `/prestations/peinture-automobile`, `/prestations/debosselage`,
  `/prestations/pare-chocs`, `/prestations/pare-brise`, `/questions-frequentes`.
- Vérifier pour chacune : « L'URL est sur Google », canonique choisie par Google = canonique déclarée,
  exploration autorisée, page récupérée (HTTP 200).
- Suivi hebdomadaire : **Performances** (impressions, clics, CTR, position moyenne, requêtes « vendeville » et
  communes voisines), **Pages** (indexées / non indexées et raison), **Statistiques d'exploration** (erreurs 4xx/5xx),
  **Signaux Web essentiels** (données terrain mobile/ordinateur, disponibles seulement avec assez de trafic),
  **Améliorations** (fil d'Ariane, données structurées).

### Connexion à OpenSEO (pour le rapport hebdomadaire)

1. Google Cloud Console → projet → écran de consentement OAuth (externe, mode test, votre compte en testeur).
2. Activer « Google Search Console API » (et « Google Analytics Data API » si GA4 un jour).
3. Identifiants OAuth « Application Web » avec les URI de redirection :
   `<BETTER_AUTH_URL>/api/gsc/oauth/callback` et `<BETTER_AUTH_URL>/api/ga4/oauth/callback`.
   OpenSEO étant en `http://localhost:3091`, faire la connexion via le tunnel SSH
   (`ssh -L 3091:127.0.0.1:3091 root@76.13.44.177`) ; Google accepte `http://localhost`.
4. Mettre `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` dans `/opt/open-seo/deploy/standalone/.env` (600),
   puis `docker compose up -d --force-recreate init web crawl-gateway` (voir `openseo-setup.md`).
5. OpenSEO → projet → Settings → connecter Search Console → choisir `sc-domain:carrosserie-cdv.fr`.
   Le rapport hebdomadaire affichera alors impressions, clics et pages (API Google gratuite).

## 2. Google Business Profile (priorité P0)

### Catégories (seulement celles qui correspondent aux prestations confirmées)

- Principale : **Carrosserie** (Auto body shop).
- Secondaires : **Atelier de peinture automobile** ; **Service de réparation de pare-brise automobile** ;
  **Garage automobile** ou **Atelier de réparation automobile** (mécanique) ; **Service de débosselage**
  si la catégorie est proposée en français. Pas de catégorie de concession, de vente ni de dépannage.

### Description (à coller, 750 caractères max — 537 ici)

> La Carrosserie de Vendeville est un garage de carrosserie automobile situé 21 rue de Faches à Vendeville, au sud
> de Lille. L'atelier répare la carrosserie après un choc, un accrochage ou un accident : débosselage, peinture,
> réparation et remplacement de pare-chocs. Il remplace aussi les pare-brise et assure la mécanique et l'entretien
> rapide. Franchise remboursée et sans avance de frais, sous conditions ; nous travaillons avec toutes les
> compagnies d'assurance. Devis en ligne avec photos sur carrosserie-cdv.fr ou au 06 87 09 40 03.

### Prestations (avec lien)

| Prestation | Lien |
|---|---|
| Réparation de carrosserie | https://carrosserie-cdv.fr/prestations/carrosserie |
| Peinture automobile | https://carrosserie-cdv.fr/prestations/peinture-automobile |
| Débosselage | https://carrosserie-cdv.fr/prestations/debosselage |
| Réparation et remplacement de pare-chocs | https://carrosserie-cdv.fr/prestations/pare-chocs |
| Remplacement de pare-brise | https://carrosserie-cdv.fr/prestations/pare-brise |
| Mécanique | https://carrosserie-cdv.fr/prestations |
| Entretien rapide | https://carrosserie-cdv.fr/prestations |

Ne pas indiquer de prix : aucun n'a été communiqué.

### Informations pratiques

- Adresse : 21 rue de Faches, 59175 Vendeville — vérifier le repère sur la carte (entrée de l'atelier).
- Téléphone : 06 87 09 40 03 · Site : https://carrosserie-cdv.fr/ · Lien de devis : https://carrosserie-cdv.fr/devis
- Horaires : lundi-vendredi 8:00-18:00, samedi et dimanche fermés (à confirmer, cf. `local-citations.md`) ;
  ajouter les fermetures exceptionnelles (fêtes, congés).

### Publications suggérées (une par semaine ou toutes les deux semaines, photos réelles uniquement)

1. « Sinistre carrosserie ou pare-brise ? Franchise remboursée et sans avance de frais, sous conditions » + lien `/prestations/pare-brise`.
2. « Comment demander un devis avec photos » (capture du formulaire) + lien `/devis`.
3. Avant/après d'une réparation réelle (accord du client, plaque masquée) + lien vers la prestation.
4. « Pare-chocs abîmé : que faire ? » + lien `/prestations/pare-chocs`.
5. Fermetures exceptionnelles (fin d'année, été).

### Photos réelles à réaliser (jamais d'images de synthèse présentées comme l'atelier)

Façade et enseigne de jour ; entrée et accès véhicules ; atelier (vue d'ensemble) ; zone de peinture ;
équipe au travail (avec accord) ; 3 à 5 réparations avant/après (plaques masquées, accord écrit) ; accueil.
Format paysage, 1 200 px minimum, sans filtre. Reprendre les mêmes photos sur le site pour remplacer l'illustration
actuelle de la page d'accueil.

### Collecte d'avis authentiques

1. Récupérer le lien court « Demander des avis » dans la fiche.
2. Le remettre à **chaque** client à la restitution (carte avec QR code, SMS ou e-mail après la réparation),
   sans sélectionner les clients satisfaits et sans contrepartie.
3. Répondre à tous les avis sous 48 h, y compris négatifs, sans données personnelles.
4. Interdits : faux avis, avis rédigés par le garage ou des proches, avis achetés, avis contre remise
   (règles Google et article L121-4 du Code de la consommation). Aucune note n'est déclarée dans le JSON-LD du site.

Une fois la fiche créée : transmettre son URL publique (ajout en `sameAs` du JSON-LD) et, si confirmées, les
coordonnées du repère (`geo`).

## 3. Bing Webmaster Tools

1. https://www.bing.com/webmasters → **Importer depuis Google Search Console** (le plus simple, après l'étape 1),
   ou vérification par enregistrement DNS `CNAME` / fichier XML (jeton fourni par Bing).
2. Soumettre le sitemap. Bing alimente aussi des assistants IA (Copilot, et en partie ChatGPT Search) :
   utile pour la visibilité GEO.

## 4. IndexNow

Pertinent pour Bing, Yandex, Seznam, Naver (Google ne l'utilise pas). Mise en place proposée, **non activée** :

1. Générer une clé (8 à 128 caractères hexadécimaux) et la publier dans `public/<clé>.txt` (fichier contenant la clé).
2. Après un déploiement qui modifie des pages publiques : `POST https://api.indexnow.org/indexnow` avec
   `{"host":"carrosserie-cdv.fr","key":"<clé>","urlList":[…URLs modifiées…]}`, ou l'outil OpenSEO
   `submit_indexnow_urls`.
3. Ne notifier que les URLs réellement modifiées ; pas d'envoi automatique à chaque déploiement sans changement.

Sur un site de 10 pages, le gain est faible : à faire après Bing Webmaster Tools.
