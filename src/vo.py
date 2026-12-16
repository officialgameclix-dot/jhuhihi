"""Generate per-line ElevenLabs TTS (eleven_multilingual_v2) and build the VO track.

Usage: python3 vo.py <slug>
Writes <reel>/work/line_XX.mp3, vo.wav (48k mono) and timings.json.
Never speeds audio up: if too long, shorten the script in scripts.py.
"""
import json, os, subprocess, sys, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
from scripts import REELS, VOICES

API = "https://api.elevenlabs.io/v1/text-to-speech/{}?output_format=mp3_44100_128"
GAP = 0.28        # pause between lines (s)
LEAD, TAIL = 0.35, 0.9
MAX_LEN = 58.0

SETTINGS = {
    "narrator": dict(stability=0.45, similarity_boost=0.8, style=0.35),
    "dadi": dict(stability=0.4, similarity_boost=0.8, style=0.45),
    "papa": dict(stability=0.4, similarity_boost=0.8, style=0.45),
    "mummy": dict(stability=0.4, similarity_boost=0.8, style=0.45),
    "bunty": dict(stability=0.35, similarity_boost=0.8, style=0.5),
}


def reel_dir(slug):
    r = REELS[slug]
    return os.path.join("/workspace/originals", r["folder"], slug)


def tts(text, spk, out):
    body = json.dumps({
        "text": text, "model_id": "eleven_multilingual_v2",
        "voice_settings": {**SETTINGS[spk], "use_speaker_boost": True},
    }).encode()
    req = urllib.request.Request(API.format(VOICES[spk]), data=body, method="POST",
                                 headers={"Content-Type": "application/json",
                                          "Accept": "audio/mpeg", "xi-api-key": "proxy"})
    with urllib.request.urlopen(req, timeout=120) as r, open(out, "wb") as f:
        f.write(r.read())


def dur(path):
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]))


def main(slug, force=False):
    d = reel_dir(slug); w = os.path.join(d, "work"); os.makedirs(w, exist_ok=True)
    lines = REELS[slug]["lines"]
    timings, t = [], LEAD
    parts = []
    for i, ln in enumerate(lines):
        mp3 = os.path.join(w, f"line_{i:02d}.mp3")
        if force or not os.path.exists(mp3):
            print("tts", i, ln["spk"]); tts(ln["hi"], ln["spk"], mp3)
        # trim leading/trailing silence only (no tempo change)
        wav = os.path.join(w, f"line_{i:02d}.wav")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mp3, "-af",
                        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                        "silenceremove=start_periods=1:start_threshold=-45dB,areverse",
                        "-ar", "48000", "-ac", "1", wav], check=True)
        L = dur(wav)
        timings.append(dict(i=i, spk=ln["spk"], start=round(t, 3), end=round(t + L, 3)))
        parts.append((t, wav)); t += L + GAP
    total = t - GAP + TAIL
    print(f"{slug}: VO total {total:.2f}s")
    if total > MAX_LEN:
        sys.exit(f"TOO LONG ({total:.1f}s) - shorten script, do not speed up")
    # place each line at its start time
    inputs, filt = [], []
    for k, (st, wav) in enumerate(parts):
        inputs += ["-i", wav]
        filt.append(f"[{k}]adelay={int(st*1000)}|{int(st*1000)}[a{k}]")
    mix = "".join(f"[a{k}]" for k in range(len(parts)))
    filt.append(f"{mix}amix=inputs={len(parts)}:normalize=0,apad=whole_dur={total}[out]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(filt),
                    "-map", "[out]", "-ar", "48000", "-ac", "1", os.path.join(w, "vo.wav")], check=True)
    json.dump(dict(total=round(total, 3), lines=timings), open(os.path.join(w, "timings.json"), "w"), indent=1)


if __name__ == "__main__":
    main(sys.argv[1], force="--force" in sys.argv)
