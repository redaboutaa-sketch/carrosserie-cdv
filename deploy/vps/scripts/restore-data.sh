#!/usr/bin/env bash
# Restaure les DONNÉES de Carrosserie CDV depuis backups/data-AAAAMMJJ-HHMMSS.
#
#   restore-data.sh <dossier>                 -> vérifie la sauvegarde dans une base jetable (sans risque)
#   restore-data.sh <dossier> --production    -> REMPLACE les données actuelles par la sauvegarde
#
# Mode production : sauvegarde préalable de l'état actuel, arrêt du site pendant l'opération,
# restauration de public.quote_requests, cdv_ops, storage.buckets/objects et des fichiers.
# Toute demande reçue après la sauvegarde restaurée est perdue (elle reste dans la sauvegarde préalable).
set -euo pipefail
ROOT=/opt/carrosserie-cdv
dir=${1:?Usage : restore-data.sh <backups/data-...> [--production]}
dir=$(readlink -f "$dir")
for f in app.dump storage-meta.dump storage-files.tar.gz; do [ -s "$dir/$f" ] || { echo "Manquant : $dir/$f" >&2; exit 1; }; done
echo "Sauvegarde : $dir ($(cat "$dir/counts.txt" 2>/dev/null), $(grep git_sha "$dir/meta.txt" 2>/dev/null))"

if [ "${2:-}" != "--production" ]; then
  name=cdv-restore-check-$$
  trap 'docker rm -f "$name" >/dev/null 2>&1' EXIT
  docker run -d --name "$name" --network none -e POSTGRES_PASSWORD=check postgres:17-alpine >/dev/null
  for _ in $(seq 1 30); do docker exec "$name" pg_isready -U postgres >/dev/null 2>&1 && break; sleep 1; done
  sleep 2
  docker exec -i "$name" psql -U postgres -q -c "CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE ROLE supabase_admin; DROP SCHEMA public CASCADE;" >/dev/null
  docker exec -i "$name" pg_restore -U postgres -d postgres --no-owner --no-privileges < "$dir/app.dump"
  docker exec "$name" psql -U postgres -tA -c "select 'devis restaurables : ' || count(*) from public.quote_requests"
  echo "Fichiers dans l'archive : $(tar -tzf "$dir/storage-files.tar.gz" | grep -vc '/$')"
  echo "Vérification OK (rien n'a été modifié en production)."
  exit 0
fi

read -r -p "Remplacer les données de PRODUCTION par cette sauvegarde ? Tapez RESTAURER : " ans
[ "$ans" = RESTAURER ] || { echo "Annulé."; exit 1; }

cd "$ROOT"
echo "1/5 Sauvegarde de l'état actuel"; scripts/backup.sh
echo "2/5 Arrêt du site (les autres services restent actifs)"
# Quoi qu'il arrive (erreur comprise), le site est redémarré en sortie.
trap 'echo "Redémarrage du site"; docker compose up -d --no-deps web >/dev/null 2>&1 || true' EXIT
docker compose stop web
psqlc() { docker exec -i carrosserie-cdv-db psql -U supabase_admin -h localhost -d postgres -X -q -v ON_ERROR_STOP=1 "$@"; }
echo "3/5 Base (schéma garanti par apply.sh, puis données seules)"
"$ROOT/supabase-setup/apply.sh" >/dev/null 2>&1
# Une seule transaction : vidage + restauration, annulée entièrement en cas d'erreur
{
  echo "BEGIN;"
  echo "SET LOCAL storage.allow_delete_query = 'true';"  # restauration volontaire : les fichiers sont remplacés juste après
  echo "TRUNCATE public.quote_requests, cdv_ops.applied_migrations;"
  echo "DELETE FROM storage.objects WHERE bucket_id IN ('devis-photos','devis-videos');"
  echo "DELETE FROM storage.buckets WHERE id IN ('devis-photos','devis-videos');"
  docker exec -i carrosserie-cdv-db pg_restore --data-only -n public -n cdv_ops -f - < "$dir/app.dump"
  docker exec -i carrosserie-cdv-db pg_restore --data-only -f - < "$dir/storage-meta.dump"
  echo "COMMIT;"
} | psqlc
echo "4/5 Fichiers"
docker exec carrosserie-cdv-storage sh -c 'mkdir -p /var/lib/storage && find /var/lib/storage -mindepth 1 -delete'
docker exec -i carrosserie-cdv-storage tar -C /var/lib/storage -xzf - < "$dir/storage-files.tar.gz"
"$ROOT/supabase-setup/apply.sh" >/dev/null 2>&1   # droits, politiques et cache PostgREST
echo "5/5 Redémarrage du site"; docker compose up -d --no-deps web; trap - EXIT
sleep 20; scripts/healthcheck.sh --local
psqlc -tA -c "select 'devis en base : ' || count(*) from public.quote_requests"
