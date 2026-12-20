#!/usr/bin/env bash
# Télécharge les images référencées par src/assets/*.asset.json (hébergées par Lovable
# sous /__l5e/assets-v1/...) dans /opt/carrosserie-cdv/assets/, à servir localement.
# Idempotent : un fichier déjà présent avec la bonne taille n'est pas retéléchargé.
set -euo pipefail

ROOT=/opt/carrosserie-cdv
SRC="$ROOT/app/src/assets"
DEST="$ROOT/assets"

shopt -s nullglob
files=("$SRC"/*.asset.json)
[ ${#files[@]} -eq 0 ] && { echo "Aucun asset Lovable référencé."; exit 0; }

for f in "${files[@]}"; do
  url=$(jq -r '.url' "$f")
  project=$(jq -r '.project_id' "$f")
  size=$(jq -r '.size' "$f")
  case "$url" in /__l5e/assets-v1/*/*) ;; *) echo "URL inattendue dans $f : $url" >&2; exit 1 ;; esac
  case "$url" in *..*) echo "Chemin refusé : $url" >&2; exit 1 ;; esac
  out="$DEST$url"
  if [ -f "$out" ] && [ "$(stat -c %s "$out")" = "$size" ]; then
    echo "OK (cache) $url"; continue
  fi
  mkdir -p "$(dirname "$out")"
  tmp=$(mktemp "$out.XXXX")
  curl -fsS --max-time 60 -o "$tmp" "https://${project}.lovableproject.com${url}"
  got=$(stat -c %s "$tmp")
  if [ "$got" != "$size" ]; then rm -f "$tmp"; echo "Taille incorrecte pour $url ($got != $size)" >&2; exit 1; fi
  chmod 644 "$tmp"; mv "$tmp" "$out"
  echo "Téléchargé $url ($got octets)"
done
