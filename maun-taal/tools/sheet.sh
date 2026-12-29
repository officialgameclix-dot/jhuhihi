#!/bin/bash
# contact sheet: tools/sheet.sh out.jpg a.jpg b.jpg ...
o=$1; shift; n=$#; i=(); for f in "$@"; do i+=(-i "$f"); done
ffmpeg -v error -y "${i[@]}" -filter_complex "$(for k in $(seq 0 $((n-1))); do printf '[%d:v]scale=400:-2[s%d];' $k $k; done)$(for k in $(seq 0 $((n-1))); do printf '[s%d]' $k; done)hstack=inputs=$n" -q:v 3 "$o"
