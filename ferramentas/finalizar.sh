#!/usr/bin/env bash
# Uso: bash ferramentas/finalizar.sh motor voz/nome/narracao.wav nome [historia-nome.json]
set -euo pipefail
cd "$(dirname "$0")/.."
if (( $# < 3 || $# > 4 )); then
  echo 'Uso: finalizar.sh <motor> <narracao.wav> <nome> [historia.json]' >&2
  exit 2
fi
MOTOR=${1%/} VOZ=$2 NOME=$3 HIST=${4:-historia.json}
[[ -f $VOZ ]] || { echo "Narração ausente: $VOZ" >&2; exit 2; }
[[ $NOME =~ ^[[:alnum:]][[:alnum:]_.-]*$ ]] || { echo 'Use um nome sem espaços ou barras.' >&2; exit 2; }
S=saida/$NOME
prefixo=()
if [[ ${INEMA_FILA:-0} == 1 ]]; then
  fila=${FILA_VAGA:-fila-vaga}
  if command -v "$fila" >/dev/null; then
    prefixo+=("$fila" render "video-mviral-$NOME" --)
  fi
  if command -v systemd-run >/dev/null; then
    prefixo+=(systemd-run --user --scope -q -p "MemoryMax=${INEMA_MEMORIA:-24G}")
  fi
fi

"${prefixo[@]}" node ferramentas/render.mjs "$MOTOR" --historia "$HIST" --saida "$S" \
  --trabalhadores "${TRABALHADORES:-2}" --largura "${LARGURA:-1080}" --altura "${ALTURA:-1920}" \
  --fps "${FPS:-30}" --apagar-quadros
# Mesmo nome que render.mjs, sem selecionar outro MP4 de uma execução anterior.
base=${MOTOR##*/}
arq=${HIST##*/}
if [[ $HIST != historia.json ]]; then base+="-${arq%.json}"; fi
BRUTO="$S/$base.mp4"
if [[ $BRUTO == "$S/$NOME.mp4" ]]; then
  mv "$BRUTO" "$S/bruto-$NOME.mp4"
  BRUTO="$S/bruto-$NOME.mp4"
fi
# A trilha abaixa quando há fala. O áudio do render define a duração da mistura.
ffmpeg -nostdin -v error -y -i "$BRUTO" -i "$VOZ" -filter_complex \
 "[1:a]aformat=channel_layouts=stereo,apad,asplit[v][k];[0:a]volume=0.5[m];[m][k]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=260[b];[v][b]amix=inputs=2:normalize=0:duration=shortest,loudnorm=I=-14:TP=-1.5:LRA=7[a]" \
 -map 0:v -map "[a]" -c:v libx264 -crf 19 -preset medium -maxrate 5M -bufsize 10M -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$S/$NOME.mp4"
ffmpeg -nostdin -hide_banner -i "$S/$NOME.mp4" -vn -af ebur128=framelog=verbose -f null - 2>&1 |
  while IFS= read -r linha; do
    if [[ $linha =~ ^[[:space:]]+(I|LRA): ]]; then echo "$linha"; fi
  done
ffmpeg -nostdin -v error -y -i "$S/$NOME.mp4" -vf "fps=1:round=up,scale=200:-1,tile=11x6" -frames:v 1 "$S/folha.png"
echo "Filme com narração em $S/$NOME.mp4"
