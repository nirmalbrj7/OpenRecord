"""Generate OpenRecord PNG icons and store artwork from the original mark."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
INK, CREAM, TEAL = "#112534", "#f2fbfc", "#66d6d5"

def icon(size):
    source = Image.new("RGBA", (1024, 1024))
    d = ImageDraw.Draw(source)
    d.rounded_rectangle((24, 24, 1000, 1000), radius=210, fill=INK)
    d.rounded_rectangle((201, 275, 823, 719), radius=97, width=46, outline=CREAM)
    d.ellipse((428, 413, 596, 581), fill=TEAL)
    return source.resize((size, size), Image.Resampling.LANCZOS)

for size in [16, 32, 48, 128]:
    icon(size).save(ROOT / f"extension/icons/icon{size}.png")
icon(300).save(ROOT / "docs/assets/logo-300.png")

n = 3
promo = Image.new("RGB", (440*n, 280*n), INK)
d = ImageDraw.Draw(promo)
mark = icon(80*n)
promo.paste(mark, (28*n, 39*n), mark)
font = "/usr/share/fonts/truetype/dejavu/DejaVuSans"
d.text((30*n, 130*n), "OpenRecord", fill=CREAM, font=ImageFont.truetype(font + "-Bold.ttf", 39*n))
d.text((32*n, 188*n), "Local screen recording", fill=TEAL, font=ImageFont.truetype(font + ".ttf", 20*n))
promo.resize((440, 280), Image.Resampling.LANCZOS).save(ROOT / "docs/assets/promo-440x280.png")
