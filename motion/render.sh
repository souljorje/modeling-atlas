#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
export HYPERFRAMES_NO_TELEMETRY=1
render() {
    npx --yes hyperframes@0.10.57 render "$@" --no-browser-gpu --workers 2
}
case "${1:-}" in
og)
    frames=$(mktemp -d "$PWD/out/frames.XXXXXX")
    trap 'rm -rf "$frames"' EXIT
    render og -o "$frames" --fps 60 --format png-sequence
    bash encode.sh "$frames"
    ;;
film)
    python3 create-film.py
    for v in ontology wide; do
        render "$v" -o "$PWD/out/$v-silent.mp4" --fps 30 --crf 16
        if [[ -f 282.mp3 ]]; then
            ffmpeg -loglevel error -y -i "out/$v-silent.mp4" -i 282.mp3 -map 0:v -map 1:a -c:v copy -af "atrim=start=31.556:duration=34.733333,asetpts=PTS-STARTPTS,volume=-2.3dB,afade=t=in:d=0.005,afade=t=out:st=33.78:d=0.95" -ar 48000 -c:a aac -b:a 256k -metadata comment="Music by Arulo, Sweet September (Mixkit)" -movflags +faststart "out/$v.mp4"
        else
            echo "Silent render only. Supply 282.mp3 to include music."
        fi
    done
    ;;
*) echo "Usage: bash render.sh og | bash render.sh film"; exit 1;;
esac
