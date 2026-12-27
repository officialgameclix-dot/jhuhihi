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


def draw_char(img, who, cx, mouth, blink, bob, prop=None, talking=False, mult=1.0, ground=GROUND, shake=False):
    c = CAST[who]; s = c["scale"] * 1.05 * mult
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
    elif prop == "remote":
        R(d, B(120, -400 - sw, 165, -270 - sw), (35, 35, 45), 12, 4)
        d.ellipse(B(133, -385 - sw, 152, -366 - sw), fill=(230, 50, 50))
        for k in range(3):
            d.rectangle(B(130, -350 + k * 22 - sw, 155, -340 + k * 22 - sw), fill=(160, 160, 170))
    elif prop == "spoon":
        d.line([P(140, -300 - sw), P(140, -420 - sw)], fill=(190, 190, 200), width=12)
        E(d, B(122, -460 - sw, 158, -405 - sw), (210, 210, 220), 4)
    elif prop == "diary":
        R(d, B(60, -420 - sw, 200, -250 - sw), (40, 110, 200), 8, 5)
        d.rectangle(B(70, -410 - sw, 85, -260 - sw), fill=(250, 200, 40))
    elif prop == "muffler":
        for k in range(9):
            col = (220, 40, 60) if k % 2 == 0 else (250, 220, 60)
            d.rectangle(B(110 - k * 4, -330 - sw + k * 34, 180 - k * 4, -296 - sw + k * 34), fill=col, outline=OUTLINE, width=3)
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
    y = ground - sz[1] + int(math.sin(bob) * (8 if talking else 3))
    jx = int(math.sin(bob * 23) * 7) if shake else 0
    img.alpha_composite(layer, (int(cx - sz[0] / 2) + jx, y))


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



def bg_news():
    im = Image.new("RGBA", (W, H), (18, 32, 80, 255)); d = ImageDraw.Draw(im)
    for k in range(0, H, 6):
        d.line([(0, k), (W, k)], fill=(18 + k // 40, 32 + k // 40, 90 + k // 30))
    for x in range(0, W, 120):
        d.line([(x, 300), (x - 300, GROUND)], fill=(40, 70, 140), width=3)
    R(d, [120, 420, 960, 1000], (10, 14, 30), 20, 10)          # studio screen
    d.text((540, 620), "GHAR", font=font(find_font(), 150), fill=(255, 210, 0), anchor="mm")
    d.text((540, 790), "SAMACHAR", font=font(find_font(), 120), fill="white", anchor="mm")
    E(d, [440, 860, 640, 960], (220, 30, 60), 6)
    d.text((540, 910), "LIVE", font=F_TAG, fill="white", anchor="mm")
    R(d, [60, 1150, 1020, GROUND + 60], (200, 30, 50), 30, 8)   # anchor desk
    d.text((540, 1330), "NEWS DESK", font=font(find_font(), 90), fill="white", anchor="mm")
    E(d, [500, 1060, 580, 1160], (40, 40, 40), 5)                # desk mic
    d.rectangle([530, 1160, 550, 1200], fill=(40, 40, 40))
    return im


def bg_promo():
    im = Image.new("RGBA", (W, H), (255, 200, 40, 255)); d = ImageDraw.Draw(im)
    cx, cy = W // 2, 800
    for k in range(24):
        a0, a1 = k * 15, k * 15 + 7.5
        p = [(cx, cy)] + [(cx + 1600 * math.cos(math.radians(a)), cy + 1600 * math.sin(math.radians(a))) for a in (a0, a1)]
        d.polygon(p, fill=(255, 170, 30))
    d.rectangle([0, GROUND, W, H], fill=(200, 40, 70))
    R(d, [140, 300, 940, 420], (200, 30, 60), 40, 8)
    d.text((540, 360), "TV SHOPPING", font=font(find_font(), 70), fill="white", anchor="mm")
    return im


def bg_diary():
    im = Image.new("RGBA", (W, H), (252, 248, 232, 255)); d = ImageDraw.Draw(im)
    for y in range(320, H, 64):
        d.line([(0, y), (W, y)], fill=(170, 200, 235), width=3)
    d.line([(120, 0), (120, H)], fill=(235, 120, 120), width=5)
    for y in range(120, H, 160):
        d.ellipse([30, y, 70, y + 40], fill=(220, 215, 200))
    # crayon doodles
    d.arc([780, 300, 980, 500], 0, 360, fill=(255, 180, 0), width=10)
    for k in range(8):
        a = math.radians(k * 45)
        d.line([(880 + 120 * math.cos(a), 400 + 120 * math.sin(a)), (880 + 160 * math.cos(a), 400 + 160 * math.sin(a))], fill=(255, 180, 0), width=8)
    d.text((170, 330), "17 Dec - Winter Vacation!", font=font(SERIF_I, 56), fill=(40, 70, 170))
    return im


SERIF_I = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-BoldItalic.ttf"
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
_HEADS = {}


def head_icon(who, size=110):
    if who not in _HEADS:
        tmp = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        draw_char(tmp, who, 540, 0, False, 0, None, False, mult=1.0)
        s = CAST[who]["scale"] * 1.05
        szy = int(1000 * s); top = GROUND - szy
        x0 = 540 - 135 * s; x1 = 540 + 135 * s
        y0 = top + (990 - 920) * s; y1 = top + (990 - 590) * s
        side = max(x1 - x0, y1 - y0)
        cy = (y0 + y1) / 2
        crop = tmp.crop((int(540 - side / 2), int(cy - side / 2), int(540 + side / 2), int(cy + side / 2)))
        circ = Image.new("RGBA", crop.size, TAGCOL[who] + (255,))
        circ.alpha_composite(crop)
        m = Image.new("L", crop.size, 0); ImageDraw.Draw(m).ellipse([0, 0, crop.size[0], crop.size[1]], fill=255)
        circ.putalpha(m)
        _HEADS[who] = circ
    return _HEADS[who].resize((size, size), Image.LANCZOS)


F_CHAT = None


def render_chat(lines, spans, idx, t):
    global F_CHAT
    F_CHAT = F_CHAT or font(find_font(), 50)
    im = Image.new("RGBA", (W, H), (236, 229, 221, 255)); d = ImageDraw.Draw(im)
    for y in range(0, H, 90):           # wallpaper doodles
        for x in range((y // 90 % 2) * 60, W, 120):
            d.ellipse([x, y, x + 14, y + 14], fill=(222, 214, 204))
    d.rectangle([0, 270, W, 400], fill=(7, 94, 84))
    d.text((60, 335), "<", font=F_TITLE, fill="white", anchor="lm")
    for k, who in enumerate(["dadi", "papa", "mummy", "bunty"]):
        im.alpha_composite(head_icon(who, 80), (110 + k * 50, 295))
    d.text((400, 315), "Parivaar Group", font=font(find_font(), 50), fill="white", anchor="lm")
    d.text((400, 365), "Dadi, Papa, Mummy, Bunty", font=font(FONT_B, 32), fill=(200, 235, 225), anchor="lm")
    # bubbles bottom-up, newest at bottom
    items = []
    for k in range(idx + 1):
        if t < spans[k]["start"] - 0.15:
            continue
        items.append((k, lines[k]))
    y = 1520
    for k, ln in reversed(items):
        spk = ln["spk"]
        pop = min(1.0, (t - spans[k]["start"] + 0.15) / 0.25)
        if spk == "narrator":
            wl = wrap(ln["en"], F_TAG, 880)
            tw = max(F_TAG.getlength(x) for x in wl) + 60
            ph = 20 + 52 * len(wl)
            if y - ph - 18 < 420: break
            y -= ph + 18
            d.rounded_rectangle([(W - tw) / 2, y, (W + tw) / 2, y + ph], 20, fill=(255, 243, 196))
            for j, x in enumerate(wl):
                d.text((W / 2, y + 36 + j * 52), x, font=F_TAG, fill=(90, 80, 60), anchor="mm")
            y -= 20
            continue
        mine = spk == "bunty"
        wl = wrap(ln["en"], F_CHAT, 640)
        bh = 70 + 62 * len(wl)
        bw = max(F_CHAT.getlength(x) for x in wl) + 60
        bw = max(bw, F_TAG.getlength(NAMES[spk]) + 60)
        if y - bh < 420: break
        y -= bh
        x0 = W - 60 - bw if mine else 170
        ox = 0 if pop >= 1 else int((1 - pop) * 40) * (1 if mine else -1)
        d.rounded_rectangle([x0 + ox, y, x0 + bw + ox, y + bh - 10], 26, fill=(217, 253, 211) if mine else (255, 255, 255))
        d.text((x0 + 30 + ox, y + 34), NAMES[spk], font=font(FONT_B, 34), fill=TAGCOL[spk], anchor="lm")
        for j, wln in enumerate(wl):
            d.text((x0 + 30 + ox, y + 92 + j * 62), wln, font=F_CHAT, fill=(20, 20, 20), anchor="lm")
        if not mine:
            im.alpha_composite(head_icon(spk, 96), (50, y + bh - 110))
        y -= 24
    # typing bar
    d.rectangle([0, 1600, W, H], fill=(240, 240, 240))
    R(d, [40, 1640, 900, 1740], (255, 255, 255), 50, 3)
    d.text((90, 1690), "Message", font=F_TAG, fill=(150, 150, 150), anchor="lm")
    E(d, [930, 1640, 1030, 1740], (7, 94, 84), 3)
    return im


def style_fx(img, r, ln, t, sp):
    """Per-style graphics drawn over the scene (before captions)."""
    st = r.get("style", "classic"); d = ImageDraw.Draw(img)
    if st == "pov":
        R(d, [60, 290, 300, 400], (20, 20, 30), 24, 0)
        d.text((180, 345), "POV", font=font(find_font(), 80), fill=(255, 215, 0), anchor="mm")
        d.ellipse([W - 120, 310, W - 80, 350], fill=(230, 30, 40))      # REC dot
        d.text((W - 140, 330), "REC", font=F_TAG, fill="white", anchor="rm", stroke_width=3, stroke_fill="black")
    elif st == "news":
        d.rectangle([0, 1440, 330, 1508], fill=(220, 30, 50))
        d.text((165, 1474), "BREAKING", font=F_TAG, fill="white", anchor="mm")
        d.rectangle([330, 1440, W, 1508], fill=(255, 215, 0))
        d.text((360, 1474), "GHAR SAMACHAR LIVE", font=F_TAG, fill="black", anchor="lm")
        tick = r.get("ticker", "")
        d.rectangle([0, H - 84, W, H - 14], fill=(10, 14, 40))
        tw = F_TAG.getlength(tick) + 80
        x = W - (t * 180) % (tw + W)
        d.text((x, H - 49), tick + "   " + tick, font=F_TAG, fill="white", anchor="lm")
    elif st == "list" and ln.get("num"):
        E(d, [40, 300, 240, 500], (220, 30, 60), 10)
        d.text((140, 400), f"#{ln['num']}", font=font(find_font(), 100), fill="white", anchor="mm")
    elif st == "quiz" and ln.get("options"):
        y = 300
        for k, o in enumerate(ln["options"]):
            win = ln.get("reveal") == k
            lose = ln.get("reveal") is not None and not win
            col = (40, 170, 80) if win else ((120, 120, 130) if lose else (30, 40, 90))
            R(d, [70, y, W - 70, y + 88], col, 26, 6)
            d.text((110, y + 44), o, font=font(find_font(), 46), fill="white", anchor="lm")
            y += 100
        if ln.get("reveal") is None:
            n = max(0, 3 - int(max(0, t - sp["start"]) / max(0.6, (sp["end"] - sp["start"]) / 3)))
            if "3..." in ln["en"]:
                E(d, [W - 200, 700, W - 60, 840], (255, 215, 0), 8)
                d.text((W - 130, 770), str(max(1, n)), font=font(find_font(), 90), fill="black", anchor="mm")
    elif st == "shayari":
        for k in range(3):
            d.rectangle([20 + k * 12, 20 + k * 12, W - 20 - k * 12, H - 20 - k * 12], outline=(200, 150, 40), width=4)
    elif st == "split" and ln.get("label"):
        hua = ln["label"] == "HUA"
        txt = "HUA KYA" if hua else "SOCHA THA"
        col = (220, 40, 50) if hua else (40, 120, 220)
        R(d, [240, 290, 840, 420], col, 30, 8)
        d.text((540, 355), txt, font=font(find_font(), 84), fill="white", anchor="mm")
    elif st == "interview" and ln.get("label"):
        nm, role = ln["label"].split(" - ")
        R(d, [50, 1420, 700, 1520], (255, 255, 255), 16, 4)
        d.rectangle([50, 1420, 70, 1520], fill=TAGCOL[ln["spk"]])
        d.text((95, 1450), nm, font=font(find_font(), 44), fill="black", anchor="lm")
        d.text((95, 1495), role, font=font(FONT_B, 34), fill=(180, 30, 50), anchor="lm")
        d.ellipse([W - 150, 310, W - 110, 350], fill=(230, 30, 40))
        d.text((W - 170, 330), "INTERVIEW", font=F_TAG, fill="white", anchor="rm", stroke_width=3, stroke_fill="black")
    elif st == "timer" and ln.get("timer"):
        E(d, [W - 330, 290, W - 50, 570], (255, 255, 255), 12)
        d.rectangle([W - 210, 260, W - 170, 292], fill=OUTLINE)
        frac = min(1.0, max(0.0, int("".join(c for c in ln["timer"] if c.isdigit()) or 0) / 60))
        d.pieslice([W - 310, 310, W - 70, 550], -90, -90 + 360 * frac, fill=(255, 120, 120))
        d.text((W - 190, 430), ln["timer"], font=font(find_font(), 58), fill="black", anchor="mm", stroke_width=4, stroke_fill="white")
    elif st == "infomercial" and ln.get("sticker"):
        stk = Image.new("RGBA", (520, 520), (0, 0, 0, 0)); sd = ImageDraw.Draw(stk)
        pts = []
        for k in range(32):
            rr = 250 if k % 2 == 0 else 200
            a = math.radians(k * 360 / 32)
            pts.append((260 + rr * math.cos(a), 260 + rr * math.sin(a)))
        sd.polygon(pts, fill=(230, 30, 50), outline=(255, 255, 255))
        for k, wl in enumerate(wrap(ln["sticker"], font(find_font(), 56), 300)):
            sd.text((260, 220 + k * 70), wl, font=font(find_font(), 56), fill="white", anchor="mm")
        sc = 0.75 + 0.05 * math.sin(t * 8)
        stk = stk.rotate(12, resample=Image.BICUBIC).resize((int(520 * sc), int(520 * sc)))
        img.alpha_composite(stk, (W - stk.size[0] - 10, 430))
    elif st == "diary":
        pass
    elif st == "tutorial" and ln.get("step"):
        R(d, [40, 270, 300, 330], (20, 20, 30), 20, 0)
        d.text((170, 300), f"STEP {ln['step']}", font=font(find_font(), 44), fill=(255, 215, 0), anchor="mm")


def post_fx(img, r, ln, t):
    st = r.get("style", "classic")
    if st == "trailer":
        img = Image.blend(img, Image.new("RGBA", (W, H), (20, 10, 30, 255)), 0.28)
        d = ImageDraw.Draw(img)
        d.rectangle([0, 0, W, 280], fill="black"); d.rectangle([0, 1640, W, H], fill="black")
    elif st == "split" and ln.get("label") == "HUA":
        img = Image.blend(img, Image.new("RGBA", (W, H), (120, 20, 30, 255)), 0.12)
    return img



# ---------------------------------------------------------------- wall scene ("tutorial" format)
WX0, WY0, WX1, WY1 = 90, 330, 990, 1380
LAYER = {0: (178, 84, 56), 1: (168, 168, 160), 2: (244, 242, 236), 3: (250, 206, 70)}


def _bricks(d, box):
    x0, y0, x1, y1 = box
    d.rectangle(box, fill=(150, 150, 145))
    for r, y in enumerate(range(y0, y1, 56)):
        off = 0 if r % 2 == 0 else -60
        for x in range(x0 + off, x1, 120):
            d.rectangle([max(x0, x + 4), y + 4, min(x1, x + 116), min(y1, y + 52)], fill=(178, 84, 56))


def render_wall(wl, prev, t, sp):
    im = Image.new("RGBA", (W, H), (232, 224, 210, 255)); d = ImageDraw.Draw(im)
    d.rectangle([0, GROUND - 120, W, H], fill=(178, 118, 74))
    for y in range(GROUND - 120, H, 70):
        d.line([(0, y), (W, y)], fill=(160, 104, 64), width=4)
    box = [WX0, WY0, WX1, WY1]
    st, pst = wl["stage"], (prev or {}).get("stage", wl["stage"])
    prog = min(1.0, max(0.0, (t - sp["start"] + 0.1) / max(0.8, (sp["end"] - sp["start"]) * 0.8)))
    # base layer = previous stage, new stage wipes in left->right
    def face(stage, clip_x=None):
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
        if stage == 0:
            _bricks(ld, box)
        else:
            ld.rectangle(box, fill=LAYER[stage])
            if stage == 1:
                for k in range(40):
                    x = WX0 + (k * 137) % (WX1 - WX0); y = WY0 + (k * 211) % (WY1 - WY0)
                    ld.ellipse([x, y, x + 10, y + 6], fill=(150, 150, 142))
        if clip_x is not None:
            m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rectangle([0, 0, clip_x, H], fill=255)
            layer.putalpha(Image.composite(layer.getchannel("A"), Image.new("L", (W, H), 0), m))
        im.alpha_composite(layer)
    if st > pst:
        nst = st - pst                      # one wipe per layer
        k = min(nst - 1, int(prog * nst))
        sub = prog * nst - k if prog < 1 else 1.0
        face(pst + k)
        cx = int(WX0 + (WX1 - WX0) * sub)
        face(pst + k + 1, cx)
        st_draw = pst + k + 1
        if prog < 1:  # roller / trowel at the wipe edge
            R(d, [cx - 30, WY0 + 380, cx + 30, WY0 + 640], LAYER[st_draw], 18, 6)
            d.line([(cx, WY0 + 640), (cx, WY0 + 820)], fill=OUTLINE, width=12)
    else:
        face(st)
    d.rectangle(box, outline=OUTLINE, width=8)
    # cutaway corner showing the layers
    cx0 = WX1 - 170
    for k, col in enumerate([(178, 84, 56), (168, 168, 160), (244, 242, 236), (250, 206, 70)]):
        if k <= (st_draw if st > pst else st):
            d.rectangle([cx0 + k * 40, WY0 + 20, cx0 + k * 40 + 40, WY0 + 260], fill=col, outline=OUTLINE, width=3)
    lbl = ["EENT", "PLASTER", "PUTTY", "PAINT"]
    d.text((cx0 + 80, WY0 + 290), lbl[st_draw if st > pst else st], font=font(FONT_B, 34), fill=OUTLINE, anchor="mm")
    pop = min(1.0, (t - sp["start"] + 0.15) / 0.3)
    # switchboard
    sx, sy = (260, 820) if wl["switch"] == "A" else (720, 980)
    R(d, [sx, sy, sx + 150, sy + 110], (255, 255, 255), 10, 5)
    for k in range(3):
        d.rectangle([sx + 20 + k * 42, sy + 30, sx + 48 + k * 42, sy + 80], fill=(200, 200, 205), outline=OUTLINE, width=2)
    # holes (exposed bricks with jagged edge)
    spots = [(250, 790, 440, 960), (480, 560, 640, 700)]
    for k in range(wl["holes"]):
        x0, y0, x1, y1 = spots[k]
        new = k >= (prev or {}).get("holes", 0)
        sc = pop if new else 1.0
        cxh, cyh = (x0 + x1) / 2, (y0 + y1) / 2
        pts = []
        for a in range(0, 360, 30):
            rr = (1 + 0.18 * math.sin(a * 7)) * sc
            pts.append((cxh + (x1 - x0) / 2 * rr * math.cos(math.radians(a)), cyh + (y1 - y0) / 2 * rr * math.sin(math.radians(a))))
        d.polygon(pts, fill=(120, 60, 40), outline=OUTLINE)
        for j in range(3):
            d.line([(cxh - 60 * sc, cyh - 30 + j * 30), (cxh + 60 * sc, cyh - 30 + j * 30)], fill=(90, 45, 30), width=4)
        if not wl["shine"]:  # bad patch rim
            d.line(pts + [pts[0]], fill=(230, 220, 200), width=6)
    if wl["cable"]:
        d.line([(560, 700), (560, 1300), (980, 1300)], fill=(30, 30, 30), width=10)
        R(d, [900, 1230, 980, 1290], (40, 40, 50), 8, 4)
        d.ellipse([915, 1245, 925, 1255], fill=(80, 255, 80))
    # nails + small frames
    n = wl["nails"]
    if n:
        shown = n if (prev or {}).get("nails", 0) >= n else max(1, int(n * min(1, (t - sp["start"] + 0.2) / 2.0)))
        for k in range(shown):
            x = 160 + (k % 5) * 160 + (k // 5) * 30; y = 420 + (k // 5) * 150
            d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(90, 90, 95))
            if k % 2 == 0:
                R(d, [x - 45, y + 10, x + 45, y + 100], (200, 130, 60), 6, 4)
                d.rectangle([x - 32, y + 22, x + 32, y + 88], fill=(250, 230, 190))
    if wl["seep"]:
        st_l = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(st_l)
        sd.ellipse([300, WY0 - 120, 900, WY0 + 380], fill=(140, 100, 50, 150))
        sd.rectangle([520, WY0, 680, WY0 + 650], fill=(140, 100, 50, 110))
        st_l = st_l.filter(ImageFilter.GaussianBlur(30))
        m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rectangle(box, fill=255)
        st_l.putalpha(Image.composite(st_l.getchannel("A"), Image.new("L", (W, H), 0), m))
        im.alpha_composite(st_l)
        d = ImageDraw.Draw(im)
        for k in range(14):
            x = 330 + (k * 97) % 540; y = WY0 + 40 + (k * 53) % 300
            r_ = 10 + (k % 4) * 6
            d.ellipse([x - r_, y - r_, x + r_, y + r_], fill=(250, 215, 110), outline=(160, 120, 50), width=3)
    if wl["cal"]:
        R(d, [340, WY0 - 10, 860, WY0 + 560], (255, 255, 255), 12, 8)
        d.rectangle([340, WY0 - 10, 860, WY0 + 110], fill=(220, 30, 60))
        d.text((600, WY0 + 50), "2027", font=font(find_font(), 80), fill="white", anchor="mm")
        for r_ in range(5):
            for c in range(7):
                d.rectangle([370 + c * 68, WY0 + 150 + r_ * 75, 420 + c * 68, WY0 + 205 + r_ * 75], outline=(180, 180, 180), width=3)
        d.ellipse([590, WY0 - 30, 610, WY0 - 10], fill=(90, 90, 95))
    if wl["shine"]:
        for k in range(8):
            a = t * 3 + k
            x = WX0 + 80 + (k * 113) % (WX1 - WX0 - 160); y = WY0 + 80 + (k * 197) % (WY1 - WY0 - 160)
            r_ = 18 + 10 * math.sin(a)
            d.line([(x - r_, y), (x + r_, y)], fill="white", width=6); d.line([(x, y - r_), (x, y + r_)], fill="white", width=6)
    return im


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


def overlays(img, title, spk, text, prog, style="classic"):
    d = ImageDraw.Draw(img)
    # brand pill
    bw = F_BRAND.getlength(BRAND) + 80
    d.rounded_rectangle([(W - bw) / 2, 70, (W + bw) / 2, 150], 40, fill=(220, 30, 60))
    d.text((W / 2, 110), BRAND, font=F_BRAND, fill="white", anchor="mm")
    tw = F_TITLE.getlength(title) + 70
    d.rounded_rectangle([(W - tw) / 2, 170, (W + tw) / 2, 250], 22, fill=(20, 20, 30, 220))
    d.text((W / 2, 210), title, font=F_TITLE, fill=(255, 215, 0), anchor="mm")
    if style == "chat":
        d.rectangle([0, H - 14, int(W * prog), H], fill=(220, 30, 60))
        return
    if style == "trailer":
        fnt = font(find_font(), 66)
        for k, ln_ in enumerate(wrap(text, fnt, W - 120)[:3]):
            d.text((W / 2, 1700 + k * 76), ln_, font=fnt, fill=(255, 225, 150), anchor="mm")
        if spk != "narrator":
            d.text((W / 2, 1655), NAMES[spk].upper(), font=F_TAG, fill=TAGCOL[spk], anchor="mm")
        d.rectangle([0, H - 14, int(W * prog), H], fill=(220, 30, 60))
        return
    fnt = F_CAP
    box, fg, stroke = (15, 15, 22, 225), "white", 3
    if style == "shayari":
        fnt = font(SERIF_I if spk == "dadi" else SERIF, 58); box, fg = (110, 20, 40, 235), (255, 225, 140)
    elif style == "diary":
        fnt = font(SERIF_I, 60); box, fg, stroke = (255, 250, 200, 245), (30, 60, 160), 0
    lines = wrap(text, fnt, W - 160)
    lh = 78; bh = len(lines) * lh + 60
    top = 1560
    d.rounded_rectangle([50, top, W - 50, top + bh], 34, fill=box,
                        outline=(200, 150, 40) if style == "shayari" else None, width=6)
    tag = NAMES[spk]; tgw = F_TAG.getlength(tag) + 60
    d.rounded_rectangle([80, top - 34, 80 + tgw, top + 30], 30, fill=TAGCOL[spk])
    d.text((80 + tgw / 2, top - 2), tag, font=F_TAG, fill="black" if spk == "narrator" else "white", anchor="mm")
    for k, ln in enumerate(lines):
        d.text((W / 2, top + 45 + k * lh + lh / 2), ln, font=fnt, fill=fg, anchor="mm",
               stroke_width=stroke, stroke_fill="black")
    if spk == "narrator" and style not in ("news", "pov", "quiz", "timer", "infomercial", "diary", "tutorial"):  # mic badge
        E(d, [W - 190, 300, W - 70, 420], (255, 196, 0), 6)
        R(d, [W - 147, 320, W - 113, 380], (40, 30, 30), 16, 3)
        d.arc([W - 160, 345, W - 100, 395], 0, 180, fill=(40, 30, 30), width=6)
        d.line([(W - 130, 395), (W - 130, 408)], fill=(40, 30, 30), width=6)
    d.rectangle([0, H - 14, int(W * prog), H], fill=(220, 30, 60))


def overlays_trailer(img, spk, text, prog, show_caption):
    d = ImageDraw.Draw(img)
    if show_caption:
        fnt = font(find_font(), 56)
        if spk != "narrator":
            d.text((W / 2, 1675), NAMES[spk].upper(), font=F_TAG, fill=TAGCOL[spk], anchor="mm")
        for k, wl in enumerate(wrap(text, fnt, W - 100)[:3]):
            d.text((W / 2, 1735 + k * 64), wl, font=fnt, fill=(255, 225, 150), anchor="mm")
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


def main(slug, preview=None):
    r = REELS[slug]; d_ = reel_dir(slug); w = os.path.join(d_, "work")
    tm = json.load(open(os.path.join(w, "timings.json")))
    total = tm["total"]; nfr = int(math.ceil(total * FPS))
    env = envelope(os.path.join(w, "vo.wav"), total)
    bgs = {"home": bg_home(), "newyear": bg_home("newyear"), "gali_fog": bg_gali(), "door_fog": bg_door(),
           "news": bg_news(), "promo": bg_promo(), "diary": bg_diary()}
    lines = r["lines"]; spans = tm["lines"]
    silent = os.path.join(w, "silent.mp4")
    if preview is not None:
        class _N:
            def write(self, b): pass
            def close(self): pass
        class _P:
            stdin = _N()
            def wait(self): pass
        ff = _P()
    else:
      ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                           "-pix_fmt", "yuv420p", silent], stdin=subprocess.PIPE)
    for f in (range(nfr) if preview is None else [min(nfr - 1, int((s_["start"] + s_["end"]) / 2 * FPS)) for s_ in tm["lines"]]):
        t = f / FPS
        idx = 0
        for k, sp in enumerate(spans):
            if t >= sp["start"] - 0.15:
                idx = k
        ln, sp = lines[idx], spans[idx]
        speaking = sp["start"] <= t <= sp["end"]
        st = r.get("style", "classic")
        if ln["scene"] == "chat":
            img = render_chat(lines, spans, idx, t)
        elif st == "trailer" and not ln["cast"]:
            img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
            fnt = font(find_font(), 96)
            a = min(1.0, max(0.0, (t - sp["start"] + 0.15) / 0.5))
            dd = ImageDraw.Draw(img)
            for k, wl in enumerate(wrap(ln["en"], fnt, W - 160)):
                dd.text((W / 2, 860 + k * 120), wl, font=fnt, fill=(int(255 * a), int(215 * a), int(120 * a)), anchor="mm")
        else:
            if ln["scene"] == "wall":
                img = render_wall(ln["wall"], lines[idx - 1].get("wall") if idx else None, t, sp)
            else:
                img = bgs[ln["scene"]].copy()
            cast = ln["cast"]; props = ln.get("props", {}); shake = ln.get("shake", [])
            solo = ln.get("solo")
            order = sorted(range(len(cast)), key=lambda k: cast[k] in props)  # prop holders on top
            for k in order:
                who = cast[k]
                talk = speaking and who == ln["spk"]
                mouth = float(env[f]) if talk else 0.0
                blink = ((f + k * 37) % 90) < 3
                if solo:
                    mult = 1.45 if who != "bunty" else 1.7
                    draw_char(img, who, 540, mouth, blink, t * 2 + k, props.get(who), talk, mult=mult, ground=GROUND + 330)
                elif ln["scene"] == "wall":
                    xs = {1: [880], 2: [150, 930], 3: [140, 540, 940], 4: [120, 380, 700, 960]}[len(cast)]
                    draw_char(img, who, xs[k], mouth, blink, t * 2 + k, props.get(who), talk, mult=0.62)
                else:
                    draw_char(img, who, POS[len(cast)][k], mouth, blink, t * 2 + k, props.get(who), talk,
                              shake=who in shake)
            if "fog" in ln["scene"]:
                img.alpha_composite(fog_layer(t, 1.0 if ln["scene"] == "gali_fog" else 0.6))
            # zoom 1.0 -> 1.04 within each line for motion
            z = 1 + 0.04 * min(1, max(0, (t - sp["start"]) / max(0.5, sp["end"] - sp["start"] + 0.3)))
            if st == "pov":   # handheld wobble
                z = 1.05
            if z > 1.001:
                cw, ch = int(W / z), int(H / z)
                ox = int(math.sin(t * 2.1) * 18) if st == "pov" else 0
                oy = int(math.cos(t * 1.7) * 14) if st == "pov" else 0
                img = img.crop(((W - cw) // 2 + ox, (H - ch) // 3 + oy, (W - cw) // 2 + cw + ox, (H - ch) // 3 + ch + oy)).resize((W, H), Image.BILINEAR)
            style_fx(img, r, ln, t, sp)
        img = post_fx(img, r, ln, t)
        if st == "trailer":
            ImageDraw.Draw(img).text((W / 2, 140), r["title"].rsplit(" ", 1)[0].upper(), font=F_TITLE, fill=(255, 215, 0), anchor="mm")
            ImageDraw.Draw(img).text((W / 2, 220), BRAND, font=F_TAG, fill=(220, 30, 60), anchor="mm")
            overlays_tr = True
        if st == "trailer":
            overlays_trailer(img, ln["spk"], ln["en"], (f + 1) / nfr, bool(ln["cast"]))
        else:
            overlays(img, r["title"].rsplit(" ", 1)[0], ln["spk"], ln["en"], (f + 1) / nfr, st)
        if preview is not None:
            preview.append(img.convert("RGB").resize((270, 480)))
        ff.stdin.write(img.convert("RGB").tobytes())
    ff.stdin.close(); ff.wait()
    if preview is not None:
        return preview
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
