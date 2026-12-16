"""Compose a 1080x1920 / 25fps flat-2D reel from scripts.py + VO timings.

Usage: python3 compose.py <slug>
Same procedurally drawn cast in every reel (Dadi, Papa, Mummy, Bunty; narrator = mic badge).
Output: <reel>/final.mp4 (H.264 + AAC, loudness-normalised to -14 LUFS).
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from scripts import REELS
from vo import reel_dir

W, H, FPS = 1080, 1920, 25
FONT = "/usr/share/fonts/truetype/inter/Inter-ExtraBold.ttf"
FONT_B = "/usr/share/fonts/truetype/inter/Inter-Bold.ttf"
BRAND = "ClipCentral India"
GROUND = 1500          # feet line
OUTLINE = (40, 28, 24)

NAMES = {"narrator": "Narrator", "dadi": "Dadi", "papa": "Papa", "mummy": "Mummy", "bunty": "Bunty"}
TAGCOL = {"narrator": (255, 196, 0), "dadi": (176, 46, 70), "papa": (52, 104, 186),
          "mummy": (24, 150, 100), "bunty": (235, 120, 20)}


def font(path, size):
    for p in (path, FONT_B, "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def find_font():
    out = subprocess.run(["fc-match", "-f", "%{file}", "Inter:extrabold"], capture_output=True, text=True).stdout
    return out or FONT


F_CAP = font(find_font(), 62)
F_TAG = font(find_font(), 40)
F_BRAND = font(find_font(), 44)
F_TITLE = font(find_font(), 50)

# ---------------------------------------------------------------- characters
CAST = {
    #        skin            outfit          trim           scale
    "dadi": dict(skin=(196, 140, 100), cloth=(246, 240, 228), trim=(150, 30, 50), scale=0.90),
    "papa": dict(skin=(190, 130, 90), cloth=(58, 110, 182), trim=(235, 235, 240), scale=1.0),
    "mummy": dict(skin=(214, 160, 118), cloth=(28, 156, 106), trim=(250, 200, 40), scale=0.94),
    "bunty": dict(skin=(212, 155, 110), cloth=(248, 192, 38), trim=(40, 80, 160), scale=0.72),
}


def E(d, box, fill, w=6):
    d.ellipse(box, fill=fill, outline=OUTLINE, width=w)


def R(d, box, fill, r=30, w=6):
    d.rounded_rectangle(box, r, fill=fill, outline=OUTLINE, width=w)


def draw_char(img, who, cx, mouth, blink, bob, prop=None, talking=False):
    c = CAST[who]; s = c["scale"] * 1.05
    layer = Image.new("RGBA", (700, 1000), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    ox, fy = 350, 990          # local origin: feet centre
    P = lambda x, y: (ox + x, fy + y)
    B = lambda x0, y0, x1, y1: [ox + x0, fy + y0, ox + x1, fy + y1]
    skin, cloth, trim = c["skin"], c["cloth"], c["trim"]
    # legs / feet
    if who in ("papa", "bunty"):
        leg = (240, 240, 245) if who == "papa" else trim
        R(d, B(-70, -260, -10, -20), leg, 18); R(d, B(10, -260, 70, -20), leg, 18)
        R(d, B(-90, -40, -5, 0), (90, 55, 35), 16); R(d, B(5, -40, 90, 0), (90, 55, 35), 16)
    # torso
    if who in ("dadi", "mummy"):
        d.polygon([P(-120, -560), P(120, -560), P(165, -10), P(-165, -10)], fill=cloth, outline=OUTLINE)
        d.line([P(-120, -560), P(-165, -10)], fill=OUTLINE, width=6); d.line([P(120, -560), P(165, -10)], fill=OUTLINE, width=6)
        d.rectangle(B(-162, -55, 162, -15), fill=trim)
        # pallu across shoulder
        d.polygon([P(-115, -560), P(-60, -560), P(140, -300), P(150, -250)], fill=trim)
        if who == "dadi":  # shawl
            R(d, B(-140, -570, 140, -470), (120, 80, 140), 40)
    else:
        R(d, B(-125, -570, 125, -230), cloth, 50)
        if who == "papa":
            d.line([P(0, -560), P(0, -400)], fill=OUTLINE, width=5)
            for y in (-520, -480, -440):
                d.ellipse(B(-7, y - 7, 7, y + 7), fill=(245, 245, 245))
        else:
            d.text(P(-24, -470), "B", font=F_TAG, fill=(200, 60, 40))
    # arms (swing while talking)
    sw = (math.sin(bob * 3) * 12) if talking else 0
    R(d, B(-170, -550, -115, -300 + sw), cloth, 26)
    R(d, B(115, -550, 170, -300 - sw), cloth, 26)
    E(d, B(-178, -320 + sw, -108, -255 + sw), skin)
    E(d, B(108, -320 - sw, 178, -255 - sw), skin)
    # props in right hand
    if prop == "phone":
        R(d, B(115, -390 - sw, 175, -280 - sw), (30, 30, 40), 10, 4)
        d.rectangle(B(123, -380 - sw, 167, -292 - sw), fill=(120, 200, 255))
    elif prop == "laddoo":
        E(d, B(110, -345 - sw, 180, -275 - sw), (245, 170, 40), 5)
        for k in range(6):
            d.ellipse(B(125 + k * 7, -320 - sw + (k % 2) * 14, 131 + k * 7, -314 - sw + (k % 2) * 14), fill=(200, 120, 20))
    elif prop == "bag":
        R(d, B(105, -300 - sw, 195, -180 - sw), (255, 255, 255), 14, 5)
        d.text(P(120, -270 - sw), "?", font=F_TAG, fill=(200, 40, 40))
    # neck + head
    d.rectangle(B(-28, -600, 28, -560), fill=skin)
    hy = -720
    if who == "mummy":  # braid behind
        R(d, B(70, -760, 125, -470), (30, 22, 20), 26)
    E(d, B(-120, hy - 130, 120, hy + 125), skin)
    # hair
    if who == "dadi":
        d.chord(B(-125, hy - 140, 125, hy + 40), 180, 360, fill=(232, 232, 236), outline=OUTLINE, width=6)
        E(d, B(-50, hy - 200, 50, hy - 120), (232, 232, 236))
    elif who == "papa":
        d.chord(B(-122, hy - 138, 122, hy + 20), 185, 355, fill=(30, 25, 25), outline=OUTLINE, width=6)
    elif who == "mummy":
        d.chord(B(-128, hy - 140, 128, hy + 60), 180, 360, fill=(30, 22, 20), outline=OUTLINE, width=6)
        d.line([P(0, hy - 135), P(0, hy - 70)], fill=(200, 30, 40), width=6)   # sindoor parting
    else:  # bunty spikes
        pts = []
        for k in range(9):
            x = -120 + k * 30
            pts += [P(x, hy - 60), P(x + 15, hy - 160)]
        pts.append(P(120, hy - 60))
        d.polygon(pts, fill=(30, 25, 25), outline=OUTLINE)
        d.chord(B(-122, hy - 130, 122, hy + 10), 180, 360, fill=(30, 25, 25))
    # eyes
    for ex in (-45, 45):
        if blink:
            d.line([P(ex - 18, hy - 10), P(ex + 18, hy - 10)], fill=OUTLINE, width=7)
        else:
            E(d, B(ex - 20, hy - 32, ex + 20, hy + 12), (255, 255, 255), 4)
            d.ellipse(B(ex - 9, hy - 18, ex + 9, hy + 2), fill=(30, 20, 20))
    # brows
    for ex in (-45, 45):
        d.line([P(ex - 22, hy - 48 - (6 if talking else 0)), P(ex + 22, hy - 52 - (6 if talking else 0))],
               fill=(70, 60, 60) if who == "dadi" else (30, 20, 20), width=7)
    if who == "dadi":  # round glasses
        for ex in (-45, 45):
            d.ellipse(B(ex - 32, hy - 42, ex + 32, hy + 22), outline=(90, 60, 30), width=6)
        d.line([P(-13, hy - 12), P(13, hy - 12)], fill=(90, 60, 30), width=6)
    if who == "mummy":
        d.ellipse(B(-9, hy - 75, 9, hy - 57), fill=(210, 20, 40))   # bindi
    # nose
    d.arc(B(-14, hy + 5, 14, hy + 40), 300, 120, fill=OUTLINE, width=5)
    # mouth
    my = hy + 68
    if who == "papa":
        R(d, B(-55, my - 30, 55, my - 8), (30, 25, 25), 10, 3)  # moustache
    if mouth > 0.08:
        h = 8 + 44 * min(mouth, 1.0)
        E(d, B(-30, my - 6, 30, my - 6 + h), (120, 30, 40), 5)
        d.rectangle(B(-18, my - 2, 18, my + 4), fill=(255, 255, 255))
    else:
        d.arc(B(-30, my - 18, 30, my + 14), 20, 160, fill=OUTLINE, width=6)
    # cheeks
    for ex in (-75, 75):
        d.ellipse(B(ex - 18, hy + 25, ex + 18, hy + 45), fill=(235, 130, 120, 120))
    # scale + paste
    sz = (int(700 * s), int(1000 * s))
    layer = layer.resize(sz, Image.LANCZOS)
    y = GROUND - sz[1] + int(math.sin(bob) * (8 if talking else 3))
    img.alpha_composite(layer, (int(cx - sz[0] / 2), y))


# ---------------------------------------------------------------- scenes
def bg_home(variant=""):
    im = Image.new("RGBA", (W, H), (243, 214, 170, 255)); d = ImageDraw.Draw(im)
    for x in range(0, W, 90):
        d.line([(x, 0), (x, GROUND - 120)], fill=(236, 204, 158), width=30)
    d.rectangle([0, GROUND - 120, W, H], fill=(178, 118, 74))
    for y in range(GROUND - 120, H, 70):
        d.line([(0, y), (W, y)], fill=(160, 104, 64), width=4)
    # window
    R(d, [640, 330, 960, 700], (150, 200, 235), 10, 10)
    d.line([(800, 330), (800, 700)], fill=OUTLINE, width=10); d.line([(640, 515), (960, 515)], fill=OUTLINE, width=10)
    # clock + frame
    if variant != "newyear":
      E(d, [130, 360, 290, 520], (255, 250, 240), 8)
      d.line([(210, 440), (210, 385)], fill=OUTLINE, width=8); d.line([(210, 440), (250, 455)], fill=OUTLINE, width=8)
      R(d, [380, 380, 540, 560], (200, 120, 60), 8, 8); d.rectangle([400, 400, 520, 540], fill=(250, 220, 160))
    # sofa
    R(d, [40, GROUND - 380, 1040, GROUND - 160], (170, 60, 60), 40, 8)
    R(d, [80, GROUND - 300, 1000, GROUND - 100], (190, 75, 75), 30, 8)
    if variant == "newyear":
        # garland + 2027 banner
        for k in range(18):
            x = 40 + k * 58
            d.ellipse([x, 260 + (k % 2) * 12, x + 34, 294 + (k % 2) * 12], fill=[(255, 90, 90), (255, 210, 60), (90, 200, 120)][k % 3])
        R(d, [90, 340, 590, 520], (40, 30, 90), 30, 8)
        d.text((340, 430), "2027", font=font(find_font(), 110), fill=(255, 215, 0), anchor="mm")
    return im


def bg_gali():
    im = Image.new("RGBA", (W, H), (200, 205, 212, 255)); d = ImageDraw.Draw(im)
    cols = [(196, 120, 90), (120, 150, 180), (200, 170, 110), (150, 120, 160)]
    x = -40
    for k in range(5):
        w = 260; top = 520 + (k % 3) * 70
        R(d, [x, top, x + w, GROUND], cols[k % 4], 6, 8)
        for wy in range(top + 60, GROUND - 200, 180):
            R(d, [x + 50, wy, x + 120, wy + 90], (250, 230, 150), 6, 5)
            R(d, [x + 150, wy, x + 220, wy + 90], (250, 230, 150), 6, 5)
        x += w - 20
    d.rectangle([0, GROUND, W, H], fill=(130, 130, 135))
    d.line([(0, GROUND + 140), (W, GROUND + 140)], fill=(240, 240, 240), width=10)
    return im


def bg_door():
    im = Image.new("RGBA", (W, H), (205, 160, 120, 255)); d = ImageDraw.Draw(im)
    for y in range(0, GROUND, 60):
        for x in range((y // 60 % 2) * 60, W, 120):
            d.rectangle([x, y, x + 116, y + 56], outline=(180, 135, 100), width=4)
    R(d, [620, 520, 1000, GROUND], (120, 70, 40), 12, 10)
    R(d, [660, 570, 960, 980], (140, 85, 50), 8, 6); R(d, [660, 1020, 960, 1440], (140, 85, 50), 8, 6)
    E(d, [900, 1020, 940, 1060], (240, 200, 60))
    R(d, [700, 440, 920, 510], (255, 255, 255), 10, 6)
    d.text((810, 475), "GHAR", font=F_TAG, fill=(150, 30, 50), anchor="mm")
    d.rectangle([0, GROUND, W, H], fill=(140, 140, 140))
    return im


def fog_layer(t, strength):
    fog = Image.new("RGBA", (W, H), (250, 250, 252, int(165 * strength)))
    d = ImageDraw.Draw(fog)
    for k in range(10):
        x = ((k * 260 + t * (30 + k * 6)) % (W + 600)) - 300
        y = 300 + k * 150
        d.ellipse([x - 300, y - 90, x + 300, y + 90], fill=(255, 255, 255, int(235 * strength)))
    return fog.filter(ImageFilter.GaussianBlur(40))


# ---------------------------------------------------------------- overlays
def wrap(text, fnt, maxw):
    words, lines, cur = text.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if fnt.getlength(t) <= maxw:
            cur = t
        else:
            lines.append(cur); cur = w_
    lines.append(cur)
    return lines


def overlays(img, title, spk, text, prog):
    d = ImageDraw.Draw(img)
    # brand pill
    bw = F_BRAND.getlength(BRAND) + 80
    d.rounded_rectangle([(W - bw) / 2, 70, (W + bw) / 2, 150], 40, fill=(220, 30, 60))
    d.text((W / 2, 110), BRAND, font=F_BRAND, fill="white", anchor="mm")
    tw = F_TITLE.getlength(title) + 70
    d.rounded_rectangle([(W - tw) / 2, 170, (W + tw) / 2, 250], 22, fill=(20, 20, 30, 220))
    d.text((W / 2, 210), title, font=F_TITLE, fill=(255, 215, 0), anchor="mm")
    # caption box
    lines = wrap(text, F_CAP, W - 160)
    lh = 78; bh = len(lines) * lh + 60
    top = 1560
    d.rounded_rectangle([50, top, W - 50, top + bh], 34, fill=(15, 15, 22, 225))
    tag = NAMES[spk]; tgw = F_TAG.getlength(tag) + 60
    d.rounded_rectangle([80, top - 34, 80 + tgw, top + 30], 30, fill=TAGCOL[spk])
    d.text((80 + tgw / 2, top - 2), tag, font=F_TAG, fill="black" if spk == "narrator" else "white", anchor="mm")
    for k, ln in enumerate(lines):
        d.text((W / 2, top + 45 + k * lh + lh / 2), ln, font=F_CAP, fill="white", anchor="mm",
               stroke_width=3, stroke_fill="black")
    if spk == "narrator":  # mic badge
        E(d, [W - 190, 300, W - 70, 420], (255, 196, 0), 6)
        R(d, [W - 147, 320, W - 113, 380], (40, 30, 30), 16, 3)
        d.arc([W - 160, 345, W - 100, 395], 0, 180, fill=(40, 30, 30), width=6)
        d.line([(W - 130, 395), (W - 130, 408)], fill=(40, 30, 30), width=6)
    d.rectangle([0, H - 14, int(W * prog), H], fill=(220, 30, 60))


# ---------------------------------------------------------------- envelope
def envelope(wav, total):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"])
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    n = int(math.ceil(total * FPS)); spf = 16000 // FPS
    a = np.pad(a, (0, max(0, n * spf - len(a))))[: n * spf].reshape(n, spf)
    rms = np.sqrt((a ** 2).mean(1)); rms /= (np.percentile(rms[rms > 0.01], 90) if (rms > 0.01).any() else 1)
    return np.clip(rms, 0, 1.2)


POS = {1: [540], 2: [330, 750], 3: [210, 540, 870], 4: [175, 418, 665, 912]}


def main(slug):
    r = REELS[slug]; d_ = reel_dir(slug); w = os.path.join(d_, "work")
    tm = json.load(open(os.path.join(w, "timings.json")))
    total = tm["total"]; nfr = int(math.ceil(total * FPS))
    env = envelope(os.path.join(w, "vo.wav"), total)
    bgs = {"home": bg_home(), "newyear": bg_home("newyear"), "gali_fog": bg_gali(), "door_fog": bg_door()}
    lines = r["lines"]; spans = tm["lines"]
    silent = os.path.join(w, "silent.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                           "-pix_fmt", "yuv420p", silent], stdin=subprocess.PIPE)
    for f in range(nfr):
        t = f / FPS
        idx = 0
        for k, sp in enumerate(spans):
            if t >= sp["start"] - 0.15:
                idx = k
        ln, sp = lines[idx], spans[idx]
        speaking = sp["start"] <= t <= sp["end"]
        img = bgs[ln["scene"]].copy()
        cast = ln["cast"]; props = ln.get("props", {})
        # gentle push-in on the speaker's scene
        order = sorted(range(len(cast)), key=lambda k: cast[k] in props)  # prop holders on top
        for k in order:
            who = cast[k]
            talk = speaking and who == ln["spk"]
            mouth = float(env[f]) if talk else 0.0
            blink = ((f + k * 37) % 90) < 3
            draw_char(img, who, POS[len(cast)][k], mouth, blink, t * 2 + k, props.get(who), talk)
        if "fog" in ln["scene"]:
            img.alpha_composite(fog_layer(t, 1.0 if ln["scene"] == "gali_fog" else 0.6))
        # zoom 1.0 -> 1.04 within each line for motion
        z = 1 + 0.04 * min(1, max(0, (t - sp["start"]) / max(0.5, sp["end"] - sp["start"] + 0.3)))
        if z > 1.001:
            cw, ch = int(W / z), int(H / z)
            img = img.crop(((W - cw) // 2, (H - ch) // 3, (W - cw) // 2 + cw, (H - ch) // 3 + ch)).resize((W, H), Image.BILINEAR)
        overlays(img, r["title"].rsplit(" ", 1)[0], ln["spk"], ln["en"], (f + 1) / nfr)
        ff.stdin.write(img.convert("RGB").tobytes())
    ff.stdin.close(); ff.wait()
    # loudness normalise (two-pass) + mux; no tempo change
    vo = os.path.join(w, "vo.wav")
    m = subprocess.run(["ffmpeg", "-v", "info", "-i", vo, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex("{"): m.rindex("}") + 1])
    ln_f = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
            f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    out = os.path.join(d_, "final.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", silent, "-i", vo, "-af", ln_f + ",aresample=48000",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-shortest",
                    "-movflags", "+faststart", out], check=True)
    print("wrote", out)


if __name__ == "__main__":
    main(sys.argv[1])
