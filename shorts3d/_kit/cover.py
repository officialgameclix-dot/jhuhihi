"""cover.py <short> <time_s> <LINE1> <LINE2> -> <short>/out/cover.jpg (1080x1920)"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
s, t, l1, l2 = sys.argv[1], float(sys.argv[2]), sys.argv[3], sys.argv[4]
im = Image.open(f'{s}/frames/f_{int(t*24)+1:04d}.png').convert('RGB').resize((1080, 1920), Image.LANCZOS)
im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.15)).enhance(1.08)
ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
for y in range(560): od.line([(0, y), (1080, y)], fill=(0, 0, 0, int(150 * (1 - y / 560) ** 0.7)))
im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB'); d = ImageDraw.Draw(im)
def line(txt, y, col):
    size = 130
    while True:
        f = ImageFont.truetype('_kit/fonts/Montserrat-Black.ttf', size)
        w = d.textlength(txt, font=f)
        if w <= 980: break
        size -= 4
    d.text(((1080 - w) / 2, y), txt, font=f, fill=col, stroke_width=9, stroke_fill='black')
line(l1, 150, 'white'); line(l2, 310, (255, 229, 0))
im.save(f'{s}/out/cover.jpg', quality=92)
