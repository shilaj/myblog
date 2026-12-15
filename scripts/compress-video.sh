#!/usr/bin/env bash
# Shrinks a video for the web (H.264 MP4, max 1600 px wide, 30 fps, no sound) into public/media/.
# Usage:  npm run video -- path/to/clip.mov [output-name.mp4]
# Needs ffmpeg (Ubuntu: sudo apt install ffmpeg · conda: conda install -c conda-forge ffmpeg).
# Typical result: 5-10x smaller. Keep each file under 25 MB; longer videos belong on YouTube.
set -euo pipefail
in="${1:?give the video file to compress}"
name="${2:-$(basename "${in%.*}").mp4}"
mkdir -p public/media
ffmpeg -y -v error -i "$in" -vf "scale='min(1600,iw)':-2,fps=30" -c:v libx264 -crf 27 -preset slow \
  -pix_fmt yuv420p -movflags +faststart -an "public/media/$name"
echo "Saved public/media/$name ($(du -h "public/media/$name" | cut -f1)). Use it as:  video: /media/$name"
