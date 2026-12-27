#!/usr/bin/env bash
# Rebuild lightweight looping animated WebP fallbacks from public/video/*.mp4.
# Used only when SceneStage cannot actually play the MP4 (autoplay blocked,
# Low Power Mode, load error). Requires ffmpeg with libwebp_anim.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/public/scenes/anim"
mkdir -p "$OUT"

encode() {
  local id="$1" fps="$2" dur="$3" quality="$4"
  local fade=0.4
  local start=0.25
  local end
  end="$(python3 -c "print(${start} + ${dur} + ${fade})")"
  ffmpeg -y -hide_banner -loglevel error -i "$ROOT/public/video/${id}.mp4" -filter_complex "
    [0:v]trim=start=${start}:end=${end},setpts=PTS-STARTPTS,fps=${fps},scale=720:-2:flags=lanczos,format=yuv420p,split[base][headsrc];
    [headsrc]trim=start=0:end=${fade},setpts=PTS-STARTPTS[head];
    [base][head]xfade=transition=fade:duration=${fade}:offset=${dur},format=yuv420p
  " -loop 0 -an -c:v libwebp_anim -quality "$quality" -compression_level 6 -preset photo "$OUT/${id}.webp"
  printf '%-20s %s\n' "$id" "$(du -h "$OUT/${id}.webp" | cut -f1)"
}

encode hero-sky 12 5.0 55
encode celestial-sunset 12 5.0 55
encode city-sunset 12 5.0 55
encode railway-dusk 10 4.5 42
encode school-sakura 10 4.5 45
encode cosmos-night 10 4.0 32
encode twilight-peaks 12 5.0 55
