"""Overclock: he holds his own power button down until everything boots at once."""
from __future__ import annotations

import math
import random
from typing import List

import numpy as np

import px
from body import Pose, reach
from gear import _tidy, bolts, lit, motes, ring
from props import dust, sign
from px import CLEAR, GROUND, ID, paint, put
from timing import P, add, cos, follow, sin, tween

# --------------------------------------------------------------------------------------- aura


def _flame(t: float, size: float, seed: float) -> np.ndarray:
    """A body of fire standing on the ground: tongues climb its sides and leave at the top."""
    half, tall = 32.0 * size, 100.0 * size
    u = (GROUND + 2 - px.YY) / tall
    prof = np.interp(u, [0.0, 0.05, 0.16, 0.36, 0.6, 0.8, 0.94], [0.5, 0.72, 0.9, 1.0, 0.9, 0.64, 0.3])
    m = np.zeros((px.H, px.W), dtype=bool)
    for s in (-1, 1):
        d = (px.XX - 48) * s
        base = half * prof - 3
        e = np.maximum(0.0, d - base)
        # 0 at the foot of a tongue, 1 at its tip. The further out, the higher it is: that is what points the tips up.
        p = np.mod(u * 5.0 - 4 * t + seed + (0.5 if s > 0 else 0.0) - e * 0.075, 1.0)
        out = 11.0 * size * p ** 1.3 * np.interp(u, [0, 0.1, 0.8, 0.95], [0.3, 1, 1, 0.5])
        m |= (d >= -1) & (d < base + out) & (u > 0) & (u < 0.94)
    for k, (x, r, h) in enumerate(((-13, 5.0, 16), (-3, 7.0, 25), (8, 6.0, 20), (17, 4.0, 11))):  # the crown
        a = math.tau * (2 * t + seed + k * 0.31)
        y0 = GROUND + 2 - tall * (0.86 - 0.004 * abs(x) * 2)
        lean = 3.0 * math.sin(a)
        rise = h * size * (0.85 + 0.2 * math.sin(a + 1.2))
        x0 = 48 + x * size
        m |= px.limb([(x0, y0 + 12), (x0 + lean * 0.4, y0 - rise * 0.5), (x0 + lean + 1.5 * math.sin(a * 1 + 2), y0 - rise)], [2.6 * r * size, 1.5 * r * size, 0.8])
    return m


def aura(t: float, size: float = 1.0):
    """A hollow shell of fire around him. t in turns; every part of it repeats after one turn."""
    def f(fig, rig):
        outer = _flame(t, size, 0.0)
        inner = _flame(t - 0.03, size * 0.86, 0.12)
        solid = fig != CLEAR
        for _ in range(4):
            solid = px.grow(solid)
        free = ~solid & (fig == CLEAR)
        core = outer
        for _ in range(2):
            core = core & px.shift(core, 1, 0) & px.shift(core, -1, 0) & px.shift(core, 0, 1)
        inner &= core  # the shell never tears
        band = outer & ~inner
        edge = outer & ~(px.shift(outer, 1, 0) & px.shift(outer, -1, 0) & px.shift(outer, 0, 1))
        soft = inner & ~_flame(t - 0.05, size * 0.76, 0.2) & ((np.floor(px.XX) + np.floor(px.YY)).astype(int) % 2 == 0)
        art = np.full_like(fig, CLEAR)
        paint(art, soft, "voltDark")
        paint(art, band, "yellow")
        paint(art, band & px.grow(inner), "volt")
        paint(art, edge, "amber")
        # Wisps that have left the fire.
        for k in range(3 if size > 0.7 else 0):
            u = (2 * t + k / 3) % 1.0
            x, y = 48 + (-19, 4, 21)[k] * size + 2 * sin(u + k * 0.3), GROUND - 92 * size - 20 * u * size
            if u < 0.72:
                r = 2.6 * (1 - u)
                paint(art, px.limb([(x, y + 3 * (1 - u)), (x + sin(u), y - 3 * (1 - u))], [r + 0.6, 0.7]), "yellow" if u < 0.4 else "amber")
        m = (art != CLEAR) & free
        fig[m] = art[m]
        _tidy(fig)
    return f


def embers(t: float, level: float = 1.0):
    """Square bits of light on their way up, in front of everything but his face."""
    rnd = random.Random(8)
    specks = [(rnd.uniform(22, 74), rnd.random(), rnd.choice(("volt", "yellow", "yellow"))) for _ in range(14)]
    pts = []
    for x, o, c in specks[: round(14 * level)]:
        u = (2 * t + o) % 1.0
        q = (x + 2 * sin(u + o), GROUND - 80 * u, c)
        if abs(q[0] - 48) > 21 or q[1] > 66:
            pts.append(q)
    return motes(pts)


# --------------------------------------------------------------------------------- the ground

# Circuit traces that run out from under his feet: each a list of points, then a solder pad.
TRACES = [
    [(42, 77), (30, 77), (26, 80), (8, 80)], [(44, 79), (36, 79), (31, 84), (14, 84)], [(40, 75), (24, 75), (20, 77), (-4, 77)],
    [(54, 77), (66, 77), (70, 80), (90, 80)], [(52, 79), (60, 79), (65, 84), (80, 84)], [(56, 75), (72, 75), (76, 77), (100, 77)],
]


def traces(u: float, pulse: float | None = None):
    def f(fig, rig):
        if u <= 0:
            return
        free = fig == CLEAR
        for k, pts in enumerate(TRACES):
            cells = []
            for a, b in zip(pts, pts[1:]):
                n = max(abs(b[0] - a[0]), abs(b[1] - a[1]))
                cells += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(int(n))]
            n = round(len(cells) * min(1.0, u))
            for i, (x, y) in enumerate(cells[:n]):
                hot = pulse is not None and (i / len(cells) - pulse * 2 - k * 0.17) % 1.0 > 0.82
                c = px.rect(round(x), round(y), round(x) + 1, round(y) + 1) & free
                paint(fig, c, "volt" if hot or i > n - 3 and u < 1 else "voltDark")
            if u >= 1:
                x, y = pts[-1]
                paint(fig, px.rrect(x - 2, y - 1, x + 3, y + 2) & free, "yellow")
                paint(fig, px.rect(x, y, x + 1, y + 1) & free, "voltDeep")
    return f


_CAP = [".kkkkkkkkk.", "kwwwwwwwwwk", "kwcccccccgk", "kwcccccccgk", "kwcccccccgk", "kwcccccccgk", "kwcccccccgk", "kggggggggGk", "kGGGGGGGGGk", ".kkkkkkkkk."]
_KEY = {"k": "ink", "w": "white", "c": "cream", "g": "hoodMid", "G": "hoodDark", "#": "ink"}
_LETTERS = {
    "A": [".#.", "#.#", "###", "#.#", "#.#"], "D": ["##.", "#.#", "#.#", "#.#", "##."], "M": ["#.#", "###", "###", "#.#", "#.#"], "!": [".#.", ".#.", ".#.", "...", ".#."],
}
KEYS = [(-8.0, "A", 0.0), (11.0, "D", 0.35), (84.0, "A", 0.6), (100.0, "M", 0.15)]  # where they float, the letter, their beat


def keycaps(items):
    """Keyboard keys, (x, y, letter): x is the middle, y the bottom."""
    def f(fig, rig):
        for x, y, ch in items:
            cap = px.art(_CAP, _KEY)
            layer = px.blank()
            put(layer, cap, round(x) - 5, round(y) - 10)
            put(layer, px.art(_LETTERS[ch], _KEY), round(x) - 1, round(y) - 8)
            m = layer != CLEAR
            fig[m] = layer[m]
    return f


def power_button(on: int):
    """On his chest pocket. 0 off, 1 lit, 2 burning."""
    def f(fig, rig):
        x, y = round(rig.chestc[0]) + 3, round(rig.chestc[1]) + 4
        paint(fig, px.rrect(x - 1, y - 1, x + 5, y + 5), "ink")
        paint(fig, px.rrect(x, y, x + 4, y + 4), ("slate", "yellow", "volt")[on])
        paint(fig, px.rect(x + 1, y + 1, x + 3, y + 3), ("steel", "volt", "white")[on])
    return f


# -------------------------------------------------------------------------------------- emote

LOOP = (42, 62)


def overclock() -> List[Pose]:
    a, b = LOOP
    n = 78
    q = P()
    find = reach(q.but(yaw=1.0, pitch=2.0, rs="point", rz="front", mouth="smile"), "r", 56, 58)
    tap = reach(find.but(hip=1, chest=-1), "r", 54, 59)
    away = q.but(rh=(6, 6), rs="open", rz="front", pitch=-3.0, eyes="wide", mouth="o")
    wide = dict(lf=(-4.0, 0.0), rf=(4.0, 0.0))
    breath = q.but(chest=2, hy=-1, lh=(-6, 5), rh=(6, 5), ls="fist", rs="fist", lz="front", rz="front", eyes="shut", mouth="o", lf=(-3, 0), rf=(3, 0))
    hold = reach(reach(q.but(hip=3, chest=0, hy=-1, lb=-1.0, rb=1.0, ls="fist", rs="fist", lz="front", rz="front", eyes="power", mouth="flat", **wide), "l", 48, 63), "r", 60, 63)
    fold = hold.but(hip=6, chest=-2, hy=1, sq=1.0, eyes="shut", mouth="flat")
    boot = P(air=3, chest=3, pitch=-3.0, sq=-1.0, lh=(-11, 5), rh=(11, 5), ls="wide", rs="wide", lz="front", rz="front", eyes="angry", mouth="scream", lf=(-4, 1), rf=(4, 1))
    calm = P(air=4, chest=1.4, lh=(-9, 7), rh=(9, 7), ls="open", rs="open", lz="front", rz="front", eyes="angry", mouth="grin", lf=(-2, 0), rf=(3, 1), rt=-14.0)
    drop = P(air=0, hip=4, chest=-1, sq=2.0, lh=(-5, 8), rh=(5, 8), ls="open", rs="open", eyes="shut", mouth="flat", lf=(-2, 0), rf=(2, 0))
    ps = tween(
        n,
        (0, q, "io"), (3, find.but(eyes="open"), "io"), (5, reach(find, "r", 58, 56), "in"), (6, tap, "hold"), (8, away.but(pitch=-1.0, wick=(0.0, 0.5)), "snap"), (9, away.but(wick=(0.0, 1.35)), "io"),
        (11, away.but(wick=(0.0, 1.0)), "hold"), (15, away.but(pitch=-1.0, eyes="half", mouth="flat", wick=(3.0, 0.7)), "io"), (17, away.but(pitch=0.0, eyes="half", mouth="flat", rh=(5, 9), wick=(5.0, 0.0)), "io"),
        (18, breath.but(chest=0, lf=(-1, 0), rf=(1, 0)), "io"), (20, breath, "io"),
        (22, hold, "io"), (27, hold.but(hip=3.6, eyes="squint", mouth="grin"), "io"), (31, hold.but(hip=4, eyes="squint", mouth="grin"), "io"),
        (32, fold, "hold"), (35, boot, "out"), (36, boot.but(air=6, chest=3), "io"), (38, boot.but(air=5, chest=2), "io"), (41, boot.but(air=4, chest=1.6, sq=0.0, pitch=-2.0), "io"),
        (a, calm, "hold"), (b, calm.but(eyes="wide", mouth="o", lh=(-9, 4), rh=(9, 4)), "in"), (65, calm.but(air=0, eyes="wide", mouth="o", lh=(-10, 1), rh=(10, 1), rt=0.0, rf=(2, 0)), "in"),
        (66, drop, "io"), (68, drop.but(hip=2, sq=0.5, eyes="shut"), "io"), (69, q.but(eyes="half", mouth="flat"), "io"), (71, q.but(eyes="wide", pitch=-3.0, mouth="flat"), "io"),
        (73, q.but(chest=1.5, eyes="wide", pitch=-3.0, mouth="o"), "io"), (74, q.but(chest=-0.6, eyes="squint", pitch=-3.0, mouth="kiss"), "io"), (76, q.but(eyes="happy", mouth="smile"), "io"), (77, q.but(mouth="smile"), "lin"),
    )

    def turn(i: int) -> float:
        return (i - a) / (b - a)

    for i in range(a, b):
        t = turn(i)
        ps[i] = calm.but(air=4.4 + 1.3 * sin(t), chest=1.4 + 0.5 * sin(2 * t), lh=(-9, 7 + 1.2 * sin(t + 0.2)), rh=(9, 7 + 1.2 * sin(t + 0.25)))
        if 52 <= i < 58:  # he looks up at his own hair
            ps[i] = ps[i].but(pitch=-3.0 if i > 52 else -2.0, eyes="wide", mouth="grin")
    rise = {18: 0.0, 21: 0.0, 23: 0.2, 25: 0.2, 27: 0.33, 28: 0.33, 30: 0.45, 31: 0.45, 32: 0.16, 34: 0.12, 35: 0.95, 36: 1.25, 38: 0.94, 39: 1.05, 41: 1.0, 61: 1.0, 62: 0.75, 64: 0.4, 65: 0.2, 66: 0.0}
    fire = {21: 0.0, 24: 0.16, 27: 0.3, 31: 0.5, 32: 0.36, 34: 0.25, 35: 0.82, 36: 1.1, 38: 1.05, 41: 1.0, 61: 1.0, 63: 0.7, 65: 0.32, 66: 0.0}
    floor = {21: 0.0, 23: 0.3, 25: 0.3, 27: 0.55, 28: 0.55, 30: 0.75, 34: 0.75, 35: 1.0, 61: 1.0, 65: 0.4, 67: 0.0}
    lift = {26: 0.0, 28: 5.0, 30: 9.0, 32: 7.0, 34: 4.0, 35: 14.0, 37: 26.0, 41: 22.0}
    at = lambda table, i: float(np.interp(i, list(table), list(table.values())))

    def extra(i: int) -> dict:
        t = turn(i)
        c = at(rise, i)
        fx, over = [], []
        if 1 <= i < 77:
            over.append(power_button(1 if i in (6, 7, 8, 9, 10, 11, 12, 13, 14) or 21 <= i < 35 else 2 if 35 <= i < 63 else 0))
        out: dict = {"crest": c, "flow": 2 * t, "over": tuple(over)}
        if 21 <= i < 32:
            out["x"] = 0.6 if i % 4 < 2 else -0.6
        if 36 <= i < 41:
            out["x"] = 0.6 if i % 2 else -0.6
        if 66 <= i <= 74:
            droop = {66: 0.6, 67: 0.8, 68: 1.0, 73: 1.0, 74: 0.9}
            out["wick"] = (4.5 if i == 74 else 0.0, at(droop, i))
        f = at(fire, i)
        if f > 0.1:
            fx.append(lit("yellow"))
        if at(floor, i) > 0:
            fx.append(traces(at(floor, i), t if a <= i < b else None))
        if f >= 0.6:
            fx.append(aura(t, f))
        if 35 <= i < 41:
            k = i - 35
            fx.append(ring(48, 75, 14 + 9.5 * k, ("volt", "yellow"), 0.3))
        # Two short arcs jump off him in every turn of the loop, each for five frames.
        spark = {0: (1, 2), 10: (-1, 5)}.get((i - a) // 5 * 5 % 20) if 36 <= i < b else None
        if spark:
            s, seed = spark
            fx.append(bolts([((48 + s * 17, 44), (48 + s * 31, 20 + 3 * ((i - a) % 5)))], 40 + seed * 7 + (i - a) % 20 // 2, 3.0))
        if f > 0.6 and 35 <= i < 66:
            fx.append(embers(t, min(1.0, f)))
        if i == 9:
            fx.append(sign("sparkS", 58, 4))
        if i in (10, 11):
            fx.append(sign("sparkS", 38, 1))
        if 27 <= i < 70:  # the keys: up with the power, down one after the other
            items = []
            for k, (x, ch, o) in enumerate(KEYS):
                y = at(lift, i) + (2.2 * sin(t + o) if i >= 41 else 0.0) - (0 if i < 36 else 6 * (k % 2))
                if i >= b:
                    fall = max(0, i - b - k)
                    y = max(0.0, 22 - 6 * (k % 2) + 2.2 * sin(turn(b) + o) - 3.2 * fall * fall)
                    if y == 0.0 and i - b - k > 4:
                        continue
                if y > 0 or i >= 27:
                    items.append((x, GROUND + 3 - y + (4 if k in (0, 3) else 0), ch))
            fx.append(keycaps(items))
        if 66 <= i < 70:
            fx += [dust(38, 0.2 + 0.25 * (i - 66)), dust(58, 0.2 + 0.25 * (i - 66))]
        if 67 <= i < 71:
            fx += [sign("puff", 23 - (i - 67) * 2, 36 - (i - 67) * 3), sign("puff", 73 + (i - 67) * 2, 36 - (i - 67) * 3)]
        if 74 <= i < 77:
            fx.append(sign("puffS", 54 + 2 * (i - 74), 6 - 4 * (i - 74)))
        out["fx"] = tuple(fx)
        return out

    return follow(add(ps, extra), False)
