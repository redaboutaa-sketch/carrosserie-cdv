#!/usr/bin/env bash
# Applique à la base locale les nouvelles migrations Lovable (app/drizzle/migrations/*.sql)
# pas encore enregistrées dans cdv_ops.applied_migrations.
#
#   migrate.sh            -> liste puis applique les migrations sûres (sauvegarde préalable)
#   migrate.sh --dry-run  -> liste seulement
#
# Une migration contenant une opération destructrice (DROP, TRUNCATE, DELETE, RENAME,
# changement de type...) n'est JAMAIS appliquée automatiquement : arrêt avec code 2.
# Chaque migration est appliquée dans une transaction avec son enregistrement.
set -euo pipefail
ROOT=/opt/carrosserie-cdv
MIG="$ROOT/app/drizzle/migrations"
psqlc() { docker exec -i carrosserie-cdv-db psql -U supabase_admin -h localhost -d postgres -X -q -v ON_ERROR_STOP=1 "$@"; }

[ -d "$MIG" ] || { echo "Aucun dossier de migrations."; exit 0; }
applied=$(psqlc -tA -c "select name from cdv_ops.applied_migrations")
pending=()
for f in $(ls -1 "$MIG"/*.sql 2>/dev/null | sort); do
  n=$(basename "$f" .sql)
  grep -qxF "$n" <<<"$applied" || pending+=("$f")
done
[ ${#pending[@]} -eq 0 ] && { echo "Migrations : à jour."; exit 0; }

echo "Migrations en attente :"; for f in "${pending[@]}"; do echo "  - $(basename "$f")"; done
danger='\b(DROP|TRUNCATE|DELETE|RENAME|REVOKE)\b|ALTER[[:space:]]+COLUMN[^;]*TYPE|SET[[:space:]]+NOT[[:space:]]+NULL'
blocked=0
for f in "${pending[@]}"; do
  if grep -qiE "$danger" "$f"; then
    echo "BLOQUÉE (opération destructrice ou risquée) : $(basename "$f")"
    grep -niE "$danger" "$f" | sed 's/^/      /'
    blocked=1
  fi
done
[ "${1:-}" = "--dry-run" ] && exit 0
if [ $blocked -eq 1 ]; then
  echo "Aucune migration appliquée. Vérifier la compatibilité, sauvegarder, puis appliquer à la main." >&2
  exit 2
fi

"$ROOT/scripts/backup.sh"
for f in "${pending[@]}"; do
  n=$(basename "$f" .sql); sum=$(sha256sum "$f" | cut -d' ' -f1)
  { echo "BEGIN;"; cat "$f"; echo ";"; echo "INSERT INTO cdv_ops.applied_migrations(name, sha256) VALUES ('$n', '$sum');"; echo "COMMIT;"; } | psqlc
  echo "Appliquée : $n"
done
echo "NOTIFY pgrst, 'reload schema';" | psqlc
