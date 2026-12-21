#!/usr/bin/env bash
# Vérifie l'état de Carrosserie CDV. Code retour 0 = tout est OK.
# Usage : healthcheck.sh [--local]   (--local : ne teste pas l'accès public)
set -uo pipefail

DOMAIN=carrosserie-cdv.fr
CONTAINER=carrosserie-cdv-web
LOCAL=http://127.0.0.1:18570
fail=0
ok()  { printf '  OK  %s\n' "$*"; }
ko()  { printf '  KO  %s\n' "$*"; fail=1; }

state=$(docker inspect -f '{{.State.Status}}/{{if .State.Health}}{{.State.Health.Status}}{{end}}' "$CONTAINER" 2>/dev/null || echo absent)
[ "$state" = "running/healthy" ] && ok "conteneur $CONTAINER ($state)" || ko "conteneur $CONTAINER ($state)"
for c in carrosserie-cdv-db carrosserie-cdv-rest carrosserie-cdv-storage carrosserie-cdv-supabase-gateway carrosserie-cdv-storage-public; do
  st=$(docker inspect -f '{{.State.Status}}/{{if .State.Health}}{{.State.Health.Status}}{{end}}' "$c" 2>/dev/null || echo absent)
  [ "$st" = "running/healthy" ] && ok "conteneur $c ($st)" || ko "conteneur $c ($st)"
done
c=$(docker exec carrosserie-cdv-web node -e 'fetch(process.env.SUPABASE_URL+"/rest/v1/quote_requests?select=id&limit=1",{headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:"Bearer "+process.env.SUPABASE_SERVICE_ROLE_KEY}}).then(r=>console.log(r.status)).catch(()=>console.log("erreur"))' 2>/dev/null || echo erreur)
[ "$c" = 200 ] && ok "application -> base Supabase locale ($c)" || ko "application -> base Supabase locale ($c)"
rev=$(docker inspect -f '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$CONTAINER" 2>/dev/null || true)
echo "  ..  commit déployé : ${rev:-inconnu}"

for p in / /prestations /contact /devis /favicon.png; do
  c=$(curl -s -o /dev/null -m 10 -w '%{http_code}' "$LOCAL$p")
  [ "$c" = 200 ] && ok "local $p -> $c" || ko "local $p -> $c"
done

if [ "${1:-}" != "--local" ]; then
  c=$(curl -s -o /dev/null -m 15 -w '%{http_code}' "https://$DOMAIN/")
  [ "$c" = 200 ] && ok "https://$DOMAIN/ -> $c" || ko "https://$DOMAIN/ -> $c"
  r=$(curl -s -o /dev/null -m 15 -w '%{http_code} %{redirect_url}' "https://www.$DOMAIN/")
  [ "$r" = "301 https://$DOMAIN/" ] && ok "www -> $r" || ko "www -> $r"
  c=$(curl -s -o /dev/null -m 15 -w '%{http_code}' "https://$DOMAIN/storage/v1/bucket")
  [ "$c" = 404 ] && ok "API de stockage non exposée ($c)" || ko "API de stockage exposée ? ($c)"
  r=$(curl -s -o /dev/null -m 15 -w '%{http_code} %{redirect_url}' "http://$DOMAIN/")
  [ "$r" = "301 https://$DOMAIN/" ] && ok "http -> $r" || ko "http -> $r"
  end=$(echo | openssl s_client -connect "$DOMAIN:443" -servername "$DOMAIN" 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)
  if [ -n "$end" ]; then
    days=$(( ($(date -d "$end" +%s) - $(date +%s)) / 86400 ))
    [ "$days" -ge 14 ] && ok "certificat valide encore $days jours" || ko "certificat expire dans $days jours"
  else
    ko "certificat illisible"
  fi
fi

[ $fail -eq 0 ] && echo "RESULTAT : OK" || echo "RESULTAT : KO"
exit $fail
