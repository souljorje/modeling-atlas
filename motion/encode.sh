#!/usr/bin/env bash
set -euo pipefail
mkdir -p out
c++ -std=c++17 -O3 encode.cpp -o out/labgif
input=(-y -loglevel error -framerate 60 -i "$1/frame_%06d.png")
ffmpeg "${input[@]}" -vf 'fps=50,scale=800:420:flags=area,format=rgb24,extractplanes=r' -pix_fmt gray -f rawvideo - | out/labgif 0 >out/atlas.gif
ffmpeg "${input[@]}" -c:v libx264 -pix_fmt yuv420p -crf 26 -preset slower -threads 3 -movflags +faststart -x264-params 'keyint=300:scenecut=0:aq-mode=1:rc-lookahead=40' out/atlas.mp4
ffmpeg "${input[@]}" -c:v libx265 -pix_fmt yuv420p -crf 32 -tag:v hvc1 -movflags +faststart -x265-params 'pools=none:frame-threads=3:keyint=300:scenecut=0' out/atlas-hevc.mp4
