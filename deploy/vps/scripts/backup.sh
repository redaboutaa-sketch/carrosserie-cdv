#!/usr/bin/env bash
# Sauvegarde Carrosserie CDV :
#  - configuration (compose, .env, runtime.env, scripts, supabase/, supabase-setup/, assets) ;
#  - données : dump PostgreSQL (schémas public et cdv_ops + tables storage.buckets/objects)
#    et fichiers du stockage (photos/vidéos des devis).
# Usage : backup.sh [--config-only]
set -euo pipefail

ROOT=/opt/carrosserie-cdv
DEST="$ROOT/backups"
KEEP_CONFIG=30
KEEP_DATA=14
ts=$(date +%Y%m%d-%H%M%S)
umask 077

sha=$(git -C "$ROOT/app" rev-parse HEAD 2>/dev/null || echo unknown)
tag=$(grep -E '^IMAGE_TAG=' "$ROOT/.env" | cut -d= -f2)
meta="$DEST/.meta-$ts"
printf 'date=%s\ngit_sha=%s\nimage_tag=%s\n' "$ts" "$sha" "$tag" > "$meta"

# --- Configuration
out="$DEST/config-$ts.tar.gz"
tar -C "$ROOT" -czf "$out" --exclude='supabase-setup/.verify-deps' \
  docker-compose.yml .env runtime.env docker scripts assets supabase supabase-setup RUNBOOK.md \
  "backups/$(basename "$meta")"
echo "Config : $out ($(du -h "$out" | cut -f1)) — commit $sha, image $tag"

# --- Données
if [ "${1:-}" != "--config-only" ]; then
  if [ "$(docker inspect -f '{{.State.Health.Status}}' carrosserie-cdv-db 2>/dev/null)" != healthy ]; then
    echo "ERREUR : base carrosserie-cdv-db indisponible, données NON sauvegardées" >&2
    rm -f "$meta"; exit 1
  fi
  dir="$DEST/data-$ts"
  mkdir -p "$dir"
  cp "$meta" "$dir/meta.txt"
  pgd() { docker exec carrosserie-cdv-db pg_dump -U supabase_admin -h localhost -d postgres "$@"; }
  pgd -Fc -n public -n cdv_ops > "$dir/app.dump"
  pgd -Fc --data-only -t storage.buckets -t storage.objects > "$dir/storage-meta.dump"
  docker exec carrosserie-cdv-storage tar -C /var/lib/storage -czf - . > "$dir/storage-files.tar.gz"
  rows=$(docker exec carrosserie-cdv-db psql -U supabase_admin -h localhost -d postgres -tA \
    -c "select (select count(*) from public.quote_requests) || ' devis, ' || (select count(*) from storage.objects) || ' fichiers'")
  # Contrôle : les archives sont lisibles
  docker exec -i carrosserie-cdv-db pg_restore --list < "$dir/app.dump" >/dev/null
  tar -tzf "$dir/storage-files.tar.gz" >/dev/null
  echo "$rows" > "$dir/counts.txt"
  chmod -R go-rwx "$dir"
  echo "Données : $dir ($(du -sh "$dir" | cut -f1)) — $rows"
fi
rm -f "$meta"
chmod 600 "$out"

# Rotation
ls -1t "$DEST"/config-*.tar.gz 2>/dev/null | tail -n +$((KEEP_CONFIG + 1)) | xargs -r rm -f
ls -1dt "$DEST"/data-* 2>/dev/null | tail -n +$((KEEP_DATA + 1)) | xargs -r rm -rf
