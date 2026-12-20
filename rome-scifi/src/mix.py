#!/usr/bin/env python3
"""Rome sci-fi sitcom: funk score (CC0 samples via core/audio/sampler) + synth theremin theme + foley + 3-voice dialogue -> out/mix.wav"""
import json, os, sys
import numpy as np, soundfile as sf, soxr
LIB = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, hp, lp, noise, env_exp, t_, whoosh, thump, limit
from scipy.ndimage import uniform_filter1d
D = os.path.dirname(os.path.abspath(__file__)); F = json.load(open(f'{D}/page/film.json')); DUR = F['dur']; N = int(DUR * SR)
LN = {l['id']: l for l in F['lines']}; SCN = F['scenes']; S.seed(21); rng = np.random.default_rng(21)
BPM = 104; B = 60 / BPM; BAR = 4 * B
NOTE = {'C': 0, 'C#': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
NM = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
m2n = lambda m: f'{NM[m % 12]}{m // 12 - 1}'
STYLE = dict(lab='funk', title='epic', founding='funk', kings='funk', punic='holo', alps='tense', rubicon='funk', ides='tense', augustus='funk', empire='funk',
             map117='holo', emperors='funk', crisis='tense', constantine='funk', split='holo', sack='tense', fall='funk', byzantium='epic', tag='funk')
PROG = {'funk': [('E', 'm'), ('A', '7')], 'holo': [('C', 'M'), ('B', 'm'), ('A', 'm'), ('B', 'm')], 'tense': [('E', 'm'), ('F', 'M')], 'epic': [('E', 'm'), ('C', 'M'), ('D', 'M'), ('B', 'm')]}
ev = []; E = lambda *a: ev.append(a)
def chord_pcs(r, q):
    root = NOTE[r]; return [root, root + (3 if q in 'm' else 4), root + 7, root + (10 if q in ('m', '7') else 11)]
def section(t0, t1, style):
    nb = int((t1 - t0) / BAR) + 1; prog = PROG[style]
    for k in range(nb):
        a = t0 + k * BAR
        if a > t1 - .3: break
        r, q = prog[k % len(prog)]; pc = chord_pcs(r, q); bass = 28 + pc[0] if pc[0] < 8 else 16 + pc[0]   # E1..
        if style == 'funk':
            for st, off, d, v in [(0, 0, .3, .5), (1.5, 0, .2, .38), (2, 12, .15, .3), (2.75, 7, .15, .34), (3.5, 10, .18, .36)]:
                E(a + st * B, 'electric_bass', m2n(bass + 12 + off), d, v, 0, .42)
            for st in (1, 3):   # guitar chops on 2 and 4
                for j, p in enumerate(pc[1:]): E(a + st * B + .01 * j, 'electric_guitar', m2n(60 + p % 12), .12, .28, .25, .16)
            for i in range(8): E(a + i * B / 2, 'hihat', 'closed', .1, .22 + .1 * (i % 2 == 0), .3, .2)
            E(a, 'bass_drum', None, .4, .5, 0, .34); E(a + 2.5 * B, 'bass_drum', None, .4, .4, 0, .28)
            E(a + B, 'snare2', 'on', .3, .3, 0, .2); E(a + 3 * B, 'snare2', 'on', .3, .32, 0, .22)
        elif style == 'holo':
            for i in range(8): E(a + i * B / 2, 'vibraphone_hard', m2n(64 + [pc[0], pc[1], pc[2], pc[1]][i % 4] % 12 + (12 if i >= 4 else 0)), .6, .3, .25 * np.sin(i), .2)
            E(a, 'electric_bass', m2n(bass + 12), BAR * .9, .4, 0, .36); E(a, 'vibraphone_bowed', m2n(52 + pc[2] % 12), BAR, .2, -.3, .14)
            for i in range(4): E(a + i * B, 'hihat', 'closed', .1, .18, .3, .14)
        elif style == 'tense':
            for i in range(8): E(a + i * B / 2, 'cellos_spic', m2n(40 + pc[0] + (12 if i % 4 == 3 else 0)), .25, .3 + .08 * (i % 4 == 0), -.15, .24)
            E(a, 'timpani', m2n(40 + pc[0]), 1.5, .4, 0, .3); E(a, 'violins_trem', m2n(64 + pc[1] % 12), BAR, .14, .3, .1)
            for i in range(4): E(a + i * B, 'toms', 'low', .3, .2, 0, .14)
        elif style == 'epic':
            E(a, 'horn', m2n(52 + pc[0] % 12), BAR * .95, .3, -.2, .22); E(a, 'horn', m2n(52 + pc[2] % 12), BAR * .95, .26, .2, .2)
            E(a, 'contrabass', m2n(bass), BAR, .3, 0, .28); E(a, 'timpani', m2n(40 + pc[0]), 1.5, .5, 0, .34)
            for i in range(8): E(a + i * B / 2, 'violins_spic', m2n(64 + pc[i % 3] % 12), .2, .26, .25, .18)
            E(a, 'bass_drum', None, .4, .5, 0, .3); E(a + 2 * B, 'snare2', 'on', .3, .35, 0, .22)
# sections per scene (start a beat after each transition)
for k, s in enumerate(SCN):
    section(s['t0'] + .35, s['t1'] - .25, STYLE[s['sc']])
    if k: E(s['t0'] - .05, 'crash', None, 1.5, .32, .2, .2); E(s['t0'] - .05, 'bass_drum', None, .5, .6, 0, .4)
    if k: [E(s['t0'] - .6 + i * .1, 'snare2', 'on', .2, .2 + .06 * i, 0, .18) for i in range(5)]
# sitcom stings after punchlines: slap-bass lick + rimshot-ish snare + hat
LICK = [0, 3, 5, 7, 10, 12]
for l in F['lines']:
    if not l['punch']: continue
    a = l['t0'] + l['dur'] + .05
    for i, off in enumerate(LICK): E(a + i * .075, 'electric_bass', m2n(40 + off), .12, .55, 0, .5)
    E(a + .48, 'snare2', 'stick', .3, .5, 0, .4); E(a + .48, 'hihat', 'open', .4, .4, .3, .3)
mus = S.render(ev, dur=DUR, master=False)[:N]; mus = S.room(mus, size=.45, mix=.18)
# synth theremin theme (title + end card): sine with vibrato + glide
def theremin(notes, step):
    tt = []; f = []
    for i, n in enumerate(notes): f += [440 * 2 ** ((n - 69) / 12)] * int(step * SR)
    f = uniform_filter1d(np.array(f, float), int(.06 * SR)); tt = np.arange(len(f)) / SR
    f = f * (1 + .012 * np.sin(2 * np.pi * 6 * tt)); ph = np.cumsum(2 * np.pi * f / SR)
    y = np.sin(ph) + .15 * np.sin(2 * ph); env = np.minimum(1, np.minimum(tt / .2, (tt[-1] - tt) / .4)); return (y * env * .18).astype(np.float32)
THEME = [76, 79, 83, 81, 79, 76, 74, 76, 71, 76, 79, 78, 76]
syn = np.zeros((N, 2), np.float32)
tsc = next(s for s in SCN if s['sc'] == 'title'); add(syn, theremin(THEME, .34), tsc['t0'] + .2, 1.0, 0)
add(syn, theremin(THEME[:6] + [83, 88], .4), LN['L67']['t0'] + 1.4, 1.0, 0)
add(syn, theremin([64, 67, 71, 76, 74, 71], .22), 0.1, .8, 0)
# foley
fx = np.zeros((N, 2), np.float32)
def zap(d=.7, f0=1800, f1=200):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d); y = np.sin(np.cumsum(2 * np.pi * f / SR)) * np.exp(-tt / (d * .5)); return y.astype(np.float32)
for k, s in enumerate(SCN[1:], 1):
    add(fx, whoosh(.9, 1), s['t0'] - .7, .5, 0); add(fx, zap(), s['t0'] - .15, .22, 0)
def t_of(i, frac): return LN[i]['t0'] + LN[i]['dur'] * frac
for when, snd, v in [(t_of('L10', .62), 'pop', .5), (t_of('L24', .62), 'fight', .5), (t_of('L08', .45), 'bonk', .55), (LN['L13']['t0'] + 2.2, 'thud', .5)]:
    if snd == 'pop': add(fx, zap(.4, 400, 1600), when, v, .2)
    if snd == 'bonk': add(fx, thump(.25, 180), when, v, 0)
    if snd == 'thud': add(fx, thump(.6, 70), when, v, 0)
    if snd == 'fight':
        for i in range(18): add(fx, thump(.12, rng.uniform(90, 220)), when + i * .11, .3, rng.uniform(-.5, .5))
for i in range(12): add(fx, thump(.35, 60), LN['L53']['t0'] + .6 + (np.pi / 2 + 2 * np.pi * i) / 4, .35, .3)   # battering ram (matches page: sin(T*4) peaks)
for i in range(40): add(fx, thump(.25, 48), LN['L16']['t0'] + i * .55, .12, 0)   # elephant steps
# dialogue: per-speaker level, light pan, CHRONA robotic sheen
PAN = {'GLORB': .15, 'DEX': -.15, 'CHRONA': 0}; voc = np.zeros((N, 2), np.float32); spans = []
for l in F['lines']:
    x, sr = sf.read(f"{D}/voice_k/{l['id']}.wav"); x = x if x.ndim == 1 else x.mean(1); x = soxr.resample(x, sr, SR)
    x = x / (np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)) + 1e-9) * .12
    if l['who'] == 'CHRONA':
        d = int(.011 * SR); y = x.copy(); y[d:] += .45 * x[:-d]; y = y + .25 * hp(y, 2500); x = y / (np.sqrt(np.mean(y[np.abs(y) > .01] ** 2)) + 1e-9) * .12
    add(voc, x.astype(np.float32), l['t0'], 1.0, PAN[l['who']]); spans.append((l['t0'], l['t0'] + len(x) / SR))
g = np.ones(N)
for a, b in spans: g[int(a * SR):int(b * SR)] = .55
g = uniform_filter1d(g, int(.25 * SR))
MG = 5.0
out = (mus * MG + syn) * g[:, None] + fx * (.6 + .4 * g)[:, None] + voc
vm = g < .99
print('levels dB: music-under-voice', round(20 * np.log10(np.sqrt(np.mean(((mus * MG + syn) * g[:, None])[vm] ** 2)) + 1e-9), 1), 'voice', round(20 * np.log10(np.sqrt(np.mean(voc[vm] ** 2)) + 1e-9), 1),
      'music-gaps', round(20 * np.log10(np.sqrt(np.mean((mus * MG + syn)[~vm] ** 2)) + 1e-9), 1))
tail = int(2 * SR); out[-tail:] *= np.linspace(1, 0, tail)[:, None]
out = np.stack([limit(out[:, c], .6) for c in range(2)], 1)
os.makedirs(f'{D}/out', exist_ok=True); sf.write(f'{D}/out/mix.wav', out.astype(np.float32), SR); print('mix', out.shape, 'peak', float(np.abs(out).max()))
