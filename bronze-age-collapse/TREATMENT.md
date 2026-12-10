# Treatment: The Bronze Age Collapse: Why Did an Entire World Fall Apart?

Style: **Visual Investigation** (`styles/visual-investigation/STYLE.md`). Length ≈ 5:00 (the user's request; the attached brief's 7–8 min plan is compressed proportionally). 1920×1080, **24 fps** (the user's spec; the style's default is 30). English voice and burned-in English subtitles, plus an `.srt`.

## Decisions that differ from the brief, and why

| Brief | Film | Why |
|---|---|---|
| 7–8 min, 950–1,050 words | ≈ 5 min, ≈ 690 words | The user asked for a 5-minute film; same seven chapters, each shortened |
| Remotion project | The library's own Canvas-2D engine (`render(t)` page + `core/render/video.mjs`) | The repo's toolkit is the existing production workflow; no Remotion is installed, and the brief says reuse existing tools |
| Cinematic AI reconstructions | **None in the film** | The style forbids generated images standing in for historical ones, and the brief forbids passing AI off as archival. Prompts are delivered in `AI_PROMPTS.md` for optional, labelled use |
| Colour reconstructions, cinematic score | Greyscale evidence, one red accent; restrained low-string score | Style invariants |

## Three candidate structures

1. **Strict clock, 1350 → 1150 BCE.** A date readout runs through the film; findings drop in at their dates. Clear, but turns the film into a chronology and hides the "why".
2. **Cold open on the claim, then test it.** Open on the Medinet Habu boast "No land could stand before their arms", treat it as the suspect's confession, then check it source by source until it falls apart. Strong hook, but over-weights the Sea Peoples.
3. **One question, seven exhibits (chosen).** Open on three ruins and one question; each chapter opens an evidence file (a site, a text, a data series) and ends on one finding. The date readout changes scale with the story: centuries (the connected world) → decades (the destructions) → years (the 1198–1196 drought) → centuries again (what survived). The Medinet Habu claim becomes a *then vs. record* moment inside chapter 4, not the whole film.

**Why 3:** it follows the brief's chapter plan, gives every hypothesis equal treatment, and lets the ending be the honest "case still open" board instead of a verdict.

## Logline and arc

Three thousand two hundred years ago, palaces burned across the eastern Mediterranean; we open the files one at a time, and find not one culprit but a network that failed.

- **Setup:** three ruins, one question; the connected world that fell.
- **Turn:** the prime suspect (the Sea Peoples) does not explain the pattern; drought, earthquakes, war and unrest each leave evidence, none explains everything; the links between them may be the answer.
- **Ending:** what survived (Egypt, Assyria, Phoenician cities, the alphabet); the board left open: KNOWN / UNRESOLVED.

## Benchmark

- **Learn from:** forensic-reconstruction video essays (one finding per layout, sources side by side, uncertainty drawn); broadcast verification units (source tags, circles on evidence, hard cuts); museum catalogue photography (objects on neutral ground, scale given).
- **Don't take:** any outlet's branding, title cards, music or specific shots.

## Shot list and beat sheet

See `STORYBOARD.md`: every scene with narration, visual subject, treatment, camera move, on-screen text, evidence/source and material type.

## Cue map (score)

- Tempo 72 BPM (bar = 3.33 s); cuts land on the half-second grid.
- **Ch1 Mystery:** low D pedal (contrabass/cello), a deep thump on the title.
- **Ch2 Connected:** pizzicato ostinato Dm–B♭–Gm–A in eighths, light; paper and shutter foley.
- **Ch3 Collapse:** ostinato drops out; tremolo minor-second cluster; one thump per destruction pin.
- **Ch4 Sea Peoples:** clockwork tick (0.5 s); near-silence before the Medinet Habu quote (silence 1); paper and typewriter for the Ugarit letter.
- **Ch5 Crises:** data-chart section: the tick returns as a "year" pulse on the drought chart; cluster swells under the four hypotheses.
- **Ch6 System:** network failure: each broken link a low pluck; second near-silence before "they can multiply" (silence 2).
- **Ch7 Survived:** sustained chords; resolving D minor add9 with a vibraphone-like bell on the evidence map; fade.

## Sound design table

| Section | Ambience | Foley | Music |
|---|---|---|---|
| 1 Mystery | filtered room tone | shutter per photo, thump on title | D pedal |
| 2 Connected | room tone | paper (tablets), metal clink (ingot), pencil (routes) | pizzicato ostinato |
| 3 Collapse | room tone, low wind | thump per destruction pin, shutter | tremolo cluster |
| 4 Sea Peoples | room tone | typewriter (letter), marker squeak (circles), tick | tick + silence, then low chords |
| 5 Crises | room tone | tick per year on the chart, chalk-like scratch on columns | cluster swells |
| 6 System | room tone | pluck per broken link | sparse, then silence |
| 7 Survived | room tone | shutter, paper | sustained chords → add9 resolve |

## Subtitle and title design

English-only film: subtitles take the upper (Chinese) line's place: Inter-like sans bold 34 px, baseline y ≈ 1000, one line per cue, 10 px black shadow. Headings: bold sans (Noto Sans / IBM Plex Sans 700). Tags and dates: IBM Plex Mono. Quotes: Source Serif 4 Italic. All OFL.
