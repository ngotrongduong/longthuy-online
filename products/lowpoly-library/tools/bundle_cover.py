"""Makes the 1:1 cover of a bundle from the covers of its packs: a grid of pack covers with a title band.

python bundle_cover.py <out id> "<title line>" "<sub line>" <pack id> <pack id> ...
Reads _ready/packs/<pack id>_cover.png, writes _ready/packs/<out id>_cover.png (1024 x 1024).
"""
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PACKS = ROOT / "_ready" / "packs"
out_id, title, sub, *ids = sys.argv[1:]
W = 1024
BAND = 190
cols = math.ceil(math.sqrt(len(ids)))
rows = math.ceil(len(ids) / cols)
cell = min(W // cols, (W - BAND) // rows)
img = Image.new("RGB", (W, W), (40, 46, 60))
x0 = (W - cols * cell) // 2
y0 = BAND + (W - BAND - rows * cell) // 2
for n, pid in enumerate(ids):
    pic = Image.open(PACKS / f"{pid}_cover.png").convert("RGB").resize((cell - 6, cell - 6), Image.LANCZOS)
    img.paste(pic, (x0 + (n % cols) * cell + 3, y0 + (n // cols) * cell + 3))
draw = ImageDraw.Draw(img)


def font(size):
    for name in ("arialbd.ttf", "seguisb.ttf", "arial.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


for text, size, y, colour in ((title, 84, 20, (255, 214, 90)), (sub, 44, 122, (255, 255, 255))):
    f = font(size)
    w = draw.textlength(text, font=f)
    draw.text(((W - w) / 2, y), text, font=f, fill=colour, stroke_width=3, stroke_fill=(0, 0, 0))
if len(ids) < cols * rows:   # the first empty cell says how many packs are inside
    cx, cy = x0 + (len(ids) % cols) * cell + cell / 2, y0 + (len(ids) // cols) * cell + cell / 2
    for text, size, dy in ((f"{len(ids)} PACKS", 40, -26), ("IN ONE", 40, 26)):
        f = font(size)
        draw.text((cx - draw.textlength(text, font=f) / 2, cy + dy - size / 2), text, font=f, fill=(255, 214, 90),
                  stroke_width=2, stroke_fill=(0, 0, 0))
img.save(PACKS / f"{out_id}_cover.png")
print("COVER", PACKS / f"{out_id}_cover.png", len(ids), "packs", cols, "x", rows)
