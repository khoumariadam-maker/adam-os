"""Bigger props and effects: the drone, electricity, breaking into pixels, the web hammock."""
from __future__ import annotations

import math
import random
from typing import List, Sequence

import numpy as np

import px
from props import ART, K
from px import CLEAR, GROUND, ID, Pt, art, blank, paint, put, stamp

# ------------------------------------------------------------------------------------- drone


def drone(x: float, y: float, tilt: float = 0.0, power: float = 1.0, tick: int = 0):
    """A small quadcopter seen from the side. (x, y) is the middle of its body; `power` 0..1 spins the rotors."""
    def f(fig, rig):
        cx, cy = float(round(x)), float(round(y))
        lay = blank()
        for s in (-1, 1):
            px_ = cx + s * 10
            paint(lay, px.line((cx + s * 4, cy), (px_, cy - 2)) | px.line((cx + s * 4, cy + 1), (px_, cy - 1)), "steel")
            paint(lay, px.rect(px_ - 1.5, cy - 4, px_ + 1.5, cy), "slate")
            paint(lay, px.rect(cx + s * 4 - 1, cy + 3, cx + s * 4 + 1, cy + 5), "steel")
            r = 5 if power > 0.5 and (tick + (s > 0)) % 2 else 3 if power > 0.1 and tick % 2 else 4
            paint(lay, px.rect(px_ - r, cy - 5, px_ + r, cy - 4), "white" if power > 0.5 and (tick + (s > 0)) % 2 else "lav")
            paint(lay, px.rect(px_ - 1, cy, px_ + 1, cy + 2), "red" if s < 0 else "green")
        body = px.rrect(cx - 6, cy - 3, cx + 6, cy + 3)
        paint(lay, body, "white")
        paint(lay, body & (px.YY > cy + 1), "lav")
        paint(lay, body & (px.YY > cy - 1) & (px.YY < cy + 1), "cobalt")
        paint(lay, px.rect(cx + 1, cy - 2, cx + 5, cy + 2), "shirt")
        paint(lay, px.rect(cx + 2, cy - 1, cx + 4, cy + 1), "cyan")
        if abs(tilt) > 0.5:
            lay = px.rotate(lay, tilt, (cx, cy))
        px.outline(lay)
        m = lay != CLEAR
        fig[m] = lay[m]
    return f


def on_hair(painter, dy: float = 0.0):
    """Runs painter(x, y) at the top of his curls."""
    def f(fig, rig):
        painter(rig.head[0], rig.head[1] - 22 + dy)(fig, rig)
    return f


def remote(tick: int = 0):
    """The transmitter, between his hands."""
    def f(fig, rig):
        x, y = round((rig.lhand[0] + rig.rhand[0]) / 2), round((rig.lhand[1] + rig.rhand[1]) / 2)
        lay = blank()
        paint(lay, px.rrect(x - 6, y - 3, x + 6, y + 3), "slate")
        paint(lay, px.rect(x - 5, y - 3, x + 5, y - 2), "steel")
        for s in (-1, 1):
            paint(lay, px.rect(x + s * 3 - 1 + (tick % 3 - 1) * 0.6, y - 5, x + s * 3 + 1 + (tick % 3 - 1) * 0.6, y - 2), "red")
        paint(lay, px.rect(x - 1, y - 1, x + 1, y + 1), "green" if tick % 8 < 4 else "cyan")
        stamp(fig, lay, "ink")
    return f


# -------------------------------------------------------------------------------- electricity


def _jag(a: Pt, b: Pt, rnd: random.Random, rough: float) -> List[Pt]:
    n = max(3, int(math.hypot(b[0] - a[0], b[1] - a[1]) / 5))
    nx, ny = -(b[1] - a[1]), b[0] - a[0]
    L = math.hypot(nx, ny) or 1
    pts = [a]
    for i in range(1, n):
        u = i / n
        k = rnd.uniform(-rough, rough)
        pts.append((a[0] + (b[0] - a[0]) * u + nx / L * k, a[1] + (b[1] - a[1]) * u + ny / L * k))
    return pts + [b]


def bolts(pairs: Sequence[tuple], seed: int, rough: float = 4.0, thick: bool = False):
    """Lightning between pairs of points; the same seed draws the same bolt, so it can hold for a few frames."""
    def f(fig, rig):
        rnd = random.Random(seed)
        core, glow = np.zeros_like(fig, dtype=bool), np.zeros_like(fig, dtype=bool)
        for a, b in pairs:
            pts = _jag(a, b, rnd, rough)
            for p, q in zip(pts, pts[1:]):
                core |= px.line(p, q)
            if len(pts) > 3 and rnd.random() < 0.7:  # a fork
                p = pts[len(pts) // 2]
                core |= px.line(p, (p[0] + rnd.uniform(-7, 7), p[1] + rnd.uniform(2, 8)))
        glow = px.grow(core) if thick else core | px.shift(core, 1, 0)
        paint(fig, glow & ~core, "cyan")
        paint(fig, core, "white")
    return f


def lit(colour: str = "cyan", both: bool = True):
    """Light from outside catches his edges."""
    def f(fig, rig):
        body = px.ellipse(48, 46, 30, 40)
        px.rim(fig, 1, 0, colour, body)
        if both:
            px.rim(fig, -1, 0, colour, body)
    return f


def ring(cx: float, cy: float, r: float, colours=("white", "cyan"), flat: float = 0.45):
    """A shock wave along the ground: behind him at the back, in front at the front."""
    def f(fig, rig):
        d = np.hypot(px.XX - cx, (px.YY - cy) / flat)
        for k, c in enumerate(colours):
            m = (np.abs(d - r + k * 2.4) < 1.3) & ((px.YY > cy) | (fig == CLEAR))
            paint(fig, m, c)
    return f


# ------------------------------------------------------------------------------------- pixels


def _tidy(fig) -> None:
    """Drops pixels that ended up alone."""
    m = fig != CLEAR
    near = np.zeros_like(m)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            if dx or dy:
                near |= px.shift(m, dx, dy)
    fig[m & ~near] = CLEAR


def glitch(amount: float, seed: int):
    """Bands of the picture slip sideways, with a red and a blue ghost."""
    def f(fig, rig):
        rnd = random.Random(seed)
        src = fig.copy()
        fig[:] = CLEAR
        y = 0
        while y < px.H:
            h = rnd.choice((2, 3, 3, 5, 7))
            d = round(rnd.uniform(-amount, amount)) if rnd.random() < 0.6 else 0
            fig[y : y + h] = px.shift(src[y : y + h], d, 0)
            y += h
        solid = fig != CLEAR
        g = max(1, round(amount / 3))
        for s, c in ((-g, "red"), (g, "cyan")):
            m = px.shift(solid, s, 0) & (fig == CLEAR)
            rows = (np.floor(px.YY).astype(int) + seed) % 7 < 3
            paint(fig, m & rows, c)
        _tidy(fig)
    return f


def shatter(u: float, seed: int, cell: int = 4, fall: bool = False):
    """He comes apart into square pixels, from the top down. Run u backwards to build him again, feet
    first; with `fall` the squares come down from above."""
    rise = 0.7 if fall else 1.0
    def f(fig, rig):
        if u <= 0:
            return
        src = fig.copy()
        fig[:] = CLEAR
        rnd = random.Random(seed)
        for gy in range(0, px.H, cell):
            for gx in range(0, px.W, cell):
                a, b, k = rnd.random(), rnd.uniform(-1, 1), rnd.random()
                bit = src[gy : gy + cell, gx : gx + cell]
                if not (bit != CLEAR).any():
                    continue
                height = (gy - 12) / (px.H - 24)
                go = 0.62 * height + 0.14 * a  # when this square leaves
                t = (u - go) / 0.24
                if t <= 0:
                    fig[gy : gy + cell, gx : gx + cell] = bit
                    continue
                if t >= 1 or (t > 0.55 and k < 0.35):
                    continue
                mid = gx + cell / 2 + px.X0 - 48
                x = gx + px.X0 + round((mid * 0.5 + b * 12) * t)
                y = gy + px.Y0 - round(rise * (10 + 20 * k) * t * (1.2 - 0.4 * t))
                n = cell if t < 0.4 else cell - 1 if t < 0.7 else 2
                tint = CLEAR if t < 0.3 else ID["cyan" if (gx // cell + gy // cell) % 3 else "white"]
                if (bit != CLEAR).sum() < 5:
                    continue
                piece = np.full((n, n), tint, dtype=np.int16) if tint != CLEAR else bit
                x0, y0 = x - px.X0, y - px.Y0
                if 2 <= x0 < px.W - cell - 2 and 2 <= y0 < px.H - cell - 2:
                    dst = fig[y0 : y0 + piece.shape[0], x0 : x0 + piece.shape[1]]
                    m = piece != CLEAR
                    dst[m] = piece[m]
        _tidy(fig)
    return f


def motes(pts):
    """2px flecks in front of everything: (x, y, colour)."""
    def f(fig, rig):
        for x, y, c in pts:
            paint(fig, px.rect(round(x), round(y), round(x) + 2, round(y) + 2), c)
    return f


# ------------------------------------------------------------------------------------ hammock


def turned(p: Pt, deg: float, pivot: Pt) -> Pt:
    """Where a point of the body ends up after the whole figure is rotated."""
    t = math.radians(deg)
    x, y = p[0] - pivot[0], p[1] - pivot[1]
    return pivot[0] + x * math.cos(t) - y * math.sin(t), pivot[1] + x * math.sin(t) + y * math.cos(t)


def splat(x: float, y: float):
    """Where a thread holds."""
    def f(fig, rig):
        m = np.zeros_like(fig, dtype=bool)
        for dx, dy in ((-3, 0), (3, 0), (-2, 2), (2, 2), (0, 3), (-2, -2), (2, -2)):
            m |= px.line((x, y), (x + dx, y + dy))
        paint(fig, m, "white")
    return f


def thread(a: Pt, b: Pt, sag: float = 0.0, colour: str = "lav", behind: bool = True):
    def f(fig, rig):
        n = 8
        pts = [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n + sag * 4 * (i / n) * (1 - i / n)) for i in range(n + 1)]
        m = np.zeros_like(fig, dtype=bool)
        for p, q in zip(pts, pts[1:]):
            m |= px.line(p, q)
        if behind:
            m &= fig == CLEAR
        paint(fig, m, colour)
    return f


def hammock(a: Pt, b: Pt, low: Pt, wide: float = 1.0, front: bool = True, depth: float = 13.0):
    """A net hung from a and b; `low` is where it hangs deepest. The front half is drawn over whoever lies in it."""
    def f(fig, rig):
        half = 34.0 * wide
        if half < 4:
            return
        l, r = (low[0] - half, low[1] - 12), (low[0] + half, low[1] - 12)
        clear = fig == CLEAR
        ropes = np.zeros_like(fig, dtype=bool)
        for p, q in ((a, l), (b, r)):
            for k in (-3, 0, 3):
                ropes |= px.line(p, (q[0], q[1] + k * 0.8))
        paint(fig, ropes & clear, "lav")
        u = (px.XX - low[0]) / half
        top = low[1] - 12 * u * u + 0.0
        body = np.abs(u) <= 1
        bottom = top + depth * np.clip(1 - u * u, 0, 1) ** 0.8 * 0.55 + 1.5
        net = body & (px.YY >= top - 1) & (px.YY <= bottom)
        gx, gy = np.floor(px.XX - low[0] + 200).astype(int), np.floor(px.YY - top + 200).astype(int)
        mesh = net & (((gx + gy) % 5 == 0) | ((gx - gy) % 5 == 0))
        rim_ = body & (np.abs(px.YY - top) < 1.0)
        base = body & (np.abs(px.YY - bottom) < 0.8)
        lay = blank()
        paint(lay, mesh, "lav")
        paint(lay, rim_ | base, "white")
        m = lay != CLEAR
        edge = px.grow(rim_ | base) & ~m & ~clear
        if front:
            paint(fig, edge, "ink")
            fig[m] = lay[m]
        else:
            fig[m & clear] = lay[m & clear]
    return f


def glass(at: Pt, tip: float = 0.0):
    """The tea glass, upright whatever he is doing."""
    def f(fig, rig):
        lay = blank()
        put(lay, art(ART["glass"], K), at[0] - 3, at[1] - 4)
        put(lay, art(ART["mint"], K), at[0] - 1, at[1] - 6)
        if tip:
            lay = px.rotate(lay, tip, at)
        px.outline(lay)
        m = lay != CLEAR
        fig[m] = lay[m]
    return f
