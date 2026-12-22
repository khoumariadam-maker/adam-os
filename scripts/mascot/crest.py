"""Overclocked hair: his own curls turn gold, and seven bumpy locks rise out of them like a flame."""
from __future__ import annotations

import math

import numpy as np

import px
from px import ID, Layer, Pt, paint

# Root of each lock relative to the head's centre, its height at full power, how far the tip leans, and
# its thickness at the root. Uneven on purpose. Drawn back to front.
LOCKS_FRONT = [
    (1.0, -12.0, 27.0, 3.0, 7.6), (-6.4, -11.6, 22.0, -3.0, 6.8), (7.6, -11.4, 18.0, 6.0, 6.6),
    (-12.0, -8.6, 16.0, -5.5, 5.8), (12.6, -8.2, 13.0, 7.0, 5.6), (-14.4, -3.6, 9.0, -6.0, 4.6), (14.8, -4.0, 8.0, 6.5, 4.4),
]
LOCKS_SIDE = [
    (9.0, -10.6, 13.0, 1.0, 5.6), (3.0, -12.2, 21.0, -3.0, 6.8), (-2.6, -12.2, 25.0, -7.0, 7.4), (-8.0, -10.4, 21.0, -10.0, 6.6),
    (-12.0, -6.8, 17.0, -12.0, 5.8), (-13.4, -2.4, 11.0, -12.0, 4.8), (-13.2, 2.0, 6.0, -10.0, 4.0),
]
LOCKS_BACK = [(-x, y, h, -lean, r) for x, y, h, lean, r in LOCKS_FRONT]


def gold(y: float, crest: float) -> bool:
    """The gold creeps down from the top curls as the power comes up."""
    return crest > 0.08 + 0.28 * max(0.0, min(1.0, (y + 16) / 20))


def _shade(layer: Layer, m: np.ndarray, lit: np.ndarray) -> None:
    ring = px.grow(m) & ~m & (layer != px.CLEAR)
    layer[ring] = ID["voltDeep"]
    paint(layer, m, "yellow")
    paint(layer, m & ~px.shift(m, -1, -1), "voltDark")
    paint(layer, lit, "volt")


def golden_curl(layer: Layer, cx: float, cy: float, r: float) -> None:
    m = px.ellipse(cx, cy, r, r)
    d = np.hypot(px.XX - cx, px.YY - cy)
    arc = m & (d > r - 1.9) & (d <= r - 0.6)
    _shade(layer, m, arc & (px.YY < cy + 0.4) & (px.XX < cx + 1))


def _lock(layer: Layer, c: Pt, lock, k: float, flow: float, lag: Pt, wind: Pt) -> None:
    x0, y0, h, lean, r = lock
    h, seed = h * k, x0 * 0.055
    n = 9
    pts, widths = [], []
    for i in range(n + 1):
        s = i / n
        wave = 2.0 * math.sin(math.tau * (flow + seed) - 3.4 * s) * s ** 1.3 * min(1.0, k)
        x = c[0] + x0 + lean * min(1.2, k) * s ** 1.4 + wave + (lag[0] + wind[0]) * s
        y = c[1] + y0 - h * s + (lag[1] + wind[1]) * s
        pts.append((x, y))
        widths.append(2 * (r * (1 - s ** 1.25) ** 0.9 * (0.86 if s > 0 else 1) + 0.3))
    m = px.limb(pts, widths)
    lit = np.zeros_like(m)
    # Curls along the lock: bumps left and right that get smaller toward the tip.
    for j, s in enumerate((0.16, 0.34, 0.52, 0.7)):
        if h * s < 3:
            continue
        i = s * n
        a, b = pts[int(i)], pts[min(n, int(i) + 1)]
        u = i - int(i)
        q = r * (1 - s ** 1.2) * 0.66 + 0.7
        side = -1 if (j + (x0 > 0)) % 2 else 1
        cx, cy = a[0] + (b[0] - a[0]) * u + side * r * 0.34 * (1 - s * 0.6), a[1] + (b[1] - a[1]) * u
        bump = px.ellipse(cx, cy, q, q)
        m |= bump
        d = np.hypot(px.XX - cx, px.YY - cy)
        lit |= bump & (d > q - 1.7) & (d <= q - 0.5) & (px.YY < cy + 0.2) & (px.XX < cx + 0.6)
    lit |= m & (px.YY < pts[-1][1] + 0.22 * h) & px.shift(m, 1, 0)  # hot tips
    _shade(layer, m, lit)


def crest(layer: Layer, c: Pt, view: str, k: float, flow: float, lag: Pt, wind: Pt) -> None:
    locks = LOCKS_SIDE if view == "side" else LOCKS_BACK if view == "back" else LOCKS_FRONT
    for lock in locks:
        _lock(layer, c, lock, k, flow, lag, wind)


def wick(layer: Layer, c: Pt, bend: float, up: float) -> None:
    """One single curl that stands up on its own."""
    if up <= 0.05:
        return
    x, y = c[0] + 0.5, c[1] - 17.0
    top = (x + bend, y - 8.5 * up)
    m = px.limb([(x, y), (x + bend * 0.25, y - 5 * up), top], [3.4, 2.8, 2.2])
    hook = px.ellipse(top[0] + 1.6, top[1], 2.9, 2.7)
    m |= hook
    _shade(layer, m, hook & (px.YY < top[1] - 0.6) & (px.XX < top[0] + 2.4))
    paint(layer, px.rect(math.floor(top[0]) + 1, math.floor(top[1]), math.floor(top[0]) + 3, math.floor(top[1]) + 1), "voltDeep")
