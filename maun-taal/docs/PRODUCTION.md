# मौनताल — Production bible

Three connected 9:16 Shorts. Original story; the village, the lake and every character are fictional.

## 1. Story
Mauntaal is a Kumaon village that emptied in one night in 1980. Its one rule is painted on every door: **साँझ के बाद, चुप** — after dusk, silence. Sound recordist **Dev Negi** comes looking for the place where his grandfather was last seen, and breaks the rule.

| Ep | Title | What the viewer learns | Last image / cliffhanger |
|---|---|---|---|
| 1 | चुप्पी (57.0 s) | The bells are gagged. The echo comes back with an extra word: *नीचे* | A dead village whose **reflection** has every lamp lit |
| 2 | सरुली (59.5 s) | In a drought the village gave the lake a woman, chosen because she could not scream. Since then the lake keeps the voice — and shadow — of whoever speaks after dusk | Dev looks into the water. She is standing behind him, only there |
| 3 | आवाज़ (59.8 s) | The villagers never left; they are below. Dev is taken | The narrator is **Saruli**. She has been telling the story in Dev's stolen voice — and now asks *you* to speak |

**The twist is planted.** Dev's one line in Ep 1 is spoken by the narrator's voice. The last lines switch to feminine grammar (*सकती थी / सकती हूँ*) with a woman's whisper under the male voice.

**Rules of the world** — cold light is the living world, warm light in water is the dead; the entity is seen only in or through water until the end; sound drops out before each reveal; the camera shakes only when Dev loses control.

## 2. Character references
- **Dev Negi** — wool shawl with pale bands, maroon knit cap, muffler over the mouth, recorder bag on the left hip, hurricane lantern in the right hand. Seen from behind or reflected.
- **Saruli** — wet off-white sari with a red border, long black hair, red bangles, closed eyes, **no mouth**. Ep 2 mural: eyes, brows, nose, no mouth. Ep 2 water: hair over the face. Ep 3: face revealed.
- **The village below** — four body types, instanced. Backs to the lens, no visible faces.
- **Recorder** — cassette labelled *मौनताल — १९८०*. Its VU needle is driven by the actual audio.

## 3. Environment
One continuous world, same coordinates in every shot: lake at y = 0, terraced stone village on the north bank, temple to the north-east, Dev's shore to the south, deodar forest, snow peaks beyond. The mural chamber is a separate set.
Palette: wet slate, deodar green-black, geru red, tarnished brass. One warm lantern against a cold moon.

## 4. The ten techniques, and the story job each one does
| # | Heading | Technique | Where it matters |
|---|---|---|---|
| 1 | Ancient Cursed Landscapes | GPU-displaced, droplet-eroded height maps | Ep1 0:00, 0:05 |
| 2 | Surface of the Unknown | Procedural rock / moss / soil / snow blended by slope, height and wetness | Ep1 0:18, Ep3 0:38 |
| 3 | Forests of Forgotten Souls | Alpha-cut deodar and fern foliage with wind and light transmission | Ep1 0:11, Ep3 0:07 |
| 4 | An Army of Shadows | InstancedMesh for grass, trees, rocks and villagers; per-lens culling | Ep1 0:11, Ep2 0:00, Ep3 0:19 |
| 5 | Shadows of the Abandoned | Soft moon + lantern shadows; shadow-only casters | **Ep2 0:35** — shadows with no bodies |
| 6 | The Bloom of the Cursed | Translucent (wrap/back-scatter) petals | Ep3 0:27, 0:31 |
| 7 | Reflections of the Dead | Planar reflection of a *different world state* | **Ep1 0:46, Ep2 0:51, Ep3 0:03** |
| 8 | The Entity Beneath | Animated multi-scale normals, Fresnel, ring waves | Ep1 0:37, Ep3 0:16, 0:34 |
| 9 | The Fog of the Forgotten | Ray-marched volumetric fog, shadowed by the moon, lit by the lantern | Ep1 0:11, Ep3 0:07 |
| 10 | The Haunting Light | HDR emissive, multi-scale bloom, halation | Ep1 0:51, Ep2 0:00, Ep3 0:19 |

## 5. Storyboard — camera, light, sound
### Ep 1 · चुप्पी
| Time | Shot | Camera / light | Sound |
|---|---|---|---|
| 0:00 | Village doubled in the lake under a snow peak | 50° slow rise; dusk afterglow | One bell, wind, first line at 0.35 s |
| 0:05 | Over the slate roofs to the lake | High drift; moon from the left | Drone |
| 0:11 | Dev walks into fog | Tracking behind, light handheld | Footsteps in time with the walk |
| 0:18 | Temple | Low, wide; lantern pool | Footsteps stop |
| 0:21 | Bells, tongues tied in red | 36° macro, shallow focus | A smothered bell |
| 0:24 | *साँझ के बाद, चुप* | Push in as the lantern arrives | Near-quiet |
| 0:30 | Recorder starts | Close-up; red LED | Tape clicks on |
| 0:34 | "कोई है?" — tilt to the water as the echo returns | Over the shoulder, focus pull | **Silence** → echo → *नीचे* |
| 0:40 | VU needle moves by itself | Extreme close-up | Near-silence |
| 0:45 | Dark village → tilt → lit reflection | One slow 5 s tilt | Drone, 0.8 s silence, low hit at 0:51 |

### Ep 2 · सरुली
| Time | Shot | Camera / light | Sound |
|---|---|---|---|
| 0:00 | People walking in the reflected village | Camera rolled so the reflection is upright | Underwater bed |
| 0:05 | The real lane, empty | Static drift; moon only | Wind, unexplained footsteps |
| 0:08 | Mural: drought, villagers | Lateral track by lantern light | Drone |
| 0:16 | Mural: the woman in the lake | Slow push | |
| 0:23 | Her face — no mouth | Extreme close-up | Muffled bell |
| 0:28 | Rain; then lamps light in the water | Low over the lake | Rain → ring waves |
| 0:35 | Shadows rise on the wall, no one casting them | Wide, slow push | A scream, very far away |
| 0:43 | Recorder plays by itself: grandfather's voice | Push to the LED | Tape-filtered voice |
| 0:51 | Dev's reflection — with her beside him | Rolled mirror shot, 36°→23° push | Two silences, low hit |

### Ep 3 · आवाज़
| Time | Shot | Camera / light | Sound |
|---|---|---|---|
| 0:00 | Dev whips round: nobody | Shake begins | Wind |
| 0:04 | His reflection is gone; the lantern still hangs there | Same framing as Ep 2's last shot | Drop-out |
| 0:07 | He runs | Handheld, motion blur | Running, then nothing |
| 0:13 | Empty shore; the scream comes from the lake | Wide; ring waves, lamps flare | Silence → scream |
| 0:19 | Below: the silent village | Sinking, underwater wobble | Underwater bed |
| 0:27 | Brahma Kamal, one for each voice | Low macro | Bell |
| 0:31 | One more opens | Extreme close-up | |
| 0:34 | She rises | Straight down through the surface | No narration; rising tone |
| 0:38 | Dawn; only the recorder | Slow push | Lake, tape hiss |
| 0:45 | "Who has been telling you this?" | Push into the VU meter as it moves with the voice | |
| 0:51 | Saruli lifts her mouthless face | 30° portrait push | Two voices as one |
| 0:56 | Black | — | Two lines, then total silence |

## 6. Sound
ElevenLabs voices: narrator and Dev share **Bhairav**; grandfather **Danish K**; Saruli's whisper **Anjula**. All ambience and effects were generated with ElevenLabs. `audio/mix.py` handles room/lake reverb, tape wow, ducking, the planned silences and loudness (−14 LUFS target). There is no music track — by choice, drones and silence carry it.

## 7. Technical
Three.js r188, WebGL2, `MeshStandardMaterial` PBR with custom shader patches. HDR 4×MSAA → SSAO → volumetrics → depth of field → motion blur → bloom → AgX grade, grain, vignette. No imported models or photos: all geometry and textures are procedural.
Each shot is a pure function of time (`film.seek(episode, seconds)`), so any frame can be re-rendered alone.
