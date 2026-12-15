# Dumb Explainer Shorts: 5 videos (15 Dec 2026)

Vertical 1080×1920 Shorts, 39–46 s each. AI voiceover (ElevenLabs "Liam"), word-synced kinetic captions, emoji props.

| # | File | Upload title |
|---|------|--------------|
| 1 | `01-jet-engine-speed-limit.mp4` | Why Jet Engines Have a Speed Limit (dumb version) ✈️ |
| 2 | `02-coyote-paradox.mp4` | Killing Coyotes Makes MORE Coyotes?! 🐺 |
| 3 | `03-sharpest-thing-in-the-world.mp4` | The Sharpest Thing in the World Is ONE Atom 🤏 |
| 4 | `04-why-geothermal-isnt-everywhere.mp4` | Why Isn't Every House Powered by Earth's Heat? 🌋 |
| 5 | `05-why-elephant-toothpaste-explodes.mp4` | Elephant Toothpaste Explained Like You're 5 🐘 |

## How the topics were picked
I collected 504 recent Shorts from 11 explainer channels (Mark Rober, Zack D. Films, Veritasium, Real Engineering,
MinuteEarth, Infographics Show, AsapSCIENCE, Kurzgesagt, TED-Ed, Mrwhosetheboss, Science with Sam), taken from public
Shorts pages (`research-shorts-data.json`). I ranked each Short by its views divided by its own channel's median, so
channel size doesn't skew the ranking. Topics came from the biggest outliers:

| Outlier | Multiple | Became |
|---|---|---|
| Real Engineering: "Why Jet Engines have a Speed Limit" | 11.7× | Short 1 |
| MinuteEarth: "The Coyote Paradox" | 12.1× | Short 2 |
| Mark Rober: "Sharpest Thing In The World!" | 13.2× | Short 3 |
| Real Engineering: "The Problem with Geothermal Energy" | 9.7× | Short 4 |
| Mark Rober: "3 Levels of Elephant Toothpaste" | 27.5× | Short 5 |

The shared pattern: titles phrased as a **question** ("Why…", "What happens…") were the most common format among the
outliers (42 of 107). That's a guess based on the titles alone, not proof of why the videos did well.
The scripts are original. Only the topics came from this research.

## Rebuild
`build/`: `shorts.json` (scripts) → `tts.py` (voiceover + timestamps) → `timeline.py` (1.12× speed-up, word timings)
→ `node render.js <slug>` (Playwright frames + ffmpeg).
