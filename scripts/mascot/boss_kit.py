"""What the bosses of Threadline.exe share: the size of a frame, cables, shapes along a path, webbing."""
from __future__ import annotations

import math
import random
from typing import Dict, List, Sequence, Tuple

import numpy as np

import px
from gear import shatter
from px import CLEAR, Layer, Pt, blank, ellipse, paint, rect, rrect

W, H = 176, 160
C: Pt = (48.0, 13.0)  # the middle of the body, in the kit's coordinates
TAU = math.tau

# Patch cables: shadow, body, light, shine.
RED = ("crimsonDark", "crimson", "red", "pink")
BLUE = ("accDark", "acc", "web", "accLight")
YELLOW = ("voltDeep", "voltDark", "yellow", "volt")
GREEN = ("shirt", "green", "green", "plug")


def tube(pts: Sequence[Pt], width: float, tones: Tuple[str, str, str, str], tip: float | None = None) -> Layer:
    """A cable: round, lit from above, with a shine that breaks up along it."""
    lay = blank()
    end = width if tip is None else tip
    n = len(pts) - 1
    body = px.limb(pts, [width + (end - width) * i / n for i in range(n + 1)])
    core = px.limb([(x, y - width * 0.12) for x, y in pts], [max(0.8, (width + (end - width) * i / n) * 0.56) for i in range(n + 1)])
    paint(lay, body, tones[1])
    paint(lay, body & ~px.shift(body, 0, -1), tones[0])
    paint(lay, core & body, tones[2])
    top = body & ~px.shift(body, 0, 1)
    shine = px.shift(top, 0, 1) & body & ((np.floor(px.XX) + np.floor(px.YY)).astype(int) % 9 < 5)
    paint(lay, shine, tones[3])
    return lay


def bend(a: Pt, angle: float, length: float, curl: float, wave: float, t: float, n: int = 12) -> List[Pt]:
    """An arm as points: it starts at `a`, heads for `angle` and curls more and more toward its end."""
    pts = [a]
    x, y = a
    for i in range(1, n + 1):
        s = i / n
        d = angle + curl * s * s + wave * math.sin(TAU * t - 3.2 * s) * s
        x += math.cos(d) * length / n
        y += math.sin(d) * length / n
        pts.append((x, y))
    return pts


def plug(at: Pt, angle: float) -> Layer:
    """The clear plug at the end of a network cable, gold pins first. Drawn flat, then turned."""
    lay = blank()
    x, y = at
    paint(lay, rrect(x - 1, y - 4, x + 10, y + 4), "plug")
    paint(lay, rect(x - 1, y + 2, x + 10, y + 4), "steel")
    paint(lay, rect(x - 1, y - 4, x + 10, y - 3), "white")
    paint(lay, rect(x + 5, y - 3, x + 10, y + 2), "goldDark")
    for k in range(3):
        paint(lay, rect(x + 5, y - 3 + 2 * k, x + 10, y - 2 + 2 * k), "yellow")
    paint(lay, rect(x + 1, y - 6, x + 7, y - 4), "steel")  # the clip that always breaks off
    paint(lay, rect(x - 3, y - 3, x - 1, y + 3), "slate")
    return px.rotate(lay, math.degrees(angle), at)


def wave(t: float) -> float:
    return math.sin(TAU * t)


def along(pts: Sequence[Pt], u: float) -> Tuple[Pt, float]:
    """The point a share `u` of the way along a path, and the direction there."""
    d = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:])]
    left = u * sum(d)
    for (a, b), n in zip(zip(pts, pts[1:]), d):
        if left <= n or b is pts[-1]:
            k = left / (n or 1)
            return (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k), math.atan2(b[1] - a[1], b[0] - a[0])
        left -= n
    return pts[-1], 0.0


def band(pts: Sequence[Pt], u: float, half: float, thick: float) -> np.ndarray:
    """A stripe across a path."""
    (x, y), a = along(pts, u)
    nx, ny = -math.sin(a) * half, math.cos(a) * half
    return px.limb([(x - nx, y - ny), (x + nx, y + ny)], [thick, thick])


def move(fig: Layer, dx: float, dy: float) -> Layer:
    return px.shift(fig, int(round(dx)), int(round(dy)))


def bands(fig: Layer, k: int, seed: int = 4) -> None:
    """Webbing around the knot: `k` turns of thread, each a white band with a grey edge."""
    rnd = random.Random(seed)
    for i in range(k):
        a = rnd.uniform(-0.75, 0.75) + (0.5 if i % 2 else -0.5)
        off = rnd.uniform(-20, 20)
        cx, cy = C[0] - math.sin(a) * off, C[1] + math.cos(a) * off
        half = math.sqrt(max(60.0, 33.0 ** 2 - off ** 2)) + 1
        pts = []
        for j in range(9):
            u = -1 + j / 4
            sag = 4.0 * (1 - u * u)
            pts.append((cx + math.cos(a) * u * half - math.sin(a) * sag, cy + math.sin(a) * u * half + math.cos(a) * sag))
        m = px.limb(pts, [3.0] * 9)
        paint(fig, px.grow(m) & (fig != CLEAR), "ink")
        paint(fig, m, "lav")
        paint(fig, m & px.shift(m, 0, 1), "white")


def webbing() -> List[Layer]:
    """What the webs have wrapped so far: laid over the body, 1 to 6 bands."""
    out = []
    for k in range(1, 7):
        f = blank()
        bands(f, k)
        out.append(f)
    return out


def wrapped(fig: Layer, dx: int = 0, k: int = 9) -> Layer:
    """A figure in a full set of webbing, shaken `dx` to the side."""
    lay = blank()
    bands(lay, k)
    lay = px.shift(lay, dx, 0)
    m = lay != CLEAR
    fig[m] = lay[m]
    return fig


def apart(fig: Layer, n: int, seed: int) -> List[Layer]:
    """The figure falling apart into pixels, over `n` frames."""
    out = []
    for i in range(1, n + 1):
        f = fig.copy()
        shatter(i / n, seed)(f, None)
        out.append(f)
    return out
