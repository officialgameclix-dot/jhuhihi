# QC report — The Bronze Age Collapse

Checked on 2026-12-10 against the finished file `bronze-age-collapse.mp4`. "PASS" below means the check was actually run and the result is shown. Nothing on this list was assumed.

## 1. File and runtime — PASS

| Item | Result |
|---|---|
| Master | `bronze-age-collapse.mp4`: H.264 1920×1080, 24/1 fps, 7,626 frames, AAC stereo, 249 MB |
| Runtime | **5:17.75** (317.75 s). The request asked for 5 minutes. The extra 17.75 s is an evidence hold of 8 s and a 9 s end card that must stay readable. |
| Review copy | `bronze-age-collapse_review_540p.mp4`: 960×540, same duration and frame count, 6.7 MB |
| Plays end to end | `ffmpeg -v error -i … -f null -` decoded the whole file with **no errors** |
| Loudness | −14.0 LUFS integrated, LRA 2.8 LU, true peak −1.3 dBTP (target −14 / ≤ −1). The mix peaked at 0.45 before mastering. |

## 2. Captions and sync — PASS (with notes)

- The subtitles are burned in: one line, at most 74 characters (the longest is 73). The `SUBCHECK` width test reported no cue overflowing its box.
- A sidecar file, `subtitles_en.srt`, has 92 cues.
- Sync was tested by transcribing the finished mix with Whisper base.en. Each cue's words were checked against the words heard within ±0.5 s of the cue: **89/92 matched**.
- The 3 that did not match are transcription spellings only, and the words are at the right time:
  - "Hittites" was heard as "hidites".
  - "Ekwesh" was heard as "equesh".
  - "Earthquakes" was heard as "earth quakes".
- Numbers: the voice says "twelve hundred" while the subtitle reads "1200". That is intended.

## 3. Reading time of on-screen text — PASS

`readcheck.mjs --step 0.1` covered every text drawn by the page. It reported **0 failures**. The only exemptions are the fine-print credits and the ticking year readouts, which are not meant to be read in full.

## 4. Spelling and pronunciation — PASS (with notes)

- Every voice line was transcribed with Whisper and compared with the script.
- Four lines were regenerated with respellings after misreadings: Merneptah, Ramesses III, Alashiya, and "weakened but intact" (which had sounded like "the weekend").
- The subtitles keep the standard spellings.
- Remaining differences are Whisper's renderings of proper names that are spoken correctly (Sherden, Shekelesh, Ekwesh, Hattusa).
- The voice is synthetic (Kokoro), and the credits say so.

## 5. Claims against the source register — PASS

- Every spoken and on-screen claim maps to C1–C32 in `RESEARCH.md`. Each storyboard row names its claim IDs.
- I checked the dates and numbers shown on screen against the register:

| On screen | Register entry |
|---|---|
| ≈ 1200 BCE; c. 1250–1150 | C1 |
| c. 1347–1330 BCE | C4, Met records |
| ≈ 1450–1050 BCE | C6, Met 248493 |
| ≈ 10 t / ≈ 1 t | C8 |
| c. 1180 BCE | C10 |
| 1190–1185 BCE | C13 |
| ≈ 1208 BCE | C14 |
| 1180s–1170s BCE, "date debated" | C15 |
| 1198–1196 BCE ±3 | C23 |
| 22 letters | C31 |

- The brief's rules, checked:
  - The Sea Peoples are not presented as the single cause. A verdict card says "the single cause" with a strike through it.
  - The collapse is not shown as simultaneous. There is a decade axis and an "uneven" map (destroyed / abandoned / continued).
  - The earthquake storm and systems collapse are labelled **HYPOTHESIS** and **MODEL**.
  - Disputes are shown on screen: Alashiya ≈ Cyprus, the origin of tin, the year-8 date, "cities(?)", and translators disagreeing on the grain texts.
  - The quotations are from published translations, and the translator or edition is named on screen. No quotation, find or eyewitness account was invented.
- Two register notes that had drifted from the cut were corrected during QC (C4 and C18).

## 6. Maps and chronology — PASS

- The base map is Natural Earth land only, with **no modern borders**. Sites are at real coordinates and labelled with ancient names.
- The trade network is labelled "SCHEMATIC". The sequence of the chronology was checked: Merneptah c. 1208, then the Gordion drought 1198–1196, then Ugarit 1190–1185, then Pylos c. 1180, then Medinet Habu year 8 in the 1180s–1170s.

## 7. Licensing — PASS (one item to note)

- All 22 images shown are credited in `CREDITS.md`, and the attribution-licence ones are also credited on the end card. Their licences:
  - Met Open Access (CC0).
  - CC0.
  - Public domain.
  - CC BY 3.0: Ingeborg Simon, Olaf Tausch, Disdero.
  - Licence Ouverte: Ifpo / Army of the Levant.
- No CC BY-SA or "no known restrictions" image is used.
- To note: the Pylos photo (Gregor Schöffl) is marked "copyrighted free use" on Commons. That permits any use, but it is not one of the style's three named licences. It is credited. Replace it if a strict PD/CC0/CC BY-only policy is required.
- Music samples (VSCO 2 CE, VCSL) are CC0. The voice is Kokoro (Apache-2.0). Fonts are OFL.

## 8. AI imagery — PASS

**No AI-generated image or video is in the film.** The end card says so. The reconstruction prompts are in `AI_PROMPTS.md`, with the labelling rules any future use must follow.

## 9. Visual inspection — PASS

- I checked 18 frames pulled from the finished MP4, from 0:03 to 5:15 (`qc/sheet.jpg`), covering the beginning, middle and end.
- I found no blank frames, no frames taking text outside the 60–900 content area, no overlapping labels and no cut-off text.
- Contact sheets of every chapter were reviewed during the build.

## Known limits (honest list)

- **Research depth:** the sources are scholarly secondary works, museum records and published translations, reached through web search. Primary editions were **not read in full**. These include Edgerton & Wilson 1936, *Ugaritica V* and Manning et al. 2023 beyond its abstract and coverage. Wikipedia's API was rate-limited, so some details rest on summaries. Every claim that depends on this is marked in `RESEARCH.md`.
- **The Ugarit letter's tablet number** is disputed in secondary sources (RS 20.238 vs RS 18.147). The film cites only the edition (Ugaritica V no. 24).
- **Runtime** is 5:18, not exactly 5:00.
