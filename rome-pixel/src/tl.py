#!/usr/bin/env python3
"""Timeline: script.json + voice/dur.json -> page/film.json. Chapter cards 4.5 s (ch 0 is the title line itself)."""
import json
S = json.load(open('script.json'))['items']; D = json.load(open('voice/dur.json'))
t = 1.5; seq = []; GAP = .75; CARD = 4.5
for it in S:
    if it['kind'] == 'chap':
        if it['ch'] == 0: continue
        t += .3; seq.append(dict(kind='chap', ch=it['ch'], title=it['title'], years=it['years'], t0=round(t, 3), dur=CARD)); t += CARD + .4; continue
    seq.append(dict(kind='line', id=it['id'], ch=it['ch'], shot=it['shot'], say=it['say'], t0=round(t, 3), dur=D[it['id']])); t += D[it['id']] + GAP
dur = round(t + 3, 3)
for i, s in enumerate(seq): s['t1'] = seq[i + 1]['t0'] if i + 1 < len(seq) else dur   # shot visible until next item
seq[0]['t0v'] = 0
json.dump(dict(fps=24, dur=dur, seq=seq), open('page/film.json', 'w'))
print('dur', dur, round(dur / 60, 2), 'min,', len(seq), 'items')
