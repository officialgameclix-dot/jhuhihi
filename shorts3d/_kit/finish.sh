#!/bin/sh
# finish.sh <short>: frames -> 1080x1920 captioned video -> mux with mix (-14 LUFS)
set -e
cd "$(dirname "$0")/.."; S=$1; R=/home/user/lemomo-ai/lemo-opuscar
FD=$PWD/_kit/fonts
python3 _kit/caps.py $S
ffmpeg -y -loglevel error -framerate 24 -i $S/frames/f_%04d.png -vf "scale=1080:1920:flags=lanczos,ass=$S/out/caps.ass:fontsdir=$FD" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p $S/out/video.mp4
sh $R/core/render/mux.sh $S/out/video.mp4 $S/out/mix.wav $S/out/final.mp4 24 0 > $S/out/mux.log 2>&1
echo "$S finished: $(ffprobe -v error -show_entries format=duration -of csv=p=0 $S/out/final.mp4)s"
