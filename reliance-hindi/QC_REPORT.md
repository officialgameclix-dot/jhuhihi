# QC report — रिलायंस: उदय, आरोप और फ़ैसले

| Check | Result |
|---|---|
| Output | reliance-hindi.mp4: 1920×1080, 24 fps, H.264/AAC, 4:54.7 |
| Loudness | −14.0 LUFS integrated, peak −1.7 dBFS |
| Reading time (readcheck.mjs) | 0 BAD. Every on-screen text is held long enough to read; holds were added automatically (hold.json). |
| Subtitles | 88 Hindi cues, none wider than the frame (SUBCHECK); SRT: subtitles_hi.srt |
| Images | 5 photos/documents, all PD / CC0 / CC BY 3.0 / GODL-India, credited on screen and in CREDITS.md. The Jamnagar photo is cropped so no faces are recognisable. |
| AI images | None |
| Claims | 21 claims in RESEARCH.md, each marked FACT / ALLEGATION / RULING / OPEN. Every allegation is shown with the response and the outcome. |
| Voice | F5-Hindi-24KHz (SPRING Lab, IIT Madras, CC BY 4.0). Every line was checked with Whisper: all 32 are complete. Aspirated consonants are clear (भारत, not "बारत"). Four lines were regenerated (a01, d04, f01, f03): one had a garbled ending, three had a stray "क" sound at the start. The f01 and f03 openings were reworded to fix it, subtitles to match. |

Known limits:
1. The voice is still synthetic: much more natural than Kokoro, but not a human narrator. Some words come out slightly soft (for example "मई" may sound like "मैं"); the subtitles show the exact date.
2. Two planned photos (Dhirubhai Ambani Square, Reliance petrol pump) were rate-limited by Wikimedia (HTTP 429). Those shots were redesigned without them.
3. The earlier Kokoro voice is kept in voice_kokoro/ (not used in this cut).
