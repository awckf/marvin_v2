#!/usr/bin/env bash
# Active un mode « fête » sur le site (bandeau + décoration des packs).
#   .scripts/fete.sh <theme> [AAAA-MM-JJ]
#   theme : aucun | noel | black-friday | fete-des-meres | fete-des-peres | saint-valentin
#   date  : dernier jour d'affichage (inclus), facultatif ; après, le mode s'éteint seul.
# Puis déployer comme d'habitude pour que ce soit en ligne.
set -euo pipefail
cd "$(dirname "$0")/.."
THEMES="aucun noel black-friday fete-des-meres fete-des-peres saint-valentin"
theme="${1:-}"; fin="${2:-}"
if [[ -z "$theme" || " $THEMES " != *" $theme "* ]]; then
  echo "Usage : $0 <theme> [AAAA-MM-JJ]"; echo "Thèmes : $THEMES"; exit 1
fi
if [[ -n "$fin" ]]; then
  [[ "$fin" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || { echo "Date attendue : AAAA-MM-JJ"; exit 1; }
  jusquau="'$fin'"
else
  jusquau="null"
fi
sed -i -E "s|^var FETE = \{.*\};|var FETE = { theme: '$theme', jusquau: $jusquau };|" js/fetes.js
# nouveau numéro de version pour que les navigateurs rechargent le script
v=$(grep -oE 'js/fetes\.js\?v=[0-9]+' index.html | grep -oE '[0-9]+$')
sed -i -E "s|js/fetes\.js\?v=[0-9]+|js/fetes.js?v=$((v+1))|" index.html
if [[ -n "$fin" ]]; then echo "Mode fête : $theme (jusqu'au $fin inclus)"; else echo "Mode fête : $theme"; fi
grep -E '^var FETE' js/fetes.js
