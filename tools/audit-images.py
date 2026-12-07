#!/usr/bin/env python3
"""audit-images.py — check the four contact-sheet screenshots with PIL:
dimensions, file sizes, dead quadrants, hero luminance, thumbnail readability,
surface sky density, win brightness. Prints PASS/FAIL per check, exits 0/1."""

import os
import sys
from PIL import Image, ImageStat

PROJECT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = ["01-cover.jpg", "02-surface.jpg", "03-contact.jpg", "04-win.jpg"]

# hero boxes (x0, y0, x1, y1) — where the shot's dominant subject must be bright
HERO = {
    "01-cover.jpg": (560, 130, 840, 470),    # the gate + Mirell + the KESTREL
    "02-surface.jpg": (540, 330, 740, 610),  # the landed KESTREL on her pad
    "03-contact.jpg": (540, 240, 740, 440),  # the Choir orb's bright centre
    "04-win.jpg": (100, 150, 1150, 380),     # gates + rocket + the crew deck
}
HERO_MIN = {
    "01-cover.jpg": 90,
    "02-surface.jpg": 90,
    "03-contact.jpg": 140,
    "04-win.jpg": 110,
}

failures = []
checks = 0


def check(name, ok, detail=""):
    global checks
    checks += 1
    if not ok:
        failures.append(f"{name} — {detail}")
    print(f"{'PASS' if ok else 'FAIL'}  {name}" + (f" — {detail}" if detail else ""))


def mean_lum(img, box=None):
    region = img.crop(box) if box else img
    return ImageStat.Stat(region.convert("L")).mean[0]


def grid_dead_cells(img):
    """Split into a 4x3 grid; a cell is dead when nearly black or flat-dark."""
    w, h = img.size
    dead = []
    for gy in range(3):
        for gx in range(4):
            box = (gx * w // 4, gy * h // 3, (gx + 1) * w // 4, (gy + 1) * h // 3)
            cell = img.crop(box).convert("L")
            st = ImageStat.Stat(cell)
            if st.mean[0] < 12 or (st.stddev[0] < 3 and st.mean[0] < 30):
                dead.append((gx, gy, round(st.mean[0], 1)))
    return dead


def sky_alive_fraction(img):
    """The surface sky (y 40..470, minus the two side panels): the fraction of
    32x32 blocks with real texture (stddev > 8) — clouds, planet, sun."""
    sky = img.crop((0, 40, 1280, 470)).convert("L")
    # blank out the telemetry panel (x 0..240) and the world card (x 1020..1280)
    alive = total = 0
    for by in range(0, sky.height, 32):
        for bx in range(0, sky.width, 32):
            if bx < 240 or bx >= 1020:
                continue
            block = sky.crop((bx, by, min(bx + 32, sky.width), min(by + 32, sky.height)))
            total += 1
            if ImageStat.Stat(block).stddev[0] > 8:
                alive += 1
    return alive / max(total, 1)


def main():
    for name in SHOTS:
        path = os.path.join(PROJECT, "screenshots", name)
        if not os.path.exists(path):
            check(f"{name}: exists", False, "missing")
            continue
        size = os.path.getsize(path)
        check(f"{name}: ≤262144 bytes", size <= 262144, f"{size} bytes")
        img = Image.open(path).convert("RGB")
        check(f"{name}: 1280×720", img.size == (1280, 720), f"{img.size}")
        dead = grid_dead_cells(img)
        check(f"{name}: 0 dead quadrants", len(dead) == 0, f"dead cells {dead}")
        hero = mean_lum(img, HERO[name])
        check(f"{name}: hero bright (≥{HERO_MIN[name]})", hero >= HERO_MIN[name], f"mean {hero:.1f}")
        thumb = img.resize((320, 180), Image.LANCZOS).convert("L")
        st = ImageStat.Stat(thumb)
        check(f"{name}: thumbnail 320×180 readable", st.mean[0] > 70 and st.stddev[0] > 15,
              f"mean {st.mean[0]:.1f}, stddev {st.stddev[0]:.1f}")

    # the surface sky must be dense, not an empty band
    surf = Image.open(os.path.join(PROJECT, "screenshots", "02-surface.jpg")).convert("RGB")
    frac = sky_alive_fraction(surf)
    check("surface: sky alive fraction > 0.20", frac > 0.20, f"{frac:.2f}")
    # the win screen must be bright, not dark + dense
    win = Image.open(os.path.join(PROJECT, "screenshots", "04-win.jpg")).convert("RGB")
    win_mean = mean_lum(win)
    check("win: bright (mean ≥ 120)", win_mean >= 120, f"mean {win_mean:.1f}")

    print(f"\n{checks - len(failures)}/{checks} checks passed")
    if failures:
        print("FAILURES:\n" + "\n".join("  - " + f for f in failures))
        sys.exit(1)


if __name__ == "__main__":
    main()
