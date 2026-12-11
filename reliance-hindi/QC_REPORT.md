# QC report — रिलायंस: उदय, आरोप और फ़ैसले

| Check | Result |
|---|---|
| Output | reliance-hindi.mp4: 1920×1080, 24 fps, H.264/AAC, 5:29.4 |
| Loudness | −14 LUFS integrated, peak −1.6 dBFS; music about 4.7 dB louder under the voice than in the first cut |
| Reading time (readcheck.mjs) | 0 BAD. Every on-screen text is held long enough to read; holds were added automatically (hold.json). |
| Subtitles | 88 Hindi cues, none wider than the frame (SUBCHECK); SRT: subtitles_hi.srt |
| Images | 5 photos/documents, all PD / CC0 / CC BY 3.0 / GODL-India, credited on screen and in CREDITS.md. The Jamnagar photo is cropped so no faces are recognisable. |
| AI images | None |
| Claims | 21 claims in RESEARCH.md, each marked FACT / ALLEGATION / RULING / OPEN. Every allegation is shown with the response and the outcome. |
| Voice | ElevenLabs eleven_multilingual_v2, voice "Viraj" (chosen by the user). All 32 lines checked with Whisper; h05 came out garbled and was regenerated. Earlier voices are kept in voice_kokoro/ and voice_f5only/. |

Known limits:
1. The voice is AI-generated (ElevenLabs); the subtitles carry the exact wording.
2. Two planned photos (Dhirubhai Ambani Square, Reliance petrol pump) were rate-limited by Wikimedia (HTTP 429). Those shots were redesigned without them.
3. The earlier Kokoro voice is kept in voice_kokoro/ (not used in this cut).
