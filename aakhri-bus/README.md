# आखिरी बस (Aakhri Bus)

A six-part Hindi supernatural horror series for vertical video, drawn in real time with three.js (WebGL 2).
1080×1920, 30 fps. Every frame depends only on its time, so a render always comes out the same.

## Run it

```
npm install
node tools/server.mjs                         # then open http://127.0.0.1:8080/?ep=preview
node tools/still.mjs preview 1080 stills 3 12 # single frames at 3 s and 12 s
```

Render a film (three workers need about 8 GB of memory; each can be stopped and restarted):

```
for k in 0 1 2; do node tools/render.mjs preview 1080 $k 3 & done; wait
python3 audio/mix.py preview                  # needs numpy, scipy, ffmpeg
ffmpeg -framerate 30 -i frames/preview/%05d.jpg -i out/preview.wav -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart out/preview.mp4
```

Tools that render need Node 22 with Playwright and its Chromium.

The character models (`assets/characters/*.glb`) are not in the repository yet, so a fresh clone cannot draw people until they are added or rebuilt with `tools/build_characters.py <MakeHuman data folder>`.

## Edit it

| What | Where |
| --- | --- |
| Shots: length, camera, focus, people, bus, lights, sound cues | `data/episodes/<episode>.json` |
| Looks: fog, moon, exposure, colour | `data/looks.json` |
| Subtitles | `data/subtitles/<episode>.json` |
| Dialogue timing, and the recordings it needs | `data/dialogue/<episode>.json` → `audio/voice/<id>.wav` |
| The cast: face, skin, hair, clothes | `tools/build_characters.py` |

All voices are AI voices made with ElevenLabs (`eleven_v4`). No person recorded these lines. `audio/voice_prep.py <folder of raw takes>` picks the takes, trims them and adds the room, then writes `audio/voice/<id>.wav`; `audio/mix.py` lists every recording that is missing and leaves silence in its place.

| Part | ElevenLabs voice |
| --- | --- |
| Narrator | Prakash – Cinematic Narrator |
| Nikhil | Krishan Arora |
| Conductor | ZADOK |
| Schoolboy | Mishi (a child-like voice) |
| Friend on the phone | Harsh |
| Dhaba owner | Swastik M |

## State

Built: bus stand, country road, the red bus inside and out, seven people (Nikhil, conductor, four passengers, the man with the sign), planted walking and boarding, lip movement timed to the dialogue, phone, sign, the stopped wristwatch, the ticket, lamp failure, fog, wet-ground reflections. Episodes: visual preview, episode 1 (`ep1`), episode 2 (`ep2`).

Not built yet: dhaba and its owner, abandoned stop, the entity, episodes 3–6. No voice recordings exist; episode 1 needs six (`data/dialogue/ep1.json`), episode 2 has no spoken lines.

Subtitles, dialogue and sound cues may name a `shot`; `at` then counts from the start of that shot, so changing a shot's length moves them with it.

## Sources

- Bodies, faces, hair and some clothes: MakeHuman data (CC0), shaped and re-rigged by `tools/build_characters.py`. Sari, shawl, backpack, hair strands and moustaches are made in this project.
- Surfaces: Poly Haven (CC0). Foliage photographs and leaks: ambientCG (CC0).
- Lettering: Tiro Devanagari Hindi (SIL Open Font Licence).
- Sound effects: generated with ElevenLabs. Drone, hum, riser, watch tick, lamp relay and footsteps are synthesised in `audio/mix.py`.
