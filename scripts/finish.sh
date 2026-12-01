#!/usr/bin/env bash
# Old-cartoon finish pass from samples/STYLE.md, done in ffmpeg so every frame gets
# exactly the same treatment. Works on a video or a still image. Free, runs locally.
#
#   npm run finish -- media/clip.mp4               writes media/clip.finished.mp4
#   npm run finish -- in.png out.png
#
# Blends touch brightness only, so the pass never shifts hue (an earlier version
# blended the colour planes too and tinted everything magenta).
#
# Steps, in STYLE.md order: soften about 1 px, unsharp (radius 5, 60 percent) for a
# faint pale rim on strokes, slow mottling on fills, colour channels blurred more
# than brightness and shifted 2 px off-register, gentle bloom, warm tone, blacks
# lifted to deep brown, light vignette, fine grain in brightness only.
set -euo pipefail

in="${1:?usage: finish.sh <input> [output]}"
ext="${in##*.}"
out="${2:-${in%.*}.finished.$ext}"

# Probe size so the mottle layer matches the input.
read -r w h < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$in" | tr x ' ')

graph="
[0:v]format=yuv444p,
  gblur=sigma=0.6,
  unsharp=lx=11:ly=11:la=0.6:cx=3:cy=3:ca=0,
  gblur=sigma=1.6:planes=6,
  chromashift=cbh=2:crh=-2,
  split[base][glow];
[glow]gblur=sigma=14,format=yuv444p[glowb];
[base][glowb]blend=c0_mode=screen:c0_opacity=0.12:c1_mode=normal:c1_opacity=1:c2_mode=normal:c2_opacity=1[bloomed];
[1:v]format=gray,noise=alls=100:allf=u,gblur=sigma=24,eq=contrast=3,format=yuv444p[mottle];
[bloomed][mottle]blend=c0_mode=softlight:c0_opacity=0.10:c1_mode=normal:c1_opacity=1:c2_mode=normal:c2_opacity=1:shortest=1,
  curves=r='0/0.07 1/1':g='0/0.05 1/1':b='0/0.035 1/1',
  vignette=angle=PI/6,
  noise=c0s=5:c0f=t,
  format=yuv420p[out]
"

if [[ "$ext" =~ ^(png|jpe?g|webp)$ ]]; then
  ffmpeg -loglevel error -y -i "$in" -f lavfi -i "color=gray:s=${w}x${h}:d=1" \
    -filter_complex "$graph" -map "[out]" -frames:v 1 "$out"
else
  ffmpeg -loglevel error -y -i "$in" -f lavfi -i "color=gray:s=${w}x${h}" \
    -filter_complex "$graph" -map "[out]" -map 0:a? -shortest \
    -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p "$out"
fi
echo "$out"
