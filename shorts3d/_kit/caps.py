#!/usr/bin/env python3
"""caps.py <short_dir>: word-highlight captions (ASS, 1080x1920) + subtitles_en.srt from page/film.json + script.json"""
import json, os, re, sys

D = sys.argv[1]
F = json.load(open(os.path.join(D, 'page/film.json')))
S = json.load(open(os.path.join(D, 'script.json')))
os.makedirs(os.path.join(D, 'out'), exist_ok=True)


def ts(t, srt=False):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}" if srt else f"{h}:{m:02d}:{s:05.2f}"


HEAD = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Montserrat Black,108,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,0,0,0,0,100,100,1,0,1,7,4,5,70,70,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
YEL = r'{\c&H00E5FF&}'  # BGR: bright yellow
ev = []
caps = F['caps']
for ci, c in enumerate(caps):
    ws = c['words']; end = caps[ci + 1]['t0'] if ci + 1 < len(caps) and caps[ci + 1]['t0'] - c['t1'] < .35 else c['t1'] + .15
    words = [w[0].upper() for w in ws]
    for wi, w in enumerate(ws):
        a = c['t0'] if wi == 0 else w[1]
        b = ws[wi + 1][1] if wi + 1 < len(ws) else end
        if b <= a: continue
        parts = []
        for k, ww in enumerate(words):
            parts.append(YEL + ww + r'{\c&HFFFFFF&}' if k == wi else ww)
        pop = r'{\fscx82\fscy82\t(0,90,\fscx100\fscy100)}' if wi == 0 else ''
        ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\pos(540,1180)}}{pop}{' '.join(parts)}")
open(os.path.join(D, 'out/caps.ass'), 'w').write(HEAD + '\n'.join(ev) + '\n')

# SRT: one or two entries per script line, timed from word timings
srt = []; n = 1
for L in S['lines']:
    i = L['id']; W = F['words'][i]; txt = L['say']
    chunks = [txt]
    if len(txt) > 70:
        cut = [m.end() for m in re.finditer(r'[,.!?:] ', txt) if 25 <= m.end() <= len(txt) - 20]
        if cut:
            k = min(cut, key=lambda p: abs(p - len(txt) / 2)); chunks = [txt[:k].strip(), txt[k:].strip()]
    nw = [len(ch.split()) for ch in chunks]; pos = 0
    for ch, cnt in zip(chunks, nw):
        a = W[min(pos, len(W) - 1)][1]; b = W[min(pos + cnt, len(W)) - 1][2]; pos += cnt
        srt.append([a, b + .25, ch]); n += 1
for k in range(len(srt) - 1): srt[k][1] = min(srt[k][1], srt[k + 1][0] - .02)
open(os.path.join(D, 'out/subtitles_en.srt'), 'w').write('\n'.join(f"{k + 1}\n{ts(a, 1)} --> {ts(b, 1)}\n{t}\n" for k, (a, b, t) in enumerate(srt)))
print(D, len(ev), 'cap events', n - 1, 'srt')
