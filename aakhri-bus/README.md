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
| Young passenger | voice id `6k85T6JiRBMgBaD2eTKu` |
| Friend on the phone | Harsh |
| Dhaba owner | Swastik M |

## State

All six episodes are written, animated and mixed: `ep1` to `ep6`, plus `preview` and `faces` (the cast portraits used in the newspaper clipping). The finished videos are in `episodes/`.

Places: bus stand, country road, the red bus inside and out, the ruined Devgarh stop, the roadside dhaba with its stove and the old newspaper clipping. Cast: Nikhil, conductor, four passengers, the man with the sign, the dhaba owner.

Known limits:

- The voices are AI voices.
- Lips follow the loudness of each recording, not its exact sounds. In episode 1 they stop a little before three of the lines end.
- Episodes 1 and 2 were rendered at 1080×1920. Episodes 3 to 6 were rendered at 720×1280 and enlarged for the first delivery; render them at 1080 for full detail.
- There is no separate creature. The story is told through the passengers, the ticket and the clipping.

Subtitles, dialogue and sound cues may name a `shot`; `at` then counts from the start of that shot, so changing a shot's length moves them with it.

## Sources

- Bodies, faces, hair and some clothes: MakeHuman data (CC0), shaped and re-rigged by `tools/build_characters.py`. Sari, shawl, backpack, hair strands and moustaches are made in this project.
- Surfaces: Poly Haven (CC0). Foliage photographs and leaks: ambientCG (CC0).
- Lettering: Tiro Devanagari Hindi (SIL Open Font Licence).
- Sound effects: generated with ElevenLabs. Drone, hum, riser, watch tick, lamp relay and footsteps are synthesised in `audio/mix.py`.
