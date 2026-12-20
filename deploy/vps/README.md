# Déploiement VPS (copie de référence versionnée)

Ces fichiers sont ceux qui tournent sur le VPS dans `/opt/carrosserie-cdv` (hors du clone `app/`) :
`docker-compose.yml` (dont les labels Traefik), `docker/Dockerfile`, `scripts/*.sh`, init Supabase, `RUNBOOK.md`.

- **Aucun secret** : les valeurs sensibles restent dans `/opt/carrosserie-cdv/.env` et `runtime.env` (mode 600),
  jamais dans Git. `docker-compose.yml` ne fait que les référencer (`${...}`).
- Labels Traefik ajoutés le 2026-12-20 (SEO/performance) : middleware `carrosserie-cdv-compress` (gzip/brotli)
  et routeur `carrosserie-cdv-static` (`Cache-Control: public, max-age=604800` sur `/images/*` et `/__l5e/*`).
- Vérifier l'écart entre cette copie et le VPS : `deploy/vps/check-sync.sh`.
- Modifier l'infrastructure : changer le fichier ici (PR), puis le recopier dans `/opt/carrosserie-cdv`
  et l'appliquer (`docker compose up -d --no-deps web` pour les labels). `/opt/traefik` n'est jamais modifié.
