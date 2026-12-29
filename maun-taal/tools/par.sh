#!/bin/bash
# tools/par.sh out.jpg ep:t ep:t ...  — two browsers in parallel, then a contact sheet
o=$1; shift; J=("$@"); n=${#J[@]}; h=$(((n+1)/2)); W=${W:-540}
timeout 100 node tools/still.mjs $W "${J[@]:0:h}" > /tmp/p1.log 2>&1 & timeout 100 node tools/still.mjs $W "${J[@]:h}" > /tmp/p2.log 2>&1 & wait
grep -hv "^textures\|^terrain\|^forest\|^ground\|^village\|^people\|^ready\|^init" /tmp/p1.log /tmp/p2.log
F=(); for j in "${J[@]}"; do F+=("stills/$((${j%%:*}+1))_$(printf %05.2f ${j##*:}).jpg"); done; tools/sheet.sh $o "${F[@]}"
