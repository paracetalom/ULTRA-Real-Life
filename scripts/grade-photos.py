"""Crop and colour-grade the client's phone photos into one warm, low-key 'studio' look.
Run: python3 scripts/grade-photos.py   (reads public/catalogue/img, writes src/assets/photos/*.webp)
Swap in better photos later by changing SOURCES; keep the same output names."""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter
import numpy as np

SRC = Path("public/catalogue/img"); OUT = Path("src/assets/photos"); OUT.mkdir(parents=True, exist_ok=True)
# name: (file, crop box as fractions l,t,r,b, light centre x,y, darkness 0..1)
SOURCES = {
    "pulp-hand":    ("premium-grade.jpg", (0.0, 0.18, 0.62, 1.0), (0.42, 0.45), 0.62),
    # client photos (Dec 2026), sources kept in photos-src/
    "hero-pods":    ("../../../photos-src/carton-long-pods.png", (0.17, 0.40, 0.93, 0.84), (0.55, 0.35), 0.75),
    "pods-long":    ("../../../photos-src/carton-long-pods.png", (0.10, 0.20, 0.93, 0.86), (0.5, 0.45), 0.55),
    "pods-b-carton":("../../../photos-src/carton-small-pods.png", (0.05, 0.12, 0.97, 0.84), (0.5, 0.4), 0.55),
    "cartons-open": ("../../../photos-src/cartons-open.png", (0.0, 0.13, 1.0, 0.875), (0.5, 0.45), 0.55),
    "pallets":      ("../../../photos-src/pallets.png", (0.0, 0.29, 1.0, 0.93), (0.5, 0.45), 0.5),
    "reefer":       ("../../../photos-src/reefer-loading.png", (0.0, 0.208, 0.64, 0.933), (0.35, 0.45), 0.55),
    "tree":         ("tree-khanti.jpg", (0.0, 0.0, 1.0, 1.0), (0.55, 0.25), 0.45),
    "tree-tall":    ("tree-sri.jpg", (0.0, 0.0, 1.0, 1.0), (0.5, 0.2), 0.50),
}

def grade(img, light, dark):
    img = ImageEnhance.Color(img).enhance(1.05)
    a = np.asarray(img).astype(np.float32) / 255
    # warm split-tone: shadows toward deep earth, highlights toward ivory-gold
    lum = a @ np.array([0.299, 0.587, 0.114], np.float32)
    sh = np.array([0.13, 0.08, 0.05], np.float32); hi = np.array([1.0, 0.82, 0.60], np.float32)
    toned = sh + (hi - sh) * lum[..., None]
    a = a * 0.5 + toned * 0.5
    # S-curve contrast
    a = np.clip((a - 0.5) * 1.18 + 0.5, 0, 1)
    # directional light falloff (pool of light, deep shadow edges)
    h, w = lum.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((xx / w - light[0]) * 1.1) ** 2 + ((yy / h - light[1]) * 1.3) ** 2)
    fall = np.clip(1 - dark * np.clip(d - 0.12, 0, 1) ** 1.25 * 1.6, 0.06, 1)
    a = a * fall[..., None]
    return Image.fromarray((a * 255).astype(np.uint8))

for name, (f, (l, t, r, b), light, dark) in SOURCES.items():
    im = Image.open(SRC / f).convert("RGB")
    W, H = im.size
    im = im.crop((int(l * W), int(t * H), int(r * W), int(b * H)))
    im = grade(im, light, dark).filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    im.save(OUT / f"{name}.webp", quality=84, method=5)
    print(name, im.size)
