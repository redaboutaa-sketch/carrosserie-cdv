#!/usr/bin/env bash
# Envoie un e-mail de test via Brevo avec la configuration de runtime.env.
# N'affiche jamais la clé. Usage : test-email.sh
set -euo pipefail
ENV=/opt/carrosserie-cdv/runtime.env
get() { grep -E "^$1=" "$ENV" | tail -1 | cut -d= -f2-; }
key=$(get BREVO_API_KEY); from=$(get DEVIS_EMAIL_FROM); to=$(get DEVIS_EMAIL_TO)
to=${to:-contact.carrosserie.cdv@gmail.com}
[ -n "$key" ] || { echo "BREVO_API_KEY vide dans runtime.env" >&2; exit 1; }
[ -n "$from" ] || { echo "DEVIS_EMAIL_FROM vide dans runtime.env" >&2; exit 1; }

body=$(jq -n --arg f "$from" --arg t "$to" '{sender:{email:$f,name:"Carrosserie de Vendeville"},to:[{email:$t}],subject:"Test – e-mails de devis carrosserie-cdv.fr",textContent:"E-mail de test envoyé depuis le serveur de production. Aucune action requise.",tags:["test"]}')
resp=$(curl -sS -m 20 -w '\n%{http_code}' -X POST https://api.brevo.com/v3/smtp/email \
  -H "api-key: $key" -H 'content-type: application/json' -H 'accept: application/json' -d "$body")
code=$(tail -1 <<<"$resp")
if [ "$code" = 201 ]; then echo "OK : accepté par Brevo (de $from vers $to)"; else echo "KO : HTTP $code — $(head -1 <<<"$resp")"; exit 1; fi
