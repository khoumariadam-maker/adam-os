"""Boss 2, the Solder Wasp: a soldering iron that grew wings. The spool of solder is its body, the iron its
tail, and the hot tip is the sting."""
from __future__ import annotations

import math
from typing import List

import numpy as np

import px
from boss_kit import C, TAU, YELLOW, along, apart, band, bend, tube, wave, wrapped
from px import Layer, Pt, blank, ellipse, limb, line, paint, rect, stamp

LEAD = ("slate", "steel", "steel", "white")
CORD = ("ink", "slate", "slate", "steel")


def wing(root: Pt, angle: float, length: float, wide: float) -> Layer:
    """Clear film with traces in it, like a flat cable."""
    lay = blank()
    dx, dy = math.cos(angle), math.sin(angle)
    tip = (root[0] + dx * length, root[1] + dy * length)
    mid = (root[0] + dx * length * 0.62, root[1] + dy * length * 0.62)
    film = limb([root, mid, tip], [3, wide, wide * 0.62])
    paint(lay, film, "plug")
    paint(lay, film & ~px.shift(film, 0, -1), "cyan")
    # Veins: three traces that end in pads.
    for k, side in enumerate((-0.32, 0.0, 0.32)):
        end = (root[0] + dx * length * (0.72 + 0.12 * (k == 1)) - dy * wide * side, root[1] + dy * length * (0.72 + 0.12 * (k == 1)) + dx * wide * side)
        paint(lay, line(root, end) & film, "acc")
        paint(lay, ellipse(end[0], end[1], 1.6, 1.6) & film, "acc")
    paint(lay, film & ~px.shift(film, 0, 1), "white")
    return lay


FLAP = (-0.55, 0.0, 0.5, 0.0)  # up, level, down, level


def wings(fig: Layer, beat: int, spread: float, pull: Pt, behind: bool) -> None:
    f = FLAP[beat % 4] * (0.3 + 0.7 * spread)
    x, y = C[0] + 6 + pull[0], C[1] - 13 + pull[1]
    # Open they stand up; without power they hang down its back.
    turn = lambda up, limp: up * spread + limp * (1 - spread)
    if behind:
        stamp(fig, wing((x - 3, y), turn(-1.95 - f, -0.75 - f), 44, 15), "ink")
        stamp(fig, wing((x + 2, y + 2), turn(-1.0 + f * 0.8, 0.1 + f), 38, 12), "ink")
    else:
        stamp(fig, wing((x + 1, y + 1), turn(-1.5 + f * 0.5, -0.3 + f), 50, 17), "ink")
        stamp(fig, wing((x + 6, y + 4), turn(-0.55 + f, 0.45 + f), 42, 13), "ink")


def cord(fig: Layer, t: float, pull: Pt) -> None:
    """It never did let go of its power cord."""
    pts = bend((C[0] + 17 + pull[0], C[1] + 2 + pull[1]), 0.1, 46, 1.2, 0.7, t, 14)
    stamp(fig, tube(pts, 3.6, CORD), "ink")
    (x, y), a = along(pts, 1.0)
    end = blank()
    dx, dy = math.cos(a), math.sin(a)
    paint(end, limb([(x, y), (x + dx * 7, y + dy * 7)], [6, 9]), "slate")
    paint(end, limb([(x + dx * 5, y + dy * 5), (x + dx * 7, y + dy * 7)], [8, 8]), "steel")
    for s in (-2.4, 2.4):
        a0 = (x + dx * 7 - dy * s, y + dy * 7 + dx * s)
        paint(end, limb([a0, (a0[0] + dx * 5, a0[1] + dy * 5)], [1.6, 1.6]), "yellow")
    stamp(fig, end, "ink")


def iron(fig: Layer, curl: float, heat: float, pull: Pt, wobble: float = 0.0) -> Pt:
    """The tail. `curl` 0 hangs down behind it, 1 comes through under it and points at him."""
    x, y = C[0] + 10 + pull[0], C[1] + 9 + pull[1]
    pts = bend((x, y), 0.55 + 0.95 * curl + wobble, 78 + 6 * curl, 1.55 + 0.45 * curl, 0, 0, 18)
    grip = [p for i, p in enumerate(pts) if i <= 9]
    barrel = [p for i, p in enumerate(pts) if 9 <= i <= 15]
    point = pts[15:]
    hot = heat > 0.5
    lay = blank()
    paint(lay, limb(point, [5.4, 4.6, 3.4, 1.6][: len(point)]), "amberLight" if hot else "amber" if heat > 0.1 else "slate")
    core = limb([(p[0], p[1] - 0.6) for p in point], [3, 2.6, 1.8, 1][: len(point)])
    paint(lay, core, "white" if heat > 0.8 else "volt" if hot else "amberLight" if heat > 0.1 else "steel")
    stamp(fig, lay, "ink")
    metal = tube(barrel, 8.4, LEAD, 6.0)
    paint(metal, band(barrel, 0.92, 4, 2.0) & (metal != px.CLEAR), "amber" if heat > 0.1 else "slate")
    paint(metal, band(barrel, 0.3, 5, 1.4) & (metal != px.CLEAR), "slate")
    stamp(fig, metal, "ink")
    fat = blank()
    paint(fat, limb(grip, [13, 16, 18, 19, 19, 18, 16.5, 15, 13, 10.5]), "yellow")
    body = fat != px.CLEAR
    for k in range(4):
        paint(fat, band(grip, 0.16 + 0.22 * k, 14, 5.4) & body, "shirt")
        paint(fat, band(grip, 0.13 + 0.22 * k, 14, 1.4) & body, "charcoal")
    light = body & ~px.shift(body, 1, 1)
    paint(fat, light & (fat == px.ID["yellow"]), "volt")
    paint(fat, light & (fat == px.ID["shirt"]), "slate")
    dark = body & ~px.shift(body, -2, -2)
    paint(fat, dark & (fat == px.ID["yellow"]), "voltDark")
    paint(fat, dark & (fat == px.ID["charcoal"]), "shirt")
    collar = band(grip, 0.97, 6.4, 3.0)
    paint(fat, collar, "acc")
    paint(fat, collar & ~px.shift(collar, 0, 1), "web")
    stamp(fig, fat, "ink")
    return pts[-1]


def spool(fig: Layer, turn: float, pull: Pt) -> None:
    """A reel of solder: silver wire between two flanges."""
    x, y = C[0] + 6 + pull[0], C[1] - 3 + pull[1]
    lay = blank()
    paint(lay, ellipse(x + 10, y, 6, 17), "accDark")
    wire = rect(x - 9, y - 14, x + 10, y + 14)
    paint(lay, wire, "steel")
    for k in range(-14, 15, 3):
        row = rect(x - 9, y + k, x + 10, y + k + 1)
        paint(lay, row & wire, "slate")
        paint(lay, px.shift(row, 0, 1) & wire & (px.YY < y + 3), "white" if k < -5 else "lav")
    paint(lay, wire & (px.YY > y + 10), "slate")
    paint(lay, ellipse(x - 9, y, 7, 18), "acc")
    paint(lay, ellipse(x - 9, y, 7, 18) & ~px.shift(ellipse(x - 9, y, 7, 18), 1, 1), "accLight")
    paint(lay, ellipse(x - 9, y, 3, 7.5), "accDark")
    for k in range(3):
        a = TAU * (turn + k / 3)
        paint(lay, ellipse(x - 9 + math.cos(a) * 4.4, y + math.sin(a) * 12, 1.4, 2.4), "accDark")
    stamp(fig, lay, "ink")


def legs(fig: Layer, t: float, limp: float, pull: Pt) -> None:
    """Three bent component leads."""
    for k in range(3):
        x, y = C[0] - 4 + 7 * k + pull[0], C[1] + 11 + pull[1]
        swing = wave(t + k * 0.2) * 1.5
        knee = (x - 7 + 3 * k + swing, y + 9 + 5 * limp)
        foot = (x - 12 + 5 * k + swing + 5 * limp, y + 19 + 4 * limp)
        lay = blank()
        paint(lay, limb([(x, y), knee, foot], [3, 2.4, 2]), "steel")
        paint(lay, limb([knee, foot], [1.2, 1.2]), "yellow")
        stamp(fig, lay, "ink")


def head(fig: Layer, mood: str, t: float, pull: Pt, bite: float) -> None:
    x, y = C[0] - 20 + pull[0], C[1] - 6 + pull[1]
    # Antennae: two resistors on their leads.
    for s, (a, n) in enumerate(((-2.35, 25), (-1.75, 27))):
        sway = wave(t + s * 0.3) * 0.12 + (0.7 if mood == "tired" else 0)
        pts = bend((x - 2 + 5 * s, y - 9), a - sway, n, -0.9 - (0.9 if mood == "tired" else 0), 0.2, t, 10)
        stamp(fig, tube(pts, 2.2, LEAD), "ink")
        r = pts[4:8]
        lay = blank()
        paint(lay, limb(r, [6, 5.4, 5.4, 6]), "skinLight")
        for u, c in ((0.2, "red"), (0.5, "ink"), (0.8, "yellow")):
            paint(lay, band(r, u, 3, 1.4) & (lay != px.CLEAR), c)
        stamp(fig, lay, "ink")
    # Tweezers for jaws.
    for s in (-1, 1):
        lay = blank()
        paint(lay, limb([(x - 7, y + 6 + 2 * s), (x - 14, y + 9 + (3 + bite) * s), (x - 21, y + 10 + (0.8 + bite) * s)], [4, 3, 1.4]), "steel")
        paint(lay, limb([(x - 8, y + 5 + 2 * s), (x - 14, y + 8 + (3 + bite) * s)], [1.2, 1.2]), "white")
        stamp(fig, lay, "ink")
    skull = blank()
    m = ellipse(x, y, 13, 12)
    paint(skull, m, "slate")
    paint(skull, m & ~ellipse(x + 2, y + 2, 13, 12), "steel")
    paint(skull, m & ~ellipse(x - 1, y - 2, 13, 12), "charcoal")
    stamp(fig, skull, "ink")
    # Safety goggles for eyes.
    glass, light, dark = {"calm": ("red", "pink", "crimson"), "angry": ("red", "volt", "crimson"), "bound": ("red", "volt", "crimson"), "tired": ("amber", "amberLight", "amberDark"), "hurt": ("shirt", "shirt", "ink")}[mood]
    for ex, ey, rx, ry in ((x + 5, y - 3, 5.4, 6), (x - 6, y - 2, 6.6, 7.6)):
        lens = ellipse(ex, ey, rx, ry)
        paint(fig, px.grow(px.grow(lens)), "ink")
        paint(fig, px.grow(lens), "yellow")
        paint(fig, lens, dark)
        paint(fig, ellipse(ex, ey, rx - 1, ry - 1), glass)
        if mood == "hurt":
            for a, b in (((ex - 3, ey - 3), (ex + 2, ey + 2)), ((ex + 2, ey - 3), (ex - 3, ey + 2))):
                k = line(a, b)
                paint(fig, k | px.shift(k, 1, 0), "white")
            continue
        paint(fig, rect(ex - rx + 2, ey - ry + 2, ex - rx + 5, ey - ry + 4), light)
        if mood == "tired":
            paint(fig, lens & (px.YY < ey - 1), "slate")
            paint(fig, lens & (px.YY > ey - 2) & (px.YY < ey - 1), "ink")
        paint(fig, rect(ex - 3, ey - 1, ex, ey + 3), "ink")
        if mood in ("angry", "bound"):
            lid = lens & (px.YY < ey - 1 - (px.XX - ex) * 0.55)
            paint(fig, lid, "charcoal")
            paint(fig, px.shift(lid, 0, 1) & lens & ~lid, "ink")


def wasp(t: float, beat: int, mood: str = "calm", curl: float = 0.25, heat: float = 0.6, spread: float = 1.0, pull: Pt = (0.0, 0.0), bite: float = 0.0, limp: float = 0.0, turn: float = 0.0) -> Layer:
    fig = blank()
    wings(fig, beat, spread, pull, True)
    cord(fig, t, pull)
    tip = iron(fig, curl, heat, pull, 0.05 * wave(t))
    legs(fig, t, limp, pull)
    spool(fig, turn, pull)
    wings(fig, beat, spread, pull, False)
    head(fig, mood, t, pull, bite)
    px.outline(fig)
    if heat > 0.8:  # the glow around a tip that is ready
        halo = ellipse(tip[0], tip[1], 8, 8) & (fig == px.CLEAR) & ((np.floor(px.XX) + np.floor(px.YY)).astype(int) % 2 == 0)
        paint(fig, halo, "amber")
        paint(fig, ellipse(tip[0], tip[1], 5, 5) & (fig == px.ID["amber"]) & halo, "volt")
    return fig


def idle() -> List[Layer]:
    return [wasp(i / 8, i, "calm", 0.22 + 0.04 * wave(i / 8), 0.6, bite=1 if i in (3, 4) else 0) for i in range(8)]


def windup() -> List[Layer]:
    """The tail comes through and heats up. 0-3 raise, 4-7 repeat."""
    out = [wasp(i / 8, i, "angry", 0.3 + 0.22 * i, 0.6 + 0.12 * i, bite=i, pull=(i, 0)) for i in range(4)]
    return out + [wasp((4 + i) / 8, i, "angry", 1.0, 1.0, bite=4 - i % 2, pull=(4 + (i % 2), -(i % 2))) for i in range(4)]


def strike() -> List[Layer]:
    """Sting first. Held for as long as it dives."""
    return [wasp(0.5 + i / 8, i, "angry", 1.12, 1.0, bite=4, pull=(-5, 0), turn=i / 12) for i in range(4)]


def tired() -> List[Layer]:
    """Gone cold: it hangs from its wings and pants."""
    return [wasp(i / 8, i // 2, "tired", 0.0, 0.0, spread=0.12, limp=0.6, bite=2 + round(1.4 * wave(2 * i / 8)), pull=(0, 3 + wave(2 * i / 8))) for i in range(8)]


def hit() -> List[Layer]:
    return [wasp(i / 8, 2, "hurt", 0.1, 0.2, spread=0.7, limp=0.8, bite=3, pull=p) for i, p in enumerate(((6, -2), (4, 0), (0, 1)))]


def bound() -> List[Layer]:
    return [wrapped(wasp(i / 4, i, "bound", 0.35, 0.3, spread=0.4, limp=0.9, bite=i % 2 * 2, pull=((2, -1, -2, 1)[i], 0)), (2, -1, -2, 1)[i], 14) for i in range(4)]


def down() -> List[Layer]:
    out = [wasp(i / 8, 2, "hurt", 0.1, 0.0, spread=0.15, limp=1, bite=3, pull=((3, -3)[i % 2], i)) for i in range(3)]
    return out + apart(wasp(0.3, 2, "hurt", 0.1, 0.0, spread=0.15, limp=1, bite=3, pull=(0, 3)), 10, 22)


MOVES = {"idle": (idle, 16, True), "windup": (windup, 14, False), "strike": (strike, 16, True), "tired": (tired, 9, True), "hit": (hit, 14, False), "bound": (bound, 12, True), "down": (down, 9, False)}
