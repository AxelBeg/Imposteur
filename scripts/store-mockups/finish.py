# Play refuse la transparence : PNG 24 bits. Copie dans assets/store/screenshots/,
# puis une planche pour relire toutes les images d'un coup.
from pathlib import Path
from PIL import Image

out = Path("out")
dest = Path("../../assets/store/screenshots")
rows = []
for lang in ("fr", "en"):
    (dest / lang).mkdir(parents=True, exist_ok=True)
    files = sorted((out / lang).glob("*.png"))
    for p in files:
        im = Image.open(p).convert("RGB")
        im.save(p, optimize=True)
        im.save(dest / lang / p.name, optimize=True)
        print(dest / lang / p.name, im.mode, im.size, f"{p.stat().st_size / 1e6:.2f} Mo")
    rows.append(files)

w, h = 360, 640
cols = max(len(r) for r in rows)
sheet = Image.new("RGB", (cols * (w + 10) + 10, len(rows) * (h + 10) + 10), (230, 230, 236))
for y, files in enumerate(rows):
    for x, p in enumerate(files):
        sheet.paste(Image.open(p).resize((w, h), Image.LANCZOS), (10 + x * (w + 10), 10 + y * (h + 10)))
sheet.save(out / "planche.png")
print(out / "planche.png")
