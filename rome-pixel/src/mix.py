#!/usr/bin/env python3
"""Rome pixel doc: per-chapter score = orchestral pads/percussion (CC0 samples, core/audio/sampler) + synthesised chiptune
(pulse/triangle/noise), chapter stings, light foley, narration -> out/mix.wav. Rendered chapter by chapter to keep memory low."""
import json, os, sys
import numpy as np, soundfile as sf, soxr
LIB = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, lp, hp, noise, whoosh, thump, limit
from scipy.ndimage import uniform_filter1d
D = os.path.dirname(os.path.abspath(__file__)); F = json.load(open(f'{D}/page/film.json')); DUR = F['dur']; N = int(DUR * SR); SEQ = F['seq']
rng = np.random.default_rng(5); S.seed(5)
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
NM = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']; m2n = lambda m: f'{NM[m % 12]}{m // 12 - 1}'
# chapter moods: (bpm, progression [(root, quality)], style)
MOOD = {0: (90, [('D', 'm'), ('Bb', 'M'), ('F', 'M'), ('C', 'M')], 'epic'), 1: (84, [('A', 'm'), ('F', 'M'), ('G', 'M'), ('E', 'm')], 'myst'),
        2: (96, [('F', 'M'), ('C', 'M'), ('D', 'm'), ('Bb', 'M')], 'noble'), 3: (112, [('D', 'm'), ('C', 'M'), ('Bb', 'M'), ('A', 'M')], 'war'),
        4: (100, [('E', 'm'), ('C', 'M'), ('A', 'm'), ('B', 'M')], 'tense'), 5: (104, [('G', 'm'), ('Eb', 'M'), ('Bb', 'M'), ('D', 'M')], 'war'),
        6: (92, [('C', 'M'), ('A', 'm'), ('F', 'M'), ('G', 'M')], 'noble'), 7: (108, [('B', 'm'), ('G', 'M'), ('D', 'M'), ('F#', 'M')], 'pizz'),
        8: (96, [('D', 'M'), ('B', 'm'), ('G', 'M'), ('A', 'M')], 'bright'), 9: (100, [('G', 'M'), ('E', 'm'), ('C', 'M'), ('D', 'M')], 'bright'),
        10: (116, [('C', 'm'), ('Ab', 'M'), ('Bb', 'M'), ('G', 'M')], 'war'), 11: (88, [('Eb', 'M'), ('C', 'm'), ('Ab', 'M'), ('Bb', 'M')], 'noble'),
        12: (80, [('A', 'm'), ('F', 'M'), ('D', 'm'), ('E', 'M')], 'sad'), 13: (90, [('D', 'm'), ('Eb', 'M'), ('D', 'm'), ('C', 'M')], 'myst'),
        14: (92, [('C', 'M'), ('G', 'M'), ('A', 'm'), ('F', 'M')], 'bright')}
def pcs(r, q): b = NOTE[r]; return [b, b + (3 if q == 'm' else 4), b + 7]
# ---------- chip synth ----------
def pulse(f, d, duty=.25, vol=.2, att=.005, rel=.08):
    n = int(d * SR); t = np.arange(n) / SR; ph = (t * f) % 1; y = np.where(ph < duty, 1., -1.) * vol
    env = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel).clip(0); y *= env * np.exp(-t * 1.2); return lp(y, 6000).astype(np.float32)
def tri(f, d, vol=.25):
    n = int(d * SR); t = np.arange(n) / SR; ph = (t * f) % 1; y = (4 * np.abs(ph - .5) - 1) * vol; env = np.minimum(1, t / .005) * np.minimum(1, (d - t) / .05).clip(0); return (y * env).astype(np.float32)
def nz(d, vol=.12, hpf=4000): n = int(d * SR); y = hp(rng.standard_normal(n), hpf) * np.exp(-np.arange(n) / SR * 40) * vol; return y.astype(np.float32)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# ---------- chapter spans ----------
chap_t = [(0, 0.0)] + [(s['ch'], s['t0']) for s in SEQ if s['kind'] == 'chap']
spans = [(c, t0, chap_t[i + 1][1] if i + 1 < len(chap_t) else DUR) for i, (c, t0) in enumerate(chap_t)]
mus = np.zeros((N, 2), np.float32); chip = np.zeros((N, 2), np.float32)
for c, a, b in spans:
    bpm, prog, style = MOOD[c]; B = 60 / bpm; BAR = 4 * B; ev = []; E = lambda *x: ev.append(x); L = b - a + 4
    nb = int((b - a) / BAR) + 1
    for k in range(nb):
        t = k * BAR; r, q = prog[k % len(prog)]; pc = pcs(r, q); root = pc[0]
        bass = 36 + root if root < 5 else 24 + root
        E(t, 'contrabass', m2n(bass), BAR + .3, .24, 0, .22); E(t, 'cellos', m2n(bass + 12 + 7), BAR + .3, .16, -.3, .14); E(t, 'violas', m2n(52 + pc[1] % 12 + (12 if pc[1] % 12 < 4 else 0)), BAR + .3, .12, .3, .1)
        if style in ('epic', 'war'):
            for i in range(8): E(t + i * B / 2, 'cellos_spic', m2n(bass + 12 + (12 if i % 4 == 3 else 0)), .25, .22 + .06 * (i % 4 == 0), -.1, .16)
            E(t, 'timpani', m2n(36 + root + (12 if root < 2 else 0)), 1.6, .32, 0, .24); E(t + 2 * B, 'toms', 'low', .3, .2, .1, .14)
            if k % 2 == 0: E(t, 'horn', m2n(53 + pc[0] % 12), BAR * 1.9, .18, -.2, .14)
        if style == 'noble':
            if k % 2 == 0: E(t, 'horn', m2n(53 + pc[2] % 12), BAR * 1.9, .16, -.2, .13)
            for i, j in enumerate([0, 1, 2, 1, 0, 2]): E(t + i * B * 2 / 3, 'harp', m2n(60 + pc[j] % 12 + (12 if i > 2 else 0)), 1.2, .2, .25, .14)
        if style == 'myst':
            E(t, 'vibraphone_bowed', m2n(64 + pc[1] % 12), BAR, .16, .3, .12)
            for i in range(4): E(t + i * B, 'harp', m2n(57 + pc[i % 3] % 12), 1.5, .18, -.25, .13)
        if style == 'pizz':
            for i in range(8): E(t + i * B / 2, 'violins_pizz' if i % 2 else 'cellos_pizz', m2n((60 if i % 2 else 48) + pc[i % 3] % 12), .3, .26, .2 * (1 if i % 2 else -1), .18)
        if style == 'bright':
            for i in range(8): E(t + i * B / 2, 'marimba', m2n(60 + [pc[0], pc[1], pc[2], pc[1] + 12][i % 4] % 24), .4, .22, .25, .15)
            E(t, 'flute', m2n(72 + pc[1] % 12), BAR * .9, .1, .3, .08)
        if style == 'sad': E(t, 'piano', m2n(60 + pc[1] % 12), 2.5, .2, .2, .16); E(t + 2 * B, 'piano', m2n(60 + pc[2] % 12), 2.5, .16, .2, .13)
        if style == 'tense': E(t, 'violins_trem', m2n(64 + pc[2] % 12), BAR, .12, .3, .09); [E(t + i * B, 'cellos_spic', m2n(bass + 12), .25, .25, 0, .16) for i in range(4)]
        # chip layer: soft arps (pulse 12.5%) + triangle bass on beats + noise hats
        for i in range(8):
            m = 72 + [pc[0], pc[1], pc[2], pc[1]][i % 4] % 12 + (12 if (k % 2 and i >= 4) else 0)
            add(chip, pulse(hz(m), B / 2 * .9, duty=.125, vol=.06), a + t + i * B / 2, 1.0, .25 * (1 if i % 2 else -1))
        for i in range(4): add(chip, tri(hz(bass + 12), B * .8, .14), a + t + i * B, 1.0, 0)
        if style in ('war', 'epic', 'bright', 'pizz'):
            for i in range(8): add(chip, nz(.06, .05 + .03 * (i % 2 == 0)), a + t + i * B / 2, 1.0, .1)
    seg = S.render(ev, dur=L, master=False); seg = S.room(seg, size=.55, mix=.22)
    i0 = int(a * SR); n = min(len(seg), N - i0); mus[i0:i0 + n] += seg[:n]
    print('chapter', c, round(a, 1), '->', round(b, 1), style, flush=True)
# chapter card stings + chip fanfare (melody only where nobody speaks)
st = []
for s in SEQ:
    if s['kind'] != 'chap': continue
    a = s['t0']; bpm, prog, style = MOOD[s['ch']]; pc = pcs(*prog[0])
    st += [(a, 'timpani', m2n(38 + pc[0] % 12), 2.0, .5, 0, .42), (a, 'crash', None, 2.0, .3, .2, .22), (a + .05, 'tubular_bells', m2n(62 + pc[0] % 12), 3.0, .2, .2, .14)]
    for i, m in enumerate([pc[0], pc[1], pc[2], pc[0] + 12, pc[2], pc[0] + 12 + 7]):
        add(chip, pulse(hz(72 + m % 12 + (12 if i >= 3 else 0)), .28 if i < 5 else 1.2, duty=.25, vol=.11, rel=.2), a + .3 + i * .22, 1.0, 0)
st += [(0.4, 'timpani', 'D2', 3, .6, 0, .5), (0.4, 'sus_cymbal', 'roll', 3, .25, .2, .2), (0.4, 'horn', 'D3', 5, .3, -.2, .26), (0.42, 'horn', 'A3', 5, .26, .2, .22)]
END = SEQ[-1]['t0'] + SEQ[-1]['dur']; st += [(END + .3, 'timpani', 'C2', 3, .5, 0, .4), (END + .3, 'horn', 'C3', 5, .3, 0, .26), (END + .32, 'horn', 'G3', 5, .26, .2, .22)]
sting = S.render(st, dur=DUR, master=False)[:N]; mus += S.room(sting, size=.6, mix=.25)
for i, m in enumerate([74, 77, 81, 86, 84, 81, 77, 81]): add(chip, pulse(hz(m), .3 if i < 7 else 1.4, duty=.25, vol=.1, rel=.2), 1.0 + i * .28, 1.0, 0)
# foley: soft whoosh into each shot, ambiences for key shots
fx = np.zeros((N, 2), np.float32)
for s in SEQ[1:]:
    if s['kind'] == 'line': add(fx, whoosh(.35, .7), s['t0'] - .45, .1, rng.uniform(-.3, .3))
def amb(a, b, kind, v):
    i0, i1 = int(a * SR), min(N, int(b * SR)); n = i1 - i0
    if n <= 0: return
    if kind == 'fire': y = lp(rng.standard_normal(n), 900) * .6 + hp(rng.standard_normal(n), 2000) * (rng.random(n) > .998) * 3
    elif kind == 'sea': y = lp(rng.standard_normal(n), 500) * (.5 + .5 * np.sin(2 * np.pi * .1 * np.arange(n) / SR) ** 2)
    elif kind == 'rain': y = hp(rng.standard_normal(n), 1500) * .5
    elif kind == 'crowd': y = lp(hp(rng.standard_normal(n), 300), 1800) * (.7 + .3 * np.sin(2 * np.pi * .3 * np.arange(n) / SR))
    elif kind == 'wind': y = lp(rng.standard_normal(n), 400) * (.6 + .4 * np.sin(2 * np.pi * .07 * np.arange(n) / SR))
    else: return
    y = y / (np.abs(y).max() + 1e-9) * v; ramp = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (.8 * SR)); y *= ramp
    fx[i0:i1] += np.stack([y, np.roll(y, 211)], 1).astype(np.float32)
AMB = {'aeneas': 'fire', 'gauls': 'fire', 'carthageburn': 'fire', 'nero': 'fire', 'alaric': 'fire', 'theodora': 'fire', 'crusade': 'fire', 'carthage': 'sea', 'corvus': 'sea', 'actium': 'sea',
       'pirates': 'sea', 'claudius': 'sea', 'concrete': 'sea', 'chain': 'sea', 'teutoburg': 'rain', 'games': 'crowd', 'colosseum': 'crowd', 'city': 'crowd', 'commodus': 'crowd', 'senate': 'crowd',
       'hannibal': 'wind', 'marcus': 'wind', 'hadrian': 'wind', 'pyrrhus': 'crowd', 'cannae': 'crowd', 'battles': 'wind', 'adrianople': 'crowd', 'siege': 'crowd'}
for s in SEQ:
    if s['kind'] == 'line' and s['shot'] in AMB: amb(s['t0'] - .3, s['t1'], AMB[s['shot']], .05)
# narration
voc = np.zeros((N, 2), np.float32); g = np.ones(N)
for s in SEQ:
    if s['kind'] != 'line': continue
    x, sr = sf.read(f"{D}/voice/{s['id']}.wav"); x = x if x.ndim == 1 else x.mean(1); x = soxr.resample(x, sr, SR)
    x = x / (np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)) + 1e-9) * .12; add(voc, x.astype(np.float32), s['t0'], 1.0, 0)
    g[int(s['t0'] * SR):int((s['t0'] + len(x) / SR) * SR)] = .5
g = uniform_filter1d(g, int(.35 * SR)).astype(np.float32)
MG, CG = 3.2, .9
music = mus * MG + chip * CG
out = music * g[:, None] + fx + voc
vm = g < .99; sl = slice(None, None, 7)
print('levels dB: music-under-voice', round(10 * np.log10(np.mean((music[vm] * g[vm, None])[sl] ** 2) + 1e-12), 1), 'voice', round(10 * np.log10(np.mean(voc[vm][sl] ** 2) + 1e-12), 1),
      'music-gaps', round(10 * np.log10(np.mean(music[~vm][sl] ** 2) + 1e-12), 1))
tail = int(3 * SR); out[-tail:] *= np.linspace(1, 0, tail)[:, None]
out = np.stack([limit(out[:, c], .6) for c in range(2)], 1)
os.makedirs(f'{D}/out', exist_ok=True); sf.write(f'{D}/out/mix.wav', out.astype(np.float32), SR); print('mix', out.shape, 'peak', float(np.abs(out).max()))
