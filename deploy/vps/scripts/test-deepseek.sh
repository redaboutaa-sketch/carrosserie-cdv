#!/usr/bin/env bash
# Vérifie la clé DeepSeek de runtime.env avec une image (le logo du site).
# N'affiche jamais la clé. Usage : test-deepseek.sh
set -euo pipefail
ENV=/opt/carrosserie-cdv/runtime.env
IMG=/opt/carrosserie-cdv/app/public/favicon.png
get() { grep -E "^$1=" "$ENV" | tail -1 | cut -d= -f2-; }
key=$(get DEEPSEEK_API_KEY); model=$(get DEEPSEEK_MODEL); model=${model:-deepseek-flash}
[ -n "$key" ] || { echo "DEEPSEEK_API_KEY vide dans runtime.env" >&2; exit 1; }
body=$(jq -n --arg m "$model" --arg u "data:image/png;base64,$(base64 -w0 "$IMG")" \
  '{model:$m,thinking:{type:"disabled"},max_tokens:80,messages:[{role:"user",content:[{type:"text",text:"Décris cette image en une phrase, en français."},{type:"image_url",image_url:{url:$u}}]}]}')
resp=$(curl -sS -m 60 -w '\n%{http_code}' https://api.deepseek.com/chat/completions \
  -H "authorization: Bearer $key" -H 'content-type: application/json' --data-binary @- <<<"$body")
code=$(tail -1 <<<"$resp")
if [ "$code" = 200 ]; then
  echo "OK : $model accepte les images — réponse : $(head -n -1 <<<"$resp" | jq -r '.choices[0].message.content' | head -c 300)"
else
  echo "KO : HTTP $code — $(head -n -1 <<<"$resp" | jq -c '.error // .' | head -c 300)"; exit 1
fi
