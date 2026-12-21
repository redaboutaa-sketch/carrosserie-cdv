#!/usr/bin/env bash
# Revient à une version précédente de Carrosserie CDV, sans toucher aux données
# (aucune donnée locale ; Supabase n'est pas modifié).
# Usage : rollback.sh            -> liste les versions disponibles
#         rollback.sh <tag|sha>  -> bascule sur cette version (reconstruit l'image si absente)
set -euo pipefail

ROOT=/opt/carrosserie-cdv
APP="$ROOT/app"
LOG="$ROOT/logs/deployments.log"
cd "$ROOT"
exec 9>"$ROOT/.deploy.lock"
flock -n 9 || { echo "Un déploiement est en cours." >&2; exit 1; }
log() { echo "[$(date '+%F %T')] $*" | tee -a "$LOG"; }

current=$(grep -E '^IMAGE_TAG=' .env | cut -d= -f2)
if [ $# -eq 0 ]; then
  echo "Version actuelle : $current"
  echo "Images disponibles localement :"
  docker image ls carrosserie-cdv --format '  {{.Tag}}  ({{.CreatedSince}})'
  echo "Historique des déploiements :"; grep SUCCES "$LOG" 2>/dev/null | tail -10 || true
  exit 0
fi

if [ -n "$(git -C "$APP" status --porcelain)" ]; then
  echo "Modifications locales dans $APP : à traiter manuellement avant rollback." >&2; exit 1
fi
sha=$(git -C "$APP" rev-parse --verify "$1^{commit}")
tag=${sha:0:12}
[ "$tag" = "$current" ] && { echo "Déjà sur $tag."; exit 0; }

"$ROOT/scripts/backup.sh" | tee -a "$LOG"
git -C "$APP" checkout --quiet --detach "$sha"
sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$tag/" .env
if ! docker image inspect "carrosserie-cdv:$tag" >/dev/null 2>&1; then
  log "Image $tag absente : reconstruction"
  "$ROOT/scripts/fetch-assets.sh"
  docker compose build --build-arg GIT_SHA="$sha" web >>"$ROOT/logs/build-$tag.log" 2>&1
fi
docker compose up -d --no-deps web
sleep 20
if "$ROOT/scripts/healthcheck.sh"; then
  log "ROLLBACK : $current -> $tag OK"
else
  log "ROLLBACK : $current -> $tag KO — vérifier ; retour possible avec : rollback.sh $current"
  exit 1
fi
