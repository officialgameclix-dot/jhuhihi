#!/bin/bash
# renders every frame of all episodes with 4 workers; safe to re-run, finished frames are skipped
cd "$(dirname "$0")/.."; for e in 1 2 3; do for a in $(seq 0 180 1439); do echo "$e 1080 $a $((a+180))"; done; done | xargs -P4 -L1 node tools/render.mjs
