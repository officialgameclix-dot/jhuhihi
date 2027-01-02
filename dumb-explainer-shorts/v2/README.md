# Dumb Explainer Shorts v2: 3D clay style (15 Dec 2026)

Five vertical 1080×1920 Shorts, 29–34 s each, in the style of the reference Short: full-frame 3D clay-cartoon
scenes with googly-eyed characters, a yellow topic label at the top, and bold white captions that pop in word by
word with the spoken word in yellow. Everything is real 3D built in code (three.js), with no AI images.
The voiceover is AI (ElevenLabs "Liam").

| File | Upload title |
|---|---|
| `01-why-goosebumps.mp4` | Why Do You Get Goosebumps? (It's Leftover From Fur) |
| `02-why-you-cant-tickle-yourself.mp4` | Why You Can't Tickle Yourself (Your Brain Spoils It) |
| `03-what-if-the-moon-disappeared.mp4` | What If the Moon Disappeared Tonight? |
| `04-why-onions-make-you-cry.mp4` | Why Onions Make You Cry (It's Self Defense) |
| `05-why-fingers-get-wrinkly.mp4` | Why Your Fingers Get Wrinkly in Water (It's On Purpose) |

## Rebuild
- `shorts.json`: the scripts, one top label per beat.
- `python3 tts.py && python3 timeline.py`: voiceover plus word timings (sped up 1.12×).
- `scenes/<slug>.js`: one 3D scene per beat. `lib.js` holds the clay materials, googly eyes, blob character and planets.
- `npm i && node render.js <slug>`: renders the MP4. `node render.js <slug> stills 3 7.5` renders preview PNGs.
