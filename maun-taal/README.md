# मौनताल (Mauntaal)
A three-part Indian horror Shorts series, rendered with Three.js. Final videos are in `out/`:

- `ep1.mp4`, `ep2.mp4`, `ep3.mp4` — 1080×1920, 24 fps, Hindi captions burned in
- `*_clean.mp4` — the same without captions; `*.srt` — separate captions

Story, storyboard, technique map and sound plan: [docs/PRODUCTION.md](docs/PRODUCTION.md)

## Rebuild
```
npm install
npm run preview            # live version in a browser (a real GPU is recommended)
npm run still -- 540 0:36  # one still: width, episode(0-2):seconds
python3 audio/mix.py       # needs numpy, scipy, ffmpeg
npm run render             # every frame, resumable
python3 tools/finish.py    # mux and burn captions
```
`src/shots.js` holds all shots; `timeline.json` holds all narration, SFX and silence timings.
Rendering scripts expect Playwright at `/opt/node22/lib/node_modules`; change that path elsewhere.
