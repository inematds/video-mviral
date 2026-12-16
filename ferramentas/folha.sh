#!/usr/bin/env bash
# Folha de prova com os quadros soltos, em ordem. Uso: folha.sh <pasta com quadros/> <prefixo>
set -euo pipefail
D=$(mktemp -d); i=0
for f in $(ls "$1"/quadros/*.png | sort -V); do ln -s "$(realpath "$f")" "$D/$(printf %03d $i).png"; i=$((i+1)); done
ffmpeg -v error -y -i "$D/%03d.png" -vf "scale=330:-1,tile=8x3" "$1/$2%d.png"; ls "$1"/"$2"*.png
