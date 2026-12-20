# OpenSEO — installation et MCP

## État (2026-12-20)

| Élément | État |
|---|---|
| Installation | **Faite**, `/opt/open-seo` (clone du dépôt officiel, commit `90ec204`, version 0.1.36) |
| Méthode | Docker Standalone officiel (`deploy/standalone/compose.yaml`) + `compose.local.yaml` (sous-réseau explicite `10.248.160.0/28`, les pools Docker par défaut du VPS étant épuisés) |
| Image | `ghcr.io/every-app/open-seo-standalone@sha256:4bc7cfff…` (épinglée dans `.env`) |
| Accès | **local uniquement** : `http://127.0.0.1:3091` (Nginx du projet sur la boucle locale) ; aucun port de base ou de stockage publié |
| Exposition publique | **Non** : `seo.carrosserie-cdv.fr` n'a pas d'enregistrement DNS ; Traefik non modifié |
| Authentification | Mode `password` ; compte administrateur créé (identifiants : `/opt/open-seo/ADMIN_CREDENTIALS.txt`, mode 600) ; inscription fermée |
| Projet | « Carrosserie de Vendeville » (`carrosserie-cdv.fr`, marché France / fr), id `996876b8-4127-40d7-aab4-ae0cc3f680fb` |
| DataForSEO | **Non configuré** (aucune clé) : recherche de mots-clés, positions, backlinks, Lighthouse indisponibles |
| OpenRouter, Google OAuth (GSC/GA4), Maps, Context | Non configurés |
| Mémoire | ≈ 0,5 Gio au repos (runtime plafonné à 2 Gio) ; le VPS disposait de ≈ 8 Gio disponibles |
| MCP Claude Code | **Configuré et testé** (portée utilisateur, serveur `openseo`) |
| Sauvegardes | Première sauvegarde le 2026-12-20 (`/opt/open-seo/backups/2026-12-20`, 18 Mo, 700) ; planifiée chaque dimanche 03:20 (`/etc/cron.d/openseo-backup`, 4 conservées). Persistance vérifiée après redémarrage |
| Contrôle sécurité (2026-12-20) | port 3091 lié à 127.0.0.1 seulement (injoignable depuis l'IP publique) ; `ADMIN_CREDENTIALS.txt`, `MCP_API_KEY`, `.env` en 600 et non servis en HTTP (404) ; inscription fermée (403) ; MCP sans clé ou clé invalide → 401 |

Accès à l'interface depuis un poste : `ssh -L 3091:127.0.0.1:3091 root@76.13.44.177`, puis http://localhost:3091.

## Commandes

```bash
cd /opt/open-seo
export COMPOSE_FILE=deploy/standalone/compose.yaml:deploy/standalone/compose.local.yaml
docker compose ps
curl -fsS http://127.0.0.1:3091/api/health | jq .
docker compose logs --tail 100 init runtime storage crawl-gateway web
# Appliquer une nouvelle clé (.env) :
docker compose up -d --force-recreate init web crawl-gateway
# Sauvegarde (arrête brièvement l'app) :
node scripts/celld/backup.mjs backup ./backups/$(date +%F)
```

Ne jamais lancer `docker compose down -v` (supprime données et secrets).

## Activer les données (budget à valider)

1. Créer un compte DataForSEO (1 $ offert, recharge minimale 50 $) ou treg.to (paiement à l'appel).
2. Mettre la valeur Base64 `login:password` dans `deploy/standalone/.env` → `DATAFORSEO_API_KEY=` (fichier 600, hors Git).
3. `docker compose up -d --force-recreate init web crawl-gateway`, puis vérifier `/api/health`.

Ordres de grandeur DataForSEO (tarifs publics, à vérifier sur https://dataforseo.com/pricing) : une requête de
volumes de mots-clés ou une page de résultats Google coûte de l'ordre du centime ou moins ; un suivi hebdomadaire de
15 mots-clés reste de l'ordre de quelques euros par mois. Utiliser les outils `estimate_*` d'OpenSEO avant d'activer
un suivi ou un audit planifié. **Aucun audit payant planifié n'a été activé.**

## Exposition publique (quand souhaitée)

1. Créer l'enregistrement DNS `A seo.carrosserie-cdv.fr → 76.13.44.177`.
2. `BETTER_AUTH_URL=https://seo.carrosserie-cdv.fr` dans `.env`, puis `docker compose up -d --force-recreate init web crawl-gateway`.
3. Ajouter au service `web` (via un fichier compose local) le réseau `traefik-public` et des labels Traefik
   (`Host(\`seo.carrosserie-cdv.fr\`)`, `websecure`, `certresolver letsencrypt`), sans modifier `/opt/traefik`.
4. Garder `AUTH_MODE=password` (jamais `local_noauth` en public).

## MCP Claude Code

- Serveur : `http://127.0.0.1:3091/mcp`, authentification par clé API OpenSEO (`oseo_…`), stockée dans
  `/opt/open-seo/MCP_API_KEY` (600) et dans `~/.claude.json` (configuration utilisateur de Claude Code, root).
- Commande utilisée : `claude mcp add --transport http -s user openseo http://127.0.0.1:3091/mcp --header "Authorization: Bearer <clé>"`.
- Tests : `initialize` OK, `tools/list` → 106 outils, `whoami` OK ; sans clé ou avec une clé invalide → **401**.
- Premier usage : audit de site gratuit (crawl sans Lighthouse) du 2026-12-20, 4 pages — résultats dans
  `initial-audit.md`.
- Révoquer la clé : OpenSEO → Settings → API keys.

## Agent Skills

Les skills officiels s'installent avec `npx skills add every-app/open-seo` (voir https://openseo.so/docs/skills/setup).
Non installés : ils ne servent qu'avec des données DataForSEO.
