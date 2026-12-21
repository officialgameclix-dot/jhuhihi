#!/usr/bin/env python3
"""page/film.json -> out/subtitles_en.srt (sentence-grouped cues, max ~2x42 chars, no cue under 1 s)"""
import json, re
F = json.load(open('page/film.json'))
def ts(t): ms = int(round(t * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
cues = []
for l in [s for s in F['seq'] if s['kind'] == 'line']:
    sent = re.split(r'(?<=[.!?])\s+', l['say']); parts = []; cur = ''
    for x in sent:
        if cur and len(cur) + len(x) > 80: parts.append(cur); cur = x
        else: cur = (cur + ' ' + x).strip()
    parts.append(cur)
    while len(parts) > 1 and min(len(p) for p in parts) < 22:   # merge tiny pieces into a neighbour
        i = min(range(len(parts)), key=lambda k: len(parts[k])); j = i - 1 if i else 1
        a, b = sorted((i, j)); parts[a:b + 1] = [parts[a] + ' ' + parts[b]]
    tot = sum(len(p) for p in parts); t = l['t0']
    for p in parts: d = l['dur'] * len(p) / tot; cues.append([t, t + d, p]); t += d
for i in range(len(cues)):
    nxt = cues[i + 1][0] if i + 1 < len(cues) else cues[i][1] + 2
    cues[i][1] = min(max(cues[i][1], cues[i][0] + 1.0), nxt - .05)
out = []
for i, (a, b, s) in enumerate(cues, 1):
    if len(s) > 42:
        w = s.split(); k = min(range(1, len(w)), key=lambda k: abs(len(' '.join(w[:k])) - len(s) / 2)); s = ' '.join(w[:k]) + '\n' + ' '.join(w[k:])
    out.append(f"{i}\n{ts(a)} --> {ts(b)}\n{s}\n")
open('out/subtitles_en.srt', 'w').write('\n'.join(out)); print(len(cues), 'cues')
