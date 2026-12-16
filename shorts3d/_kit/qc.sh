# qc.sh <short> t1 t2 ...  → still sheet at shorts3d/<short>/qc/sheet.jpg
S=$1; shift; D=/home/user/lemomo-ai/lemo-opuscar/films/shorts3d/$S; rm -rf $D/qc; B=/tmp/claude-0/s/116584757517/scratchpad/bvenv/bin/python
$B /home/user/lemomo-ai/lemo-opuscar/films/shorts3d/_kit/run.py -- $S still "$@" 2>&1 | grep -iE "error|Traceback|WT miss|line [0-9]" | head -20
ls $D/qc/*.png >/dev/null 2>&1 && ffmpeg -v error -y -pattern_type glob -i "$D/qc/q_*.png" -vf "scale=270:480,tile=6x2:padding=4" -frames:v 1 $D/qc/sheet.jpg && echo sheet ok
