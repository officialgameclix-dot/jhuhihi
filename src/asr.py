"""Hindi speech-to-text check of each VO line (ElevenLabs scribe_v1, language hin).

Usage: python3 asr.py <slug> [--local]   (--local = faster-whisper fallback)
Prints per-line similarity between script and transcript; writes work/asr.json.
"""
import difflib, json, os, re, subprocess, sys, uuid, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
from scripts import REELS
from vo import reel_dir

URL = "https://api.elevenlabs.io/v1/speech-to-text"


def stt(path):
    b = uuid.uuid4().hex
    data = open(path, "rb").read()
    parts = []
    for k, v in (("model_id", "scribe_v1"), ("language_code", "hin")):
        parts.append(f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode())
    parts.append(f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"a.mp3\"\r\n"
                 f"Content-Type: audio/mpeg\r\n\r\n".encode() + data + b"\r\n")
    parts.append(f"--{b}--\r\n".encode())
    req = urllib.request.Request(URL, data=b"".join(parts), method="POST", headers={
        "Content-Type": f"multipart/form-data; boundary={b}", "xi-api-key": "proxy"})
    return json.load(urllib.request.urlopen(req, timeout=180))["text"]


_LOCAL = None


def stt_local(path):
    """Fallback when ElevenLabs STT quota is exhausted: local faster-whisper (Hindi)."""
    global _LOCAL
    if _LOCAL is None:
        from faster_whisper import WhisperModel
        _LOCAL = WhisperModel(os.environ.get("WHISPER_MODEL", "medium"), device="cpu", compute_type="int8")
    import numpy as np
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"])
    segs, _ = _LOCAL.transcribe(np.frombuffer(raw, np.float32), language="hi", beam_size=5)
    return " ".join(x.text.strip() for x in segs)


def norm(s):
    s = re.sub(r"[^\w\s]", " ", s)
    s = s.replace("़", "").replace("ं", "ँ")  # nukta / bindu variants
    return " ".join(s.split())


def main(slug, local=False):
    global stt
    if local:
        stt = stt_local
    d = reel_dir(slug); w = os.path.join(d, "work")
    res, bad = [], 0
    for i, ln in enumerate(REELS[slug]["lines"]):
        got = stt(os.path.join(w, f"line_{i:02d}.mp3"))
        r = difflib.SequenceMatcher(None, norm(ln["hi"]), norm(got)).ratio()
        flag = "OK " if r >= 0.75 else "CHK"
        bad += r < 0.75
        print(f"{flag} {i:02d} {ln['spk']:8s} {r:.2f} | {got}")
        res.append(dict(i=i, spk=ln["spk"], ratio=round(r, 3), script=ln["hi"], asr=got))
    full = "" if local else (stt(os.path.join(w, "vo.wav")) if os.path.exists(os.path.join(w, "vo.wav")) else "")
    json.dump(dict(engine="faster-whisper" if local else "elevenlabs-scribe_v1", lines=res, full=full), open(os.path.join(w, "asr.json"), "w"), ensure_ascii=False, indent=1)
    print("lines needing check:", bad)


if __name__ == "__main__":
    main(sys.argv[1], local="--local" in sys.argv)
