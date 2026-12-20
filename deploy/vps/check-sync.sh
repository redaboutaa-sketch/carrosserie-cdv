#!/usr/bin/env bash
# Compare la copie versionnée (deploy/vps) avec les fichiers réellement utilisés sur le VPS.
# Usage (depuis la racine du dépôt) : deploy/vps/check-sync.sh [/opt/carrosserie-cdv]
# Code 0 : identiques ; 1 : différences (affichées). Ne modifie rien.
set -uo pipefail
LIVE=${1:-/opt/carrosserie-cdv}
HERE=$(cd "$(dirname "$0")" && pwd)
rc=0
while IFS= read -r f; do
  rel=${f#"$HERE"/}
  case "$rel" in check-sync.sh|README.md) continue ;; esac
  if ! diff -q "$f" "$LIVE/$rel" >/dev/null 2>&1; then
    echo "DIFFÉRENT : $rel"; diff -u "$LIVE/$rel" "$f" | head -40; rc=1
  fi
done < <(find "$HERE" -type f | sort)
[ $rc -eq 0 ] && echo "OK : deploy/vps identique à $LIVE"
exit $rc
