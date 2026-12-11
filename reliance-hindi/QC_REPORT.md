# QC report — रिलायंस: उदय, आरोप और फ़ैसले

| Check | Result |
|---|---|
| Output | reliance-hindi.mp4: 1920×1080, 24 fps, H.264/AAC, 5:44.75 |
| Loudness | −14.1 LUFS integrated, LRA 3.2 LU, peak −1.3 dBFS |
| Reading time (readcheck.mjs) | 0 BAD. Every on-screen text is held long enough to read; holds were added automatically (hold.json). |
| Subtitles | 88 Hindi cues, none wider than the frame (SUBCHECK); SRT: subtitles_hi.srt |
| Images | 5 photos/documents, all PD / CC0 / CC BY 3.0 / GODL-India, credited on screen and in CREDITS.md. The Jamnagar photo is cropped so no faces are recognisable. |
| AI images | None |
| Claims | 21 claims in RESEARCH.md, each marked FACT / ALLEGATION / RULING / OPEN. Every allegation is shown with the response and the outcome. |
| Voice (Whisper small) | Intelligible, but the Hindi is accented: aspirated consonants are weakened (भारत → "बारत"), and "मई" in g04 is heard as "मैं". The subtitles show the exact date (मई 2026). |

Known limits:
1. The Kokoro Hindi voice sounds synthetic. A more natural voice needs the F5-Hindi model (SPRING Lab, IIT Madras, CC BY 4.0), which was not installed: the install needs approval.
2. Two planned photos (Dhirubhai Ambani Square, Reliance petrol pump) could not be downloaded: Wikimedia returned HTTP 429. Those shots were redesigned without them.
3. Runtime is 5:45, slightly over the 5-minute target, because of the reading-time holds.
