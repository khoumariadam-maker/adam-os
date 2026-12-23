"""Boss 5, The Bug: every programmer's enemy. A rhinoceros beetle whose shell is a chip, its pins the legs, its
collar a heat sink. The shell opens to fly, and that is when the die inside can be hit."""
from __future__ import annotations

import math
from typing import List

import numpy as np

import px
from boss_kit import C, TAU, tube, wave, wrapped
from px import CLEAR, Layer, Pt, blank, ellipse, limb, line, paint, poly, rect, rrect, stamp

STEEL = ("slate", "steel", "steel", "white")
GOLD = ("voltDeep", "voltDark", "yellow", "volt")
LETTERS = {"B": ("##.", "#.#", "##.", "#.#", "##."), "U": ("#.#", "#.#", "#.#", "#.#", "###"), "G": ("###", "#..", "#.#", "#.#", "###"), "1": (".#.", "##.", ".#.", ".#.", "###")}


def film(fig: Layer, beat: int, side: int, pull: Pt, open_: float) -> None:
    """The flying wing under a shell half: clear, with a grid like a panel of memory."""
    x, y = C[0] - 8 + pull[0], C[1] + 4 * side + pull[1]
    a = side * ((0.5, 0.72, 0.95, 0.72)[beat % 4] * (0.45 + 0.65 * open_))
    dx, dy = math.cos(a), math.sin(a)
    lay = blank()
    m = limb([(x, y), (x + dx * 34, y + dy * 34), (x + dx * 60, y + dy * 60)], [5, 20, 12])
    paint(lay, m, "plug")
    u = (px.XX - x) * dx + (px.YY - y) * dy
    v = -(px.XX - x) * dy + (px.YY - y) * dx
    paint(lay, m & ((np.floor(u) % 9 == 0) | (np.floor(v) % 7 == 0)), "cyan")
    paint(lay, m & ~px.shift(m, 0, 1), "white")
    paint(lay, m & ~px.shift(m, 0, -1), "cyan")
    stamp(fig, lay, "ink")


def leg(fig: Layer, x: float, side: int, t: float, limp: float, pull: Pt, k: int) -> None:
    """A gold pin with two bends."""
    x += C[0] + pull[0]
    y = C[1] + 19 * side + pull[1]
    s = 2.4 * wave(t + k * 0.33) * (1 - limp)
    knee = (x - 2 + s, y + 9 * side)
    foot = (x - 8 + 1.6 * s + 6 * limp, y + (17 - 5 * limp) * side)
    lay = blank()
    paint(lay, limb([(x, y - 3 * side), knee], [5, 4]), "yellow")
    paint(lay, limb([knee, foot], [3.6, 2.2]), "voltDark")
    paint(lay, limb([(x - 1, y - 2 * side), (knee[0] - 1, knee[1])], [1.2, 1.2]), "volt")
    stamp(fig, lay, "ink")


def die(fig: Layer, glow: str, t: float, pull: Pt) -> None:
    """What is under the shell: the bare chip, glowing."""
    x, y = C[0] + 6 + pull[0], C[1] + pull[1]
    lay = blank()
    paint(lay, rrect(x - 26, y - 17, x + 24, y + 17), "accDark")
    inner = rrect(x - 13, y - 10, x + 13, y + 10)
    dark, mid, light = {"green": ("shirt", "green", "plug"), "red": ("crimsonDark", "red", "pink"), "off": ("shirt", "slate", "steel")}[glow]
    for k in range(-24, 24, 5):  # bond wires
        paint(lay, rect(x + k, y - 15, x + k + 2, y - 13) | rect(x + k, y + 13, x + k + 2, y + 15), "yellow")
    for k in (-10, -4, 2, 8):
        for s in (-1, 1):
            paint(lay, line((x + k, y + 10 * s), (x + k * 1.9, y + 14 * s)), "voltDark")
    paint(lay, px.grow(inner), "ink")
    paint(lay, inner, dark)
    beat = 0.5 + 0.5 * wave(t)
    paint(lay, rrect(x - 10 - beat, y - 7 - beat, x + 10 + beat, y + 7 + beat) & inner, mid)
    paint(lay, rect(x - 6, y - 4, x + 6, y + 4), light)
    paint(lay, rect(x - 1, y - 7, x, y + 7) | rect(x - 10, y - 1, x + 10, y), mid)
    stamp(fig, lay, "ink")


def shell(fig: Layer, open_: float, pull: Pt, shine: int = -1) -> None:
    """Two halves of one chip, hinged behind the collar."""
    hinge = (C[0] - 20 + pull[0], C[1] + pull[1])
    for side in (-1, 1):
        x, y = hinge
        top, low = (y - 22, y) if side < 0 else (y, y + 22)
        half = rrect(x - 2, top, x + 56, low) & ~poly([(x + 47, y + 23 * side), (x + 58, y + 23 * side), (x + 58, y + 12 * side)])
        lay = blank()
        paint(lay, half, "charcoal")
        paint(lay, half & ~px.shift(half, 1, 1), "slate")
        paint(lay, half & ~px.shift(half, -1, -1), "shirt")
        paint(lay, half & rect(x - 2, y - 1, x + 56, y + 1), "ink")
        if side < 0:
            paint(lay, ellipse(x + 5, y - 7, 2.4, 2.4), "shirt")  # the dot that marks pin 1
            for j, ch in enumerate("BUG1"):
                for r, row in enumerate(LETTERS[ch]):
                    for c, bit in enumerate(row):
                        if bit == "#":
                            paint(lay, rect(x + 12 + 9 * j + 2 * c, y - 16 + 2 * r, x + 14 + 9 * j + 2 * c, y - 14 + 2 * r), "lav")
        else:
            for r in (7, 11, 15):
                paint(lay, rect(x + 14, y + r, x + (42 if r != 11 else 34), y + r + 1), "slate")
        if shine >= 0:
            q = x + shine * 9
            paint(lay, half & (np.abs(px.XX + (px.YY - y) * 0.5 - q) < 2.5), "slate")
        stamp(fig, px.rotate(lay, side * 38 * open_, hinge), "ink")


def head(fig: Layer, mood: str, t: float, pull: Pt, bite: float) -> None:
    x, y = C[0] - 33 + pull[0], C[1] + pull[1]
    # The collar: a heat sink.
    lay = blank()
    paint(lay, rrect(x + 2, y - 19, x + 16, y + 19), "slate")
    for k in range(5):
        paint(lay, rect(x + 3 + 3 * k, y - 18 + abs(k - 3), x + 4 + 3 * k, y + 18 - abs(k - 3)), "lav")
        paint(lay, rect(x + 4 + 3 * k, y - 18 + abs(k - 3), x + 5 + 3 * k, y + 18 - abs(k - 3)), "steel")
    stamp(fig, lay, "ink")
    # Jaws like a pair of pliers.
    for s in (-1, 1):
        lay = blank()
        paint(lay, limb([(x - 9, y + 8 * s), (x - 19, y + (11 + bite) * s), (x - 27, y + (4 + bite) * s)], [6, 5, 2]), "steel")
        paint(lay, limb([(x - 10, y + 7 * s - 1), (x - 18, y + (10 + bite) * s - 1)], [1.4, 1.4]), "white")
        stamp(fig, lay, "ink")
    skull = ellipse(x - 2, y, 14, 15)
    lay = blank()
    paint(lay, skull, "charcoal")
    paint(lay, skull & ~ellipse(x, y + 2, 14, 15), "slate")
    paint(lay, skull & ~ellipse(x - 3, y - 2, 14, 15), "shirt")
    stamp(fig, lay, "ink")
    # The horn: a test probe, gold at the tip.
    pts = [(x - 2, y - 1), (x - 12, y - 4), (x - 21, y - 12), (x - 25, y - 23)]
    stamp(fig, tube(pts, 8.6, STEEL, 3.0), "ink")
    lay = blank()
    paint(lay, limb([(x - 23, y - 18), (x - 25.5, y - 26)], [3.4, 1.2]), "yellow")
    stamp(fig, lay, "ink")
    for s in (-1, 1):
        ex, ey = x + 1, y + 8.5 * s
        eye = ellipse(ex, ey, 5.4, 5)
        paint(fig, px.grow(eye), "ink")
        if mood == "hurt":
            paint(fig, eye, "shirt")
            for a, b in (((ex - 3, ey - 3), (ex + 2, ey + 2)), ((ex + 2, ey - 3), (ex - 3, ey + 2))):
                m = line(a, b)
                paint(fig, m | px.shift(m, 1, 0), "white")
            continue
        body, light = {"calm": ("red", "pink"), "angry": ("yellow", "white"), "bound": ("red", "pink"), "tired": ("amber", "amberLight")}[mood]
        paint(fig, eye, body)
        paint(fig, rect(ex - 3, ey - 3, ex, ey - 1), light)
        paint(fig, rect(ex - 3, ey - 0.5, ex, ey + 2.5), "ink")
        if mood == "angry":
            paint(fig, eye & ((px.YY - y) * s < 6.5 + (px.XX - ex) * 0.5), "shirt")
        elif mood == "tired":
            paint(fig, eye & (px.YY < ey - 0.5), "charcoal")
        elif mood == "calm" and 0.86 < t % 1.0:
            paint(fig, eye, "slate")


def bug(i: int, mood: str = "calm", open_: float = 0.45, glow: str = "red", limp: float = 0.0, pull: Pt = (0.0, 0.0), bite: float = 0.0, lean: float = 0.0, shine: int = -1, fly: bool = True) -> Layer:
    fig = blank()
    t = i / 8
    for k, x in enumerate((-12, 6, 24)):
        leg(fig, x, -1, t, limp, pull, k)
    for k, x in enumerate((-12, 6, 24)):
        leg(fig, x, 1, t + 0.5, limp, pull, k)
    if fly:
        for s in (-1, 1):
            film(fig, i, s, pull, open_)
    if open_ > 0.05:
        die(fig, glow, t * 2, pull)
    shell(fig, open_, pull, shine)
    head(fig, mood, t, pull, bite)
    fig = px.rotate(fig, lean, C)
    px.outline(fig)
    return fig


def idle() -> List[Layer]:
    return [bug(i, "calm", 0.4 + 0.05 * wave(i / 8), bite=1.2 + wave(i / 8), lean=2 * wave(i / 8)) for i in range(8)]


def windup() -> List[Layer]:
    """Rears up, shell wide, jaws open. 0-3 rise, 4-7 repeat."""
    out = [bug(i, "angry", 0.45 + 0.15 * i, bite=1.5 * i, lean=5 * i, pull=(i, 0)) for i in range(4)]
    return out + [bug(4 + i, "angry", 0.95, bite=5 + i % 2, lean=16, pull=(4 + i % 2, 0)) for i in range(4)]


def strike() -> List[Layer]:
    """Horn first."""
    return [bug(i, "angry", 0.18, bite=1, lean=-13, pull=(-5, i % 2)) for i in range(4)]


def tired() -> List[Layer]:
    """The shell hangs open and the die is bare."""
    return [bug(i // 2, "tired", 1.0 + 0.04 * wave(i / 8), "green", limp=0.8, bite=2 + wave(i / 4), pull=(0, 3 + wave(i / 8)), lean=-4) for i in range(8)]


def hit() -> List[Layer]:
    return [bug(i, "hurt", 0.8, "off", limp=0.9, bite=4, pull=p, lean=(12, 7, 3)[i]) for i, p in enumerate(((6, -2), (4, 0), (0, 1)))]


def bound() -> List[Layer]:
    return [wrapped(bug(i, "bound", 0.12, limp=0.5, bite=i % 2 * 3, pull=((2, -1, -2, 1)[i], 0), fly=False), (2, -1, -2, 1)[i], 14) for i in range(4)]


def cocoon(fig: Layer, u: float, kick: int) -> None:
    """Silk around everything but the horn, the jaws and a few legs."""
    x, y = C[0] + 8, C[1]
    whole = ellipse(x, y, 38, 25)
    lay = blank()
    m = whole & (px.XX > x + 40 - 80 * u)
    paint(lay, m, "lav")
    paint(lay, m & ellipse(x - 3, y - 4, 34, 20), "white")
    v = (px.XX - x) * 0.42 + (px.YY - y)
    w = (px.XX - x) * -0.55 + (px.YY - y)
    paint(lay, m & (np.floor(v) % 8 == 0), "steel")
    paint(lay, m & (np.floor(w) % 13 == 0), "lav")
    paint(lay, m & ~ellipse(x - 2, y - 3, 37, 24), "steel")
    stamp(fig, lay, "ink")


def down() -> List[Layer]:
    """Caught. It does not fall apart: he wraps it up and takes it with him. 0-2 hurt, 3-8 wrapping, 9-12 kicking."""
    out = [bug(i, "hurt", 0.5 - 0.2 * i, "off", limp=0.9, bite=4, pull=((3, -3)[i % 2], 0), fly=False) for i in range(3)]
    for i in range(10):
        k = i - 6
        f = blank()
        base = bug(4 * max(0, k), "hurt" if i < 6 else "tired", 0.0, limp=0.2, bite=(1, 4)[k % 2] if k >= 0 else 2, pull=(0, 0), fly=False)
        m = base != CLEAR
        f[m] = base[m]
        cocoon(f, min(1.0, (i + 1) / 6), k)
        if k >= 0:  # two feet stick out and kick
            for j, x0 in enumerate((22, 34)):
                a = 1.2 + 0.35 * (1 if (k + j) % 2 else -1)
                foot = blank()
                p = (C[0] + x0, C[1] + 20 - j * 3)
                q = (p[0] + math.cos(a) * 9, p[1] + math.sin(a) * 9)
                paint(foot, limb([p, q, (q[0] - 5, q[1] + 3)], [4, 3.4, 2]), "yellow")
                stamp(f, foot, "ink")
        f = px.rotate(f, -8 + (3 if k % 2 else -3) if k >= 0 else -8, C)
        px.outline(f)
        out.append(f)
    return out


MOVES = {"idle": (idle, 16, True), "windup": (windup, 14, False), "strike": (strike, 16, True), "tired": (tired, 9, True), "hit": (hit, 14, False), "bound": (bound, 12, True), "down": (down, 7, False)}
