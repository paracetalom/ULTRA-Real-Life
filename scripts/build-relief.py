"""Builds the relief maps that let the website relight the photos (web/src/lib/relight.ts).

For each photo: R, G = surface normal, B = height. The relief is estimated from the photo itself:
bright, rounded areas stand up and the dark gaps between pods sink. A cut-out, when there is one, lifts the
whole subject off the table so that it can cast a shadow.

Run again whenever a photo in web/src/assets/photos changes:  python scripts/build-relief.py
Needs Python, Pillow and numpy.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

PHOTOS = Path(__file__).resolve().parent.parent / "web/src/assets/photos"
OUT = PHOTOS.parent / "relief"
# photo, cut-out with alpha (or None), output width
JOBS = [
    ("hero-studio", "hero-studio-fg", 1100),
    ("pods-long", None, 520),
    ("pod-opened", None, 500),
    ("pods-b-carton", None, 620),
    ("cartons-open", None, 560),
]


def blur(a, sigma):
    """Gaussian blur through the FFT, with mirrored edges."""
    p = int(sigma * 3) + 1
    b = np.pad(a, p, mode="reflect") if p < min(a.shape) else np.pad(a, p, mode="edge")
    fy = np.fft.fftfreq(b.shape[0])[:, None]
    fx = np.fft.rfftfreq(b.shape[1])[None, :]
    g = np.exp(-2 * (np.pi * sigma) ** 2 * (fx**2 + fy**2))
    return np.fft.irfft2(np.fft.rfft2(b) * g, b.shape)[p:-p, p:-p]


def norm(a):
    lo, hi = np.percentile(a, [1, 99])
    return np.clip((a - lo) / (hi - lo), 0, 1)


def relief(name, cutout, width):
    im = Image.open(PHOTOS / f"{name}.webp").convert("RGB")
    size = (width, round(im.height * width / im.width))
    lum = np.asarray(im.resize(size, Image.LANCZOS).convert("L"), dtype=np.float64) / 255
    lum = np.sqrt(lum)
    u = size[1] / 100  # scales below are in percent of the photo height

    # rounded forms (several sizes) plus a little shell texture
    form = sum(w * (blur(lum, s * u) - blur(lum, 14 * u)) for s, w in [(1.2, 0.5), (2.6, 1.0), (5, 1.0)])
    grain = blur(lum, 0.22 * u) - blur(lum, 1.0 * u)
    height = norm(form)
    if cutout:
        a = np.asarray(Image.open(PHOTOS / f"{cutout}.webp").convert("RGBA").resize(size, Image.LANCZOS), dtype=np.float64)[..., 3] / 255
        # the cut-out is loose and includes the dark table: keep only what has colour (shell, pulp, leaves)
        c = np.asarray(im.resize(size, Image.LANCZOS), dtype=np.float64) / 255
        colour = blur(c.max(axis=2) - c.min(axis=2), 0.3 * u) > 0.165
        colour &= (blur(lum, 0.3 * u) > 0.47) | (c[..., 1] > c[..., 0])
        grown = blur(colour.astype(float), 2.5 * u) > 0.2
        closed = colour | (blur(grown.astype(float), 2.5 * u) > 0.8)
        # gaps that are enclosed by the pile belong to it
        room = Image.fromarray((np.pad(closed, 1) * 255).astype(np.uint8)).copy()
        ImageDraw.floodfill(room, (0, 0), 128)
        solid = (np.asarray(room)[1:-1, 1:-1] != 128).astype(float)
        a = a * np.clip(blur(solid, 0.8 * u), 0, 1)
        dome = np.sqrt(np.clip(blur(a, 5 * u) * 2 - 1, 0, 1)) * a
        solid = blur(a, 0.4 * u)
        height = solid * (0.25 + 0.4 * dome + 0.35 * height)
    surface = blur(height, 0.5 * u) * 9 * u + grain * 4.5 * u * (1 if not cutout else 0.35 + 0.65 * solid)
    gy, gx = np.gradient(surface)
    n = np.dstack([-gx, -gy, np.ones_like(gx)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    rgb = np.dstack([n[..., 0] * 0.5 + 0.5, n[..., 1] * 0.5 + 0.5, height])
    out = OUT / f"{name}.webp"
    Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8)).save(out, quality=88, method=6)
    print(out.name, size, f"{out.stat().st_size / 1024:.0f} KB")


OUT.mkdir(exist_ok=True)
for job in JOBS:
    relief(*job)
