#!/usr/bin/env bash
# Test de bout en bout du Supabase local avec les clés de /opt/carrosserie-cdv/.env :
# insertion, envoi de photo, lien signé interne et public, refus d'accès anonyme, non-exposition.
set -euo pipefail
ROOT=/opt/carrosserie-cdv
D="$ROOT/supabase-setup"
get() { grep -E "^$1=" "$ROOT/.env" | tail -1 | cut -d= -f2-; }
mkdir -p "$D/.verify-deps"
if [ ! -d "$D/.verify-deps/@supabase/supabase-js" ]; then
  docker run --rm -v "$D/.verify-deps:/w/node_modules" -w /w node:22.23.3-bookworm-slim \
    npm install --silent --no-audit --no-fund --no-save @supabase/supabase-js@2.120.0 >/dev/null
fi
name=cdv-supabase-verify-$$
docker create --name "$name" --network carrosserie-cdv_internal \
  -e SUPABASE_URL=http://supabase-gateway:8000 \
  -e SUPABASE_PUBLIC_URL=https://carrosserie-cdv.fr \
  -e SUPABASE_SERVICE_ROLE_KEY="$(get SERVICE_ROLE_KEY)" \
  -e SUPABASE_ANON_KEY="$(get ANON_KEY)" \
  -v "$D/verify.mjs:/w/verify.mjs:ro" -v "$D/.verify-deps:/w/node_modules:ro" -w /w \
  node:22.23.3-bookworm-slim node verify.mjs >/dev/null
trap 'docker rm -f "$name" >/dev/null 2>&1' EXIT
docker network connect traefik-public "$name"   # accès sortant pour tester l'URL publique
docker start -a "$name"
