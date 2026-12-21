#!/usr/bin/env bash
# Déploie une nouvelle version de Carrosserie CDV.
# Usage : deploy.sh [ref]     ref = branche, tag ou SHA (défaut : origin/main)
# Refuse un commit sans le code d'hébergement autonome (email.server.ts, storage-url.server.ts).
#
# Étapes : état actuel -> sauvegarde -> récupération Git -> assets -> build (avec tests)
#          -> bascule du seul service "web" -> healthcheck -> retour arrière automatique si KO.
# Aucune autre application n'est touchée ; aucun volume n'est supprimé.
set -euo pipefail

ROOT=/opt/carrosserie-cdv
APP="$ROOT/app"
LOG="$ROOT/logs/deployments.log"
REF="${1:-origin/main}"
cd "$ROOT"

exec 9>"$ROOT/.deploy.lock"
flock -n 9 || { echo "Un déploiement est déjà en cours." >&2; exit 1; }

log() { echo "[$(date '+%F %T')] $*" | tee -a "$LOG"; }
set_tag() { sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$1/" "$ROOT/.env"; }

# 1-2. État de la production et version actuelle
prev_tag=$(grep -E '^IMAGE_TAG=' .env | cut -d= -f2)
prev_sha=$(git -C "$APP" rev-parse HEAD)
log "Début déploiement ref=$REF (actuel : commit $prev_sha, image $prev_tag)"
"$ROOT/scripts/healthcheck.sh" --local || log "ATTENTION : la production n'était pas saine avant déploiement"

# 3. Sauvegarde de la configuration
"$ROOT/scripts/backup.sh" | tee -a "$LOG"

# 4. Récupération GitHub — jamais de reset --hard sur des modifications locales
if [ -n "$(git -C "$APP" status --porcelain)" ]; then
  log "ECHEC : modifications locales dans $APP — à sauvegarder/traiter manuellement. Aucune action."
  git -C "$APP" status --short
  exit 1
fi
git -C "$APP" fetch --quiet origin
new_sha=$(git -C "$APP" rev-parse --verify "$REF^{commit}")
new_tag=${new_sha:0:12}
if [ "$new_tag" = "$prev_tag" ]; then
  log "Déjà à jour ($new_sha). Rien à faire."
  exit 0
fi
log "Nouvelle version : $new_sha"
git -C "$APP" log --oneline "$prev_sha..$new_sha" 2>/dev/null | head -20 | tee -a "$LOG" || true
# Fonctions indispensables à l'hébergement autonome (Brevo, Supabase local)
for req in src/lib/email.server.ts src/lib/storage-url.server.ts; do
  if ! git -C "$APP" cat-file -e "$new_sha:$req" 2>/dev/null; then
    log "ECHEC : $req absent du commit $new_sha (PR Brevo / Supabase autonome non fusionnée ?). Production inchangée."
    exit 1
  fi
done
if ! git -C "$APP" grep -q DEEPSEEK_API_KEY "$new_sha" -- src/lib/damage.server.ts; then
  log "ECHEC : description IA DeepSeek absente du commit $new_sha (PR DeepSeek non fusionnée ?). Production inchangée."
  exit 1
fi
if git -C "$APP" diff --name-only "$prev_sha" "$new_sha" | grep -qE '^supabase/'; then
  log "ATTENTION : supabase/ a changé côté Lovable ; vérifier manuellement (buckets, politiques) — non appliqué automatiquement."
fi
git -C "$APP" checkout --quiet --detach "$new_sha"

restore_git() { git -C "$APP" checkout --quiet --detach "$prev_sha"; }

# 5. Assets Lovable
if ! "$ROOT/scripts/fetch-assets.sh" | tee -a "$LOG"; then
  log "ECHEC récupération des assets — production inchangée."; restore_git; exit 1
fi

# 6-7. Dépendances (lockfile) + tests + build — la production actuelle continue de tourner
set_tag "$new_tag"
if ! docker compose build --build-arg GIT_SHA="$new_sha" web >>"$ROOT/logs/build-$new_tag.log" 2>&1; then
  set_tag "$prev_tag"; restore_git
  log "ECHEC build/tests (voir logs/build-$new_tag.log) — production inchangée ($prev_tag)."
  exit 1
fi

# 8. Migrations (drizzle/migrations) : uniquement additives, avec sauvegarde préalable.
#    Faites AVANT la bascule : l'ancienne version doit rester compatible (migrations additives).
mig_rc=0; "$ROOT/scripts/migrate.sh" 2>&1 | tee -a "$LOG" || mig_rc=${PIPESTATUS[0]}
if [ "$mig_rc" -ne 0 ]; then
  set_tag "$prev_tag"; restore_git
  log "ECHEC migrations (code $mig_rc ; 2 = migration destructrice à valider à la main) — production inchangée ($prev_tag)."
  exit 1
fi

# 9. Redémarrage du seul service concerné
docker compose up -d --no-deps web

# 10. Santé
for _ in $(seq 1 18); do
  [ "$(docker inspect -f '{{.State.Health.Status}}' carrosserie-cdv-web 2>/dev/null)" = healthy ] && break
  sleep 5
done
if "$ROOT/scripts/healthcheck.sh"; then
  log "SUCCES : $new_sha déployé (image carrosserie-cdv:$new_tag). Précédente : $prev_tag"
  # Ne conserve que les 5 dernières images de CE projet (jamais celles des autres applications)
  docker image ls carrosserie-cdv --format '{{.CreatedAt}}|{{.Tag}}' | sort -r | tail -n +6 | cut -d'|' -f2 \
    | grep -vxE "$new_tag|$prev_tag" | xargs -r -I{} docker image rm "carrosserie-cdv:{}" >/dev/null 2>&1 || true
  exit 0
fi

# 12. Retour arrière automatique
log "ECHEC healthcheck — retour à $prev_tag"
set_tag "$prev_tag"; restore_git
docker compose up -d --no-deps web
sleep 20
"$ROOT/scripts/healthcheck.sh" --local && log "Retour arrière effectué ($prev_tag)." || log "ALERTE : retour arrière KO, intervention manuelle requise."
exit 1
