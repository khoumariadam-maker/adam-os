"""Boss 3, the Turbine: a case fan nobody ever cleaned. The round opening is its mouth, the blades are its
teeth, and the ice on it comes from years of trying to cool everything at once."""
from __future__ import annotations

import math
from typing import List

import numpy as np

import px
from boss_kit import C, TAU, along, apart, bend, tube, wave, wrapped
from px import Layer, Pt, blank, ellipse, limb, line, paint, poly, rect, rrect, stamp

WIRES = [("crimsonDark", "crimson", "red", "pink"), ("voltDeep", "voltDark", "yellow", "volt"), ("ink", "shirt", "charcoal", "slate")]
R = 27.0  # the opening


def frame(fig: Layer, squash: float, pull: Pt) -> np.ndarray:
    """The square body with its screw holes. Gives back the opening."""
    x, y = C[0] + pull[0], C[1] + pull[1]
    w, h = 35 + squash, 35 - squash
    lay = blank()
    side = rrect(x - w + 5, y - h - 3, x + w + 6, y + h - 3)  # its depth, up and to the right
    paint(lay, side, "maskNavy")
    paint(lay, side & (px.YY < y - h - 1), "pantsLight")
    m = rrect(x - w, y - h, x + w, y + h) & (rrect(x - w + 2, y - h, x + w - 2, y + h) | rrect(x - w, y - h + 2, x + w, y + h - 2))
    paint(lay, m, "pantsLight")
    paint(lay, m & ~px.shift(m, 1, 1), "steel")
    paint(lay, m & ~px.shift(m, -1, -1), "pants")
    hole = ellipse(x, y, R + squash * 0.7, R - squash * 0.7)
    ring = ellipse(x, y, R + 4 + squash * 0.7, R + 4 - squash * 0.7)
    paint(lay, ring, "slate")
    paint(lay, ring & ~px.shift(ring, 0, 1), "lav")
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = x + sx * (w - 5), y + sy * (h - 5)
            paint(lay, ellipse(cx, cy, 3.4, 3.4), "ink")
            paint(lay, ellipse(cx, cy, 2.4, 2.4), "steel")
            paint(lay, line((cx - 2, cy - 1 + sx), (cx + 1, cy - sx)) & ellipse(cx, cy, 2.4, 2.4), "ink")
    stamp(fig, lay, "ink")
    paint(fig, px.grow(hole), "ink")
    paint(fig, hole, "shirt")
    return hole


def blades(fig: Layer, hole: np.ndarray, turn: float, speed: float, pull: Pt, frost: bool) -> None:
    """Seven curved blades. Fast ones smear into arcs."""
    x, y = C[0] + pull[0], C[1] + pull[1]
    tones = ("cyan", "plug", "white") if frost else ("webDark", "web", "accLight")
    r = np.hypot(px.XX - x, px.YY - y)
    a = np.arctan2(px.YY - y, px.XX - x)
    n = 7
    # Where along its own seventh a pixel is; blades bend backwards toward the rim.
    u = (((a / TAU + turn + r * 0.0052) * n) % 1.0)
    fat = 0.52 + 0.16 * speed
    blade = hole & (u < fat) & (r > 8)
    paint(fig, blade, tones[1])
    paint(fig, blade & (u > fat - 0.16), tones[0])
    paint(fig, blade & (u < 0.09), tones[2])
    if speed > 0.7:
        for k in range(3):
            arc = (np.abs(r - (13 + 5 * k)) < 0.6) & hole & (((a / TAU + turn * 1.5 + k * 0.37) * 3) % 1.0 < 0.34)
            paint(fig, arc, "white")


def hub(fig: Layer, turn: float, mood: str, pull: Pt) -> None:
    x, y = C[0] + pull[0], C[1] + pull[1]
    lay = blank()
    m = ellipse(x, y, 10, 10)
    paint(lay, m, "crimson")
    paint(lay, ellipse(x - 0.6, y - 0.6, 8.6, 8.6), "red")
    # The sticker's swirl shows which way it turns.
    for k in range(26):
        q = TAU * (turn * 1.0 + k / 21)
        rr = 1 + k * 0.25
        paint(lay, ellipse(x + math.cos(q) * rr, y + math.sin(q) * rr, 1.0, 1.0) & m, "white")
    stamp(fig, lay, "ink")


def ice(fig: Layer, grow: float, pull: Pt, melt: int = 0) -> None:
    """Snow on its head and icicles for fangs."""
    x, y = C[0] + pull[0], C[1] + pull[1]
    lay = blank()
    cap = blank() != px.CLEAR
    for dx, w, h in ((-28, 9, 4), (-16, 9, 5.5), (-3, 10, 4.5), (11, 9, 6), (25, 10, 4.5)):
        cap |= ellipse(x + dx, y - 36, w, h)
    cap &= px.YY < y - 32 + 1.5 * np.sin(px.XX * 0.55)
    paint(lay, cap, "plug")
    paint(lay, cap & (px.YY < y - 37), "white")
    paint(lay, cap & ~px.shift(cap, 0, -1), "cyan")
    stamp(fig, lay, "ink")
    for k, (dx, n) in enumerate(((-27, 9), (-19, 14), (-11, 8), (-2, 12), (7, 7), (16, 15), (26, 10))):
        n = max(2.0, n * grow - (melt if k % 2 else 0))
        t = poly([(x + dx - 3.4, y + 34), (x + dx + 3.4, y + 34), (x + dx + 0.4, y + 35 + n)])
        one = blank()
        paint(one, t, "plug")
        paint(one, t & (px.XX < x + dx - 0.5), "white")
        paint(one, t & (px.XX > x + dx + 1), "cyan")
        stamp(fig, one, "ink")


def eyes(fig: Layer, mood: str, t: float, pull: Pt) -> None:
    """Two big eyes on top of the frame, with the wire guard as brows."""
    x, y = C[0] + pull[0], C[1] - 31 + pull[1]
    for s in (-1, 1):
        ex, ey = x + 13 * s - 1, y
        ball = ellipse(ex, ey, 10.5, 9.5)
        one = blank()
        paint(one, ball, "white")
        paint(one, ball & ~ellipse(ex - 1, ey - 1.5, 10.5, 9.5), "lav")
        if mood == "hurt":
            for a, b in (((ex - 4, ey - 4), (ex + 3, ey + 3)), ((ex + 3, ey - 4), (ex - 4, ey + 3))):
                k = line(a, b)
                paint(one, k | px.shift(k, 1, 0), "ink")
            stamp(fig, one, "ink")
            continue
        iris = {"calm": "acc", "angry": "red", "bound": "red", "tired": "slate"}[mood]
        px_, py = ex - 3.5, ey + (2.5 if mood == "tired" else 1)
        paint(one, ellipse(px_, py, 4.6, 4.8) & ball, iris)
        paint(one, ellipse(px_ - 0.5, py, 2.4, 3) & ball, "ink")
        paint(one, rect(px_ - 3, py - 3, px_ - 1, py - 1) & ball, "white")
        lid = None
        if mood in ("angry", "bound"):
            lid = ball & (px.YY < ey - 2.5 + (px.XX - ex) * 0.5 * -s)
        elif mood == "tired":
            lid = ball & (px.YY < ey + 0.5)
        elif 0.86 < t % 1.0:
            lid = ball & (px.YY < ey + 4)
        if lid is not None:
            paint(one, lid, "steel" if mood == "calm" else "pantsLight")
            paint(one, px.shift(lid, 0, 1) & ball & ~lid, "ink")
            paint(one, lid & ~px.shift(lid, 0, 1), "lav" if mood == "calm" else "slate")
        stamp(fig, one, "ink")


def tail(fig: Layer, t: float, pull: Pt, limp: float) -> None:
    """Three wires, twisted, with the connector it was pulled out by."""
    ends = []
    for k, tones in enumerate(WIRES):
        pts = bend((C[0] + 36 + pull[0], C[1] + 18 + 3 * k + pull[1]), 0.25 + 0.1 * k + 0.5 * limp, 34, 0.7 + 0.3 * k, 0.6 * (1 - limp * 0.6), t + k * 0.06, 12)
        stamp(fig, tube(pts, 3.2, tones), "ink")
        ends.append(pts[-1])
    x, y = ends[1]
    lay = blank()
    paint(lay, rrect(x - 3, y - 6, x + 8, y + 7), "hoodMid")
    paint(lay, rect(x - 3, y - 6, x + 8, y - 5), "white")
    for j in range(3):
        paint(lay, rect(x + 3, y - 4 + 4 * j, x + 6, y - 2 + 4 * j), "ink")
    stamp(fig, lay, "ink")


def breath(fig: Layer, t: float, n: int, pull: Pt) -> None:
    """Cold air on its way out, to the left."""
    x, y = C[0] - 36 + pull[0], C[1] + pull[1]
    for k in range(n):
        u = (t + k / n) % 1.0
        yy = y - 26 + (k * 23) % 52
        x1 = x - 4 - u * 46
        m = line((x1, yy), (x1 + 13 - 6 * u, yy)) & (fig == px.CLEAR)
        paint(fig, m, "white" if k % 2 else "plug")


def turbine(t: float, turn: float, mood: str = "calm", speed: float = 0.5, pull: Pt = (0.0, 0.0), squash: float = 0.0, grow: float = 1.0, melt: int = 0, limp: float = 0.0, wind: int = 0, lean: float = 0.0) -> Layer:
    fig = blank()
    tail(fig, t, pull, limp)
    hole = frame(fig, squash, pull)
    blades(fig, hole, turn, speed, pull, mood == "angry")
    hub(fig, turn, mood, pull)
    ice(fig, grow, pull, melt)
    eyes(fig, mood, t, pull)
    fig = px.rotate(fig, lean, C)
    px.outline(fig)
    if wind:
        breath(fig, t, wind, pull)
    return fig


STEP = 1 / 7 / 4  # a quarter of the way to the next blade: four frames make a loop


def idle() -> List[Layer]:
    return [turbine(i / 8, i * STEP, "calm", lean=2.5 * wave(i / 8)) for i in range(8)]


def windup() -> List[Layer]:
    """It fills its lungs, and the blades freeze over. 0-3 rise, 4-7 repeat."""
    out = [turbine(i / 8, i * STEP * 1.5, "angry", 0.5 + 0.15 * i, squash=0.8 * i, grow=1 + 0.12 * i, pull=(i, 0), lean=2 * i) for i in range(4)]
    return out + [turbine((4 + i) / 8, i * STEP, "angry", 1.0, squash=2.6, grow=1.4, pull=(3 + i % 2, 0), lean=7) for i in range(4)]


def strike() -> List[Layer]:
    return [turbine(i / 4, i * STEP * 1.0, "angry", 1.0, squash=-1.6, grow=1.4, pull=(-3 - i % 2, 0), wind=5, lean=-9) for i in range(4)]


def tired() -> List[Layer]:
    """Jammed: the blades rock back and forth and the ice drips."""
    return [turbine(i / 8, 0.01 * wave(i / 4), "tired", 0.0, pull=(0, 3 + wave(i / 8)), limp=1, melt=i // 2, squash=0.8 * wave(i / 4), lean=-5 + 1.5 * wave(i / 8)) for i in range(8)]


def hit() -> List[Layer]:
    return [turbine(i / 8, i * 0.02, "hurt", 0.0, pull=p, limp=0.6, squash=s) for i, (p, s) in enumerate((((6, -2), -3), ((4, 0), 2), ((0, 1), 0)))]


def bound() -> List[Layer]:
    return [wrapped(turbine(i / 4, 0.01 * (i % 2), "bound", 0.0, limp=0.8, pull=((2, -1, -2, 1)[i], 0)), (2, -1, -2, 1)[i], 12) for i in range(4)]


def down() -> List[Layer]:
    out = [turbine(i / 8, i * 0.03, "hurt", 0.0, limp=1, pull=((3, -3)[i % 2], i), squash=(2, -2)[i % 2]) for i in range(3)]
    return out + apart(turbine(0.3, 0.1, "hurt", 0.0, limp=1, pull=(0, 3)), 10, 23)


MOVES = {"idle": (idle, 14, True), "windup": (windup, 14, False), "strike": (strike, 16, True), "tired": (tired, 9, True), "hit": (hit, 14, False), "bound": (bound, 12, True), "down": (down, 9, False)}
