"""Boss 4, Surge: the power supply's bad temper. A ball of lightning with two copper coils for fists; the
arms between them are arcs that jump to a new shape every other frame."""
from __future__ import annotations

import math
import random
from typing import List, Tuple

import numpy as np

import px
from boss_kit import C, TAU, apart, wave, wrapped
from gear import _jag as jag
from px import Layer, Pt, blank, ellipse, line, paint, poly, rect, rrect, stamp

# From the edge to the heart, awake and drained.
AWAKE = ("web", "cyan", "plug", "white", "white")
DRAINED = ("accDark", "acc", "web", "cyan", "plug")


def ball(fig: Layer, r: float, seed: int, tones: Tuple[str, ...], pull: Pt, spikes: float) -> None:
    """Rings of light inside each other, each with its own ragged edge."""
    x, y = C[0] + pull[0], C[1] + pull[1]
    d = np.hypot(px.XX - x, px.YY - y)
    a = np.arctan2(px.YY - y, px.XX - x)
    rnd = random.Random(seed)
    lay = blank()
    for k, tone in enumerate(tones):
        n = 9 - k
        base = r * (1.0 - 0.17 * k)
        phase, second = rnd.random(), rnd.random()
        # Points like a saw rather than waves: this is electricity, not water.
        saw = np.abs(((a / TAU + phase) * n) % 1.0 - 0.5) * 2
        fine = np.abs(((a / TAU + second) * (n * 2 + 1)) % 1.0 - 0.5) * 2
        edge = base + spikes * (1.1 - 0.22 * k) * (saw ** 2 * 6 + fine * 2 - 2)
        paint(lay, d < edge, tone)
    stamp(fig, lay, "ink")


def arc(fig: Layer, a: Pt, b: Pt, seed: int, rough: float, dim: bool = False) -> None:
    pts = jag(a, b, random.Random(seed), rough)
    m = np.zeros_like(fig, dtype=bool)
    for p, q in zip(pts, pts[1:]):
        m |= line(p, q)
    fat = m | px.shift(m, 1, 0) | px.shift(m, 0, 1) | px.shift(m, 1, 1)
    lay = blank()
    paint(lay, px.grow(fat), "acc" if dim else "web")
    paint(lay, fat, "cyan" if dim else "plug")
    paint(lay, m, "plug" if dim else "white")
    stamp(fig, lay, "ink")


def coil(fig: Layer, at: Pt, lit: bool, tilt: float) -> None:
    """A copper coil on its post, with a rounded cap."""
    x, y = at
    lay = blank()
    paint(lay, rrect(x - 7, y + 8, x + 7, y + 13), "slate")
    paint(lay, rect(x - 6, y + 8, x + 6, y + 9), "steel")
    core = rect(x - 6, y - 7, x + 6, y + 8)
    paint(lay, core, "amber")
    for k in range(5):
        row = y - 6 + 3 * k
        paint(lay, rrect(x - 7, row, x + 7, row + 2), "amberLight" if lit else "amber")
        paint(lay, rect(x - 7, row + 2, x + 7, row + 3), "amberDark")
        paint(lay, rect(x - 4, row, x - 1, row + 1), "white" if lit else "volt")
    cap = ellipse(x, y - 10, 10, 4.6)
    paint(lay, cap, "steel")
    paint(lay, cap & (px.YY < y - 11), "white" if lit else "lav")
    paint(lay, cap & (px.YY > y - 8), "slate")
    stamp(fig, px.rotate(lay, tilt, at), "ink")


def face(fig: Layer, mood: str, t: float, pull: Pt, r: float) -> None:
    x, y = C[0] - 3 + pull[0], C[1] - 1 + pull[1]
    k = r / 26
    for s in (-1, 1):
        ex, ey = x + 9.5 * s * k, y - 5 * k
        if mood == "hurt":
            for a, b in (((ex - 4, ey - 4), (ex + 3, ey + 3)), ((ex + 3, ey - 4), (ex - 4, ey + 3))):
                m = line(a, b)
                paint(fig, m | px.shift(m, 1, 0) | px.shift(m, 0, 1), "ink")
            continue
        if mood == "tired":
            eye = poly([(ex - 5, ey - 1), (ex + 5, ey - 1), (ex + 4, ey + 4), (ex - 4, ey + 4)])
        else:  # a slanted cut, lower toward the middle
            hi, lo = (-6, -1.5) if s < 0 else (-1.5, -6)
            eye = poly([(ex - 6.5 * k, ey + hi * k), (ex + 6.5 * k, ey + lo * k), (ex + 5 * k, ey + 5 * k), (ex - 5 * k, ey + 5 * k)])
        if mood == "calm" and 0.85 < t % 1.0:
            eye &= px.YY > ey + 1
        paint(fig, eye, "ink")
        paint(fig, eye & rect(ex - 3.5, ey - 0.5, ex - 0.5, ey + 3), "red" if mood in ("angry", "bound") else "yellow")
    # A grin like the sign on a high voltage box.
    top = y + 6 * k
    wide = 11 * k
    if mood == "tired":
        m = ellipse(x, top + 4, 4, 3.4)
        paint(fig, m, "ink")
        paint(fig, ellipse(x, top + 5.4, 2.4, 1.6), "red")
        return
    zig = [(x - wide + i * wide / 3, top + (0 if i % 2 else 4.5) * k) for i in range(7)]
    gap = {"angry": 6.5, "bound": 3.0, "hurt": 3.5}.get(mood, 2.6) * k
    paint(fig, poly(zig + [(a, b + gap) for a, b in reversed(zig)]), "ink")
    if mood == "angry":
        paint(fig, poly([(a, b + 2) for a, b in zig] + [(a, b + gap - 1.6) for a, b in reversed(zig)]), "red")


def surge(i: int, mood: str = "calm", r: float = 26.0, left: Pt = (-43, 10), right: Pt = (43, -8), lit: bool = False, pull: Pt = (0.0, 0.0), spikes: float = 1.0, tilt: Tuple[float, float] = (0, 0), bridge: bool = False, limp: bool = False) -> Layer:
    fig = blank()
    hold = i // 2  # arcs keep their shape for two frames, or it would only be noise
    x, y = C[0] + pull[0], C[1] + pull[1]
    L, R = (C[0] + left[0], C[1] + left[1]), (C[0] + right[0], C[1] + right[1])
    if not (limp and hold % 2):
        arc(fig, (x - r * 0.6, y), (L[0] + 4, L[1] - 4), 31 + hold * 7, 4.0, limp)
        arc(fig, (x + r * 0.6, y), (R[0] - 4, R[1] - 4), 77 + hold * 5, 4.0, limp)
    if bridge:
        arc(fig, (L[0], L[1] - 12), (R[0], R[1] - 12), 5 + hold * 11, 5.0)
    ball(fig, r, 11 + hold * 13, DRAINED if limp else AWAKE, pull, spikes)
    face(fig, mood, i / 8, pull, r)
    coil(fig, L, lit, tilt[0])
    coil(fig, R, lit, tilt[1])
    px.outline(fig)
    # Loose sparks.
    rnd = random.Random(hold * 3 + 1)
    for _ in range(3 if limp else 7):
        a, d = rnd.uniform(0, TAU), rnd.uniform(r + 9, r + 17)
        p = (x + math.cos(a) * d, y + math.sin(a) * d)
        m = (line(p, (p[0] + 2, p[1] - 2)) | line((p[0] + 2, p[1] - 2), (p[0] + 1, p[1] - 5))) & (fig == px.CLEAR)
        paint(fig, m, "white" if _ % 2 else "cyan")
    return fig


def idle() -> List[Layer]:
    return [surge(i, "calm", 26 + wave(i / 8), (-43, 10 + 3 * wave(i / 8)), (43, -8 - 3 * wave(i / 8))) for i in range(8)]


def windup() -> List[Layer]:
    """The coils go up over its head and an arc jumps between them. 0-3 rise, 4-7 repeat."""
    out = [surge(i, "angry", 26 + i, (-43 + 5 * i, 10 - 15 * i), (43 - 5 * i, -8 - 10 * i), lit=i > 1, tilt=(6 * i, -6 * i), pull=(0, i)) for i in range(4)]
    return out + [surge(4 + i, "angry", 28 + i % 2, (-27, -38 - i % 2), (27, -38 + i % 2), lit=True, tilt=(20, -20), bridge=True, spikes=1.4, pull=(0, 4)) for i in range(4)]


def strike() -> List[Layer]:
    """Both fists out to the left."""
    return [surge(i, "angry", 27, (-56 + i % 2, -10), (-46 - i % 2, 20), lit=True, tilt=(80, 80), spikes=1.6, pull=(-6 + i % 2, 0)) for i in range(4)]


def tired() -> List[Layer]:
    """Drained: small, dim, and the coils hang."""
    return [surge(i, "tired", 18 + 1.2 * wave(i / 4), (-31, 34 + wave(i / 8)), (31, 35 - wave(i / 8)), spikes=0.35, limp=True, tilt=(-14, 14), pull=(0, 1 + wave(i / 8))) for i in range(8)]


def hit() -> List[Layer]:
    return [surge(2 * i, "hurt", 21, (-40, 22), (44, 18), spikes=1.8 - 0.4 * i, limp=True, tilt=(-30, 40), pull=p) for i, p in enumerate(((6, -2), (4, 0), (0, 1)))]


def bound() -> List[Layer]:
    return [wrapped(surge(i, "bound", 24, (-33 + d, 20), (33 + d, 18), spikes=0.8, limp=True, tilt=(-10, 10), pull=(d, 0)), d, 12) for i, d in enumerate((2, -1, -2, 1))]


def down() -> List[Layer]:
    """A short circuit: it swells, goes white, and it's lights out."""
    out = [surge(2 * i, "hurt", 24 + 3 * i, (-36, 16 + 3 * i), (38, 14 + 3 * i), spikes=1.5 + 0.5 * i, tilt=(-30, 40), lit=True) for i in range(3)]
    return out + apart(surge(6, "hurt", 26, (-36, 26), (38, 24), spikes=1.0, tilt=(-30, 40)), 10, 24)


MOVES = {"idle": (idle, 14, True), "windup": (windup, 14, False), "strike": (strike, 16, True), "tired": (tired, 9, True), "hit": (hit, 14, False), "bound": (bound, 12, True), "down": (down, 9, False)}
