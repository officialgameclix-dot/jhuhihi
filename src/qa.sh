#!/usr/bin/env bash
# QA a final reel: 1080x1920, 25fps, H.264 + AAC, < 60s, ~-14 LUFS.
# Usage: src/qa.sh /workspace/originals/<folder>/<slug>/final.mp4
set -uo pipefail
f="$1"; fail=0
v=$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate -of csv=p=0 "$f")
a=$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate -of csv=p=0 "$f")
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
lufs=$(ffmpeg -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 | awk '/Integrated loudness/{f=1} f&&/I:/{print $2; exit}')
tp=$(ffmpeg -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 | awk '/True peak/{f=1} f&&/Peak:/{print $2; exit}')
echo "file:     $f"
echo "video:    $v";  [[ "$v" == "h264,1080,1920,25/1" ]] || { echo "  FAIL video"; fail=1; }
echo "audio:    $a";  [[ "$a" == aac,* ]] || { echo "  FAIL audio"; fail=1; }
echo "duration: $d"; awk "BEGIN{exit !($d < 60)}" || { echo "  FAIL duration"; fail=1; }
echo "loudness: $lufs LUFS (true peak $tp dBTP)"
awk "BEGIN{exit !($lufs > -15.5 && $lufs < -12.5)}" || { echo "  FAIL loudness"; fail=1; }
ffmpeg -v error -i "$f" -f null - || { echo "  FAIL decode"; fail=1; }
[[ $fail == 0 ]] && echo "QA PASS" || echo "QA FAIL"
exit $fail
