#!/usr/bin/env python3
"""Malar's Makeover Studio - photo finishing + butterfly watermark.

Raw image(s) in -> clean, lightly retouched, watermarked image(s) out.
Resolution is never reduced. Originals are never modified.

Usage:
  python3 brand_photo.py INPUT [INPUT ...] [-o OUTDIR] [options]
  INPUT may be image files or folders.

Options:
  --logo mark          mark (butterfly only) | horizontal (butterfly + MALAR'S wordmark)
  --opacity N          watermark opacity 0-1  (default 0.50 mark / 0.88 horizontal)
  --width N            logo width as fraction of image (default 0.105 mark / 0.42 horizontal)
  --margin 0.045       edge margin as fraction of width   default 0.045
  --position br        preferred corner: br|bl|tr|tl|bc    default br
  --fixed-position     never auto-move the mark (default: auto-avoid the subject)
  --variant auto       auto | light | dark                default auto
  --enhance light      none | light | medium               default light
  --no-sparkle-removal keep the AI-tool corner sparkle (default: remove if found)
  --jpeg               also write a web JPEG (quality 95, sRGB)
  --suffix _branded    output file suffix

Needs: Pillow, numpy. Optional: opencv-python (better sparkle removal).
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageFilter, ImageOps

try:
    import cv2
except Exception:  # opencv is optional
    cv2 = None

HERE = os.path.dirname(os.path.abspath(__file__))
# brand standard per logo type: (width fraction, opacity, soft-shadow strength)
DEFAULTS = {"mark": (0.105, 0.50, 0.0), "horizontal": (0.42, 0.88, 0.50)}
CLEAN = 4.0   # max edge energy under the logo for a spot to count as clean
RES = os.path.join(HERE, "..", "resources")
EXTS = {".png", ".jpg", ".jpeg", ".webp", ".tif", ".tiff", ".bmp"}


# --------------------------------------------------------------------------
# 1. Remove the visible AI-generator sparkle (bottom-right corner), if present
# --------------------------------------------------------------------------
def remove_corner_sparkle(rgb):
    """rgb: HxWx3 uint8. Returns (rgb, found_bool)."""
    h, w = rgb.shape[:2]
    x0, y0 = int(w * 0.86), int(h * 0.90)          # search only the corner
    reg = rgb[y0:, x0:].astype(np.int16)
    lum = reg.mean(axis=2)
    sat = reg.max(axis=2) - reg.min(axis=2)
    bg = np.median(lum)
    cand = ((lum > bg + 10) & (sat < 28)).astype(np.uint8)  # pale grey, unsaturated
    if cand.sum() < 20:
        return rgb, False

    if cv2 is not None:
        n, lab, stats, _ = cv2.connectedComponentsWithStats(cand, connectivity=8)
        keep = np.zeros_like(cand)
        for i in range(1, n):
            x, y, cw, ch, area = stats[i]
            # sparkle: small, roughly square, compact
            if 0.01 * w <= cw <= 0.06 * w and 0.01 * w <= ch <= 0.06 * w \
                    and 0.6 <= cw / max(ch, 1) <= 1.6 and area >= 40:
                keep[lab == i] = 1
        if keep.sum() == 0:
            return rgb, False
        keep = cv2.dilate(keep * 255, np.ones((5, 5), np.uint8), iterations=2)
        mask = np.zeros((h, w), np.uint8)
        mask[y0:, x0:] = keep
        bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
        out = cv2.inpaint(bgr, mask, 5, cv2.INPAINT_TELEA)
        return cv2.cvtColor(out, cv2.COLOR_BGR2RGB), True

    # fallback without opencv: fill the blob's bounding box with the local median
    ys, xs = np.where(cand)
    bx0, bx1, by0, by1 = xs.min(), xs.max(), ys.min(), ys.max()
    if (bx1 - bx0) > 0.07 * w or (by1 - by0) > 0.07 * w:
        return rgb, False
    pad = 6
    out = rgb.copy()
    ya, yb = y0 + max(by0 - pad, 0), y0 + by1 + pad
    xa, xb = x0 + max(bx0 - pad, 0), x0 + bx1 + pad
    ring = np.concatenate([rgb[ya - 4:ya, xa:xb].reshape(-1, 3),
                           rgb[yb:yb + 4, xa:xb].reshape(-1, 3)])
    out[ya:yb, xa:xb] = np.median(ring, axis=0).astype(np.uint8)
    return out, True


# --------------------------------------------------------------------------
# 2. Light, colour-safe finishing
# --------------------------------------------------------------------------
def enhance(img, level):
    if level == "none":
        return img
    clip, sharp = {"light": (0.15, 45), "medium": (0.3, 70)}[level]
    arr = np.asarray(img).astype(np.float32)
    lum = arr.mean(axis=2)
    lo, hi = np.percentile(lum, clip), np.percentile(lum, 100 - clip)
    if hi - lo > 1:
        # stretch on luminance only (same gain for all channels -> no colour cast)
        arr = (arr - lo) * (255.0 / (hi - lo))
    out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    return out.filter(ImageFilter.UnsharpMask(radius=1.4, percent=sharp, threshold=3))


# --------------------------------------------------------------------------
# 3. Watermark
# --------------------------------------------------------------------------
def pick_variant(img, box):
    """light (cream) mark on dark areas, dark (maroon) mark on light areas."""
    lum = np.asarray(img.crop(box).convert("L")).mean()
    return "light" if lum < 140 else "dark"


def _geometry(W, H, ratio, pos, width, margin):
    mw = int(W * width)
    mh = int(mw * ratio)
    m_ = int(W * margin)
    xy = {"br": (W - mw - m_, H - mh - m_), "bl": (m_, H - mh - m_),
          "tr": (W - mw - m_, m_), "tl": (m_, m_),
          "bc": ((W - mw) // 2, H - mh - m_)}[pos]
    return mw, mh, xy


_SCORE_CACHE = {}


def _scoring_view(img):
    """Downscaled copy (max 1200px) so edge scores are the same at any resolution."""
    key = (id(img), img.size)
    if _SCORE_CACHE.get("key") != key:
        k = min(1.0, 1200.0 / max(img.size))
        small = img.convert("L")
        if k < 1.0:
            small = small.resize((max(1, round(img.width * k)), max(1, round(img.height * k))),
                                 Image.LANCZOS)
        _SCORE_CACHE.update(key=key, small=small, k=k)
    return _SCORE_CACHE["small"], _SCORE_CACHE["k"]


def _busyness(img, xy, mw, mh):
    """Edge energy around the logo footprint (+15% padding): std-dev of the image
    minus a blurred copy. Ignores smooth backdrop gradients/vignettes (~1-2);
    subject edges, hair, jewellery, fabric folds score 9+."""
    small, k = _scoring_view(img)
    W, H = small.size
    x, y, w, h = xy[0] * k, xy[1] * k, mw * k, mh * k
    pad = w * 0.15
    box = (int(max(x - pad, 0)), int(max(y - pad, 0)),
           int(min(x + w + pad, W)), int(min(y + h + pad, H)))
    g = small.crop(box)
    blur = g.filter(ImageFilter.GaussianBlur(max(2.0, w * 0.04)))
    d = np.asarray(g, dtype=np.float32) - np.asarray(blur, dtype=np.float32)
    return float(d.std())


def candidates(a):
    """Placement options in order of preference: (corner, margin factor, size factor)."""
    tries = [(a.position, 1.0, 1.0), (a.position, 0.5, 1.0), (a.position, 0.5, 0.8)]
    if not a.fixed_position:
        for alt in ("bl", "br", "bc", "tr", "tl"):
            if alt != a.position:
                tries += [(alt, 1.0, 1.0), (alt, 0.5, 0.8)]
    return tries


def _spot(img, ratio, a, cand):
    pos, mf, wf = cand
    W, H = img.size
    mw, mh, xy = _geometry(W, H, ratio, pos, a.width * wf, a.margin * mf)
    return pos, mw, mh, xy, _busyness(img, xy, mw, mh)


def choose_placement(img, ratio, a, forced=None):
    """Use the forced (batch-wide) spot if given; otherwise the first spot where
    the subject isn't in the way. Never covers the subject."""
    if forced is not None:
        return _spot(img, ratio, a, forced)
    best = None
    for cand in candidates(a):
        r = _spot(img, ratio, a, cand)
        if r[4] < CLEAN:
            return r
        if best is None or r[4] < best[4]:
            best = r
    return best


def place_mark(img, a, forced=None):
    probe = Image.open(os.path.join(RES, f"{a.logo}-light.png"))
    ratio = probe.height / probe.width
    pos, mw, mh, xy, busy = choose_placement(img, ratio, a, forced)
    variant = a.variant if a.variant != "auto" else \
        pick_variant(img, (xy[0], xy[1], xy[0] + mw, xy[1] + mh))
    mark = Image.open(os.path.join(RES, f"{a.logo}-{variant}.png")).convert("RGBA")
    mark = mark.resize((mw, mh), Image.LANCZOS)
    mark.putalpha(mark.getchannel("A").point(lambda v: int(v * a.opacity)))
    base = img.convert("RGBA")
    if a.shadow > 0:
        # faint soft shadow lifts thin letters off the photo without looking like a drop-shadow
        r = max(1.5, mw * 0.006)
        sh_a = mark.getchannel("A").point(lambda v: int(v * a.shadow / max(a.opacity, 0.01)))
        shadow = Image.new("RGBA", mark.size, (0, 0, 0, 0))
        shadow.putalpha(sh_a.filter(ImageFilter.GaussianBlur(r)))
        base.alpha_composite(shadow, (xy[0] + int(r * 0.5), xy[1] + int(r * 0.7)))
    base.alpha_composite(mark, xy)
    return base.convert("RGB"), variant, pos, busy


def prepare(f, a):
    img = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    notes = []
    if not a.no_sparkle_removal:
        arr, found = remove_corner_sparkle(np.asarray(img))
        img = Image.fromarray(arr)
        notes.append("sparkle removed" if found else "no sparkle found")
    img = enhance(img, a.enhance)
    notes.append(f"enhance={a.enhance}")
    return img, notes


def common_spot(files, a):
    """For a set of photos, find ONE placement that is clean in every image, so the
    whole set carries the mark in the same place. Returns None if there isn't one."""
    probe = Image.open(os.path.join(RES, f"{a.logo}-light.png"))
    ratio = probe.height / probe.width
    cands = candidates(a)
    worst = [0.0] * len(cands)
    for f in files:
        img, _ = prepare(f, a)
        for i, c in enumerate(cands):
            worst[i] = max(worst[i], _spot(img, ratio, a, c)[4])
    for c, w in zip(cands, worst):
        if w < CLEAN:
            return c
    return None


# --------------------------------------------------------------------------
def collect(paths):
    for p in paths:
        if os.path.isdir(p):
            for f in sorted(os.listdir(p)):
                if os.path.splitext(f)[1].lower() in EXTS:
                    yield os.path.join(p, f)
        elif os.path.splitext(p)[1].lower() in EXTS:
            yield p
        else:
            print(f"skip (not an image): {p}", file=sys.stderr)


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("inputs", nargs="+")
    ap.add_argument("-o", "--out", default="branded")
    ap.add_argument("--logo", default="mark", choices=["mark", "horizontal"],
                    help="mark = butterfly only; horizontal = butterfly + MALAR'S wordmark")
    ap.add_argument("--opacity", type=float, default=None)
    ap.add_argument("--width", type=float, default=None)
    ap.add_argument("--shadow", type=float, default=None,
                    help="soft shadow strength 0-1 behind the logo (default 0.4 horizontal / 0 mark)")
    ap.add_argument("--margin", type=float, default=0.045)
    ap.add_argument("--position", default="br", choices=["br", "bl", "tr", "tl", "bc"])
    ap.add_argument("--fixed-position", action="store_true",
                    help="never move the mark, even if it overlaps the subject")
    ap.add_argument("--variant", default="auto", choices=["auto", "light", "dark"])
    ap.add_argument("--enhance", default="light", choices=["none", "light", "medium"])
    ap.add_argument("--no-sparkle-removal", action="store_true")
    ap.add_argument("--jpeg", action="store_true")
    ap.add_argument("--suffix", default="_branded")
    a = ap.parse_args()
    a.width = a.width if a.width is not None else DEFAULTS[a.logo][0]
    a.opacity = a.opacity if a.opacity is not None else DEFAULTS[a.logo][1]
    a.shadow = a.shadow if a.shadow is not None else DEFAULTS[a.logo][2]

    os.makedirs(a.out, exist_ok=True)
    files = list(collect(a.inputs))
    if not files:
        sys.exit("No images found.")
    forced = None
    if len(files) > 1 and not a.fixed_position:
        forced = common_spot(files, a)
        print("Batch: using one common spot for all images -> %s" % (forced[0] if forced else
              "none clean in every image, choosing per image"))
    for f in files:
        img, notes = prepare(f, a)
        img, variant, pos, busy = place_mark(img, a, forced)
        notes.append(f"{a.logo}={variant}@{a.opacity:.2f} pos={pos}")
        if busy >= CLEAN:
            notes.append("WARNING: no clean spot found, check placement")
        stem = os.path.splitext(os.path.basename(f))[0] + a.suffix
        img.save(os.path.join(a.out, stem + ".png"), optimize=True)
        if a.jpeg:
            img.save(os.path.join(a.out, stem + ".jpg"), quality=95,
                     subsampling=0, optimize=True)
        print(f"{os.path.basename(f)} -> {stem}.png  [{img.width}x{img.height}; {', '.join(notes)}]")


if __name__ == "__main__":
    main()
