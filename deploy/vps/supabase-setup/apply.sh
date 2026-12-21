#!/usr/bin/env bash
# Applique schema.sql sur la base Supabase LOCALE (conteneur carrosserie-cdv-db) et enregistre
# les migrations drizzle 0000-0004 comme appliquées (schema.sql les contient).
# Rejouable : aucune suppression, aucune réinitialisation.
set -euo pipefail
D=/opt/carrosserie-cdv/supabase-setup
APP=/opt/carrosserie-cdv/app
psqlc() { docker exec -i carrosserie-cdv-db psql -U supabase_admin -h localhost -d postgres -X -q -v ON_ERROR_STOP=1 "$@"; }

psqlc < "$D/schema.sql"

# Suivi des migrations (schéma non exposé par l'API REST)
psqlc <<'EOF'
CREATE SCHEMA IF NOT EXISTS cdv_ops;
REVOKE ALL ON SCHEMA cdv_ops FROM PUBLIC, anon, authenticated, service_role;
CREATE TABLE IF NOT EXISTS cdv_ops.applied_migrations (
  name text PRIMARY KEY,
  sha256 text NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now(),
  note text
);
EOF
for f in 0000_create_quote_requests 0001_add_quote_photos 0002_protect_quote_photos 0003_add_private_quote_videos 0004_add_quote_damage_description; do
  sum=$(sha256sum "$APP/drizzle/migrations/$f.sql" | cut -d' ' -f1)
  echo "INSERT INTO cdv_ops.applied_migrations(name, sha256, note) VALUES ('$f', '$sum', 'inclus dans schema.sql') ON CONFLICT (name) DO NOTHING;" | psqlc
done

docker exec -i carrosserie-cdv-db psql -U supabase_admin -h localhost -d postgres -X -tA <<'EOF'
select 'colonnes quote_requests : ' || count(*) from information_schema.columns where table_schema='public' and table_name='quote_requests';
select 'RLS activée : ' || relrowsecurity from pg_class where oid = 'public.quote_requests'::regclass;
select 'droits anon : ' || coalesce(string_agg(privilege_type, ','), 'aucun') from information_schema.role_table_grants where table_name='quote_requests' and grantee in ('anon','authenticated');
select 'bucket ' || id || ' public=' || public || ' limite=' || file_size_limit from storage.buckets order by id;
select 'politique : ' || policyname from pg_policies where schemaname='storage' and policyname like 'Keep quote%' order by 1;
select 'migrations enregistrées : ' || count(*) from cdv_ops.applied_migrations;
EOF
echo "NOTIFY pgrst, 'reload schema';" | psqlc
echo "Schéma appliqué (cache PostgREST rechargé)."
