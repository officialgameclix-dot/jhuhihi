#!/usr/bin/env python3
"""Timeline: script.json + voice_k/*.wav -> page/film.json (line times, scenes, per-frame mouth levels)."""
import json, numpy as np, soundfile as sf
S = json.load(open('script.json'))['lines']; D = json.load(open('voice_k/dur.json')); FPS = 24
PUNCH = {'L03', 'L09', 'L19', 'L22', 'L26', 'L29', 'L35', 'L40', 'L46', 'L50', 'L52', 'L55', 'L58', 'L66'}
t = 1.0; lines = []; scenes = []; prev = None
for i, l in enumerate(S):
    if l['sc'] != prev:
        if prev is not None: t += 1.25           # transition
        if l['sc'] == 'title': t += 0.6
        scenes.append(dict(sc=l['sc'], t0=round(t - (0.0 if prev is None else 0.55), 3))); prev = l['sc']
    a, sr = sf.read(f"voice_k/{l['id']}.wav"); a = a if a.ndim == 1 else a.mean(1)
    hop = sr // FPS; n = len(a) // hop + 1
    rms = np.array([np.sqrt(np.mean(a[k * hop:(k + 1) * hop] ** 2)) if k * hop < len(a) else 0 for k in range(n)])
    rms = rms / (np.percentile(rms, 95) + 1e-9); m = np.clip(rms, 0, 1) ** .7
    m = ''.join(str(int(round(v * 9))) for v in m)
    lines.append(dict(id=l['id'], who=l['who'], sc=l['sc'], t0=round(t, 3), dur=D[l['id']], say=l['say'], m=m, punch=l['id'] in PUNCH))
    t += D[l['id']] + (0.55 if l['id'] in PUNCH else 0.3)
    if l['sc'] == 'title': t += 2.0
for k, s in enumerate(scenes): s['t1'] = scenes[k + 1]['t0'] if k + 1 < len(scenes) else round(t + 4.5, 3)
dur = round(t + 4.5, 3)
json.dump(dict(fps=FPS, dur=dur, lines=lines, scenes=scenes), open('page/film.json', 'w'))
print('dur', dur, 'scenes', len(scenes)); [print(s['sc'], s['t0'], round(s['t1'] - s['t0'], 1)) for s in scenes]
