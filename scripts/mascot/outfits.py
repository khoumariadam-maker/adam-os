"""Accessories, drawn on the head at the end so they tilt and bob with it in every move."""
from __future__ import annotations

from typing import Callable, Dict, Optional

import numpy as np

import px
from px import Layer, Pt, blank, ellipse, line, paint, poly, rect, rrect, stamp


def _turn(p) -> int:
    """How far the face has turned: accessories slide with it."""
    return 2 if p.view == "side" else round(p.yaw * 0.5)


def headphones(layer: Layer, c: Pt, p) -> None:
    x, y = c
    lay = blank()
    band = ellipse(x, y - 3, 17.4, 17.4) & ~ellipse(x, y - 2.4, 15.2, 15.4) & (px.YY < y - 1)
    paint(lay, band, "acc")
    paint(lay, band & ~px.shift(band, 0, 1), "accLight")
    stamp(layer, lay, "ink")
    cups = [(-8.0, True)] if p.view == "side" else [(-15.5, False), (15.5, False)]
    for dx, near in cups:
        lay = blank()
        cup = ellipse(x + dx, y + 1, 4.6, 5.6) if near else rrect(x + dx - 3, y - 4, x + dx + 3, y + 6)
        paint(lay, cup, "acc")
        paint(lay, cup & ~px.shift(cup, 0, -2), "accDark")
        paint(lay, ellipse(x + dx, y + 1, 2.2, 2.6) if near else rect(x + dx - 1, y - 2, x + dx + 1, y + 3), "accLight")
        stamp(layer, lay, "ink")


def gradcap(layer: Layer, c: Pt, p) -> None:
    t = _turn(p)
    x, y = c[0] + t, c[1] - 15
    lay = blank()
    paint(lay, rrect(x - 9, y - 1, x + 9, y + 5), "accDark")
    paint(lay, rect(x - 9, y + 3, x + 9, y + 4), "acc")
    stamp(layer, lay, "ink")
    lay = blank()
    top = poly([(x - 17, y - 2), (x, y - 6.6), (x + 17, y - 2), (x, y + 2.6)])
    paint(lay, px.shift(top, 0, 1), "accDark")
    paint(lay, top, "acc")
    paint(lay, top & ~px.shift(top, 0, 1), "accLight")
    stamp(layer, lay, "ink")
    lay = blank()
    paint(lay, line((x, y - 2), (x + 12, y - 1)) | line((x + 12, y - 1), (x + 13, y + 5)), "gold")
    paint(lay, rect(x + 11, y + 5, x + 15, y + 9), "gold")
    paint(lay, rect(x + 11, y + 5, x + 15, y + 6) | rect(x + 13, y + 7, x + 14, y + 9), "goldDark")
    lag = round(p.hair[0] * 0.6)  # the tassel swings with the curls
    if lag:
        low = (lay != px.CLEAR) & (px.YY > y + 5)
        moved = np.where(low, lay, px.CLEAR)
        lay[low] = px.CLEAR
        moved = px.shift(moved, lag, 0)
        lay[moved != px.CLEAR] = moved[moved != px.CLEAR]
    stamp(layer, lay, "ink")


def goggles(layer: Layer, c: Pt, p) -> None:
    t = _turn(p)
    x, y = c[0] + t * 1.5, c[1] - 10.5
    body = layer != px.CLEAR
    lay = blank()
    curve = y - 0.5 + ((px.XX - c[0]) / 16.0) ** 2 * 3
    paint(lay, body & (np.abs(px.YY - curve) <= 1.5), "accDark")
    stamp(layer, lay, "ink")
    if p.view == "back":
        return
    for dx in (-5.5, 5.5):
        lay = blank()
        frame = ellipse(x + dx, y, 4.9 if not (p.view == "side" and dx > 0) else 4.0, 4.6)
        lens = ellipse(x + dx, y, 3.1 if not (p.view == "side" and dx > 0) else 2.4, 2.9)
        paint(lay, frame, "acc")
        paint(lay, frame & ~px.shift(frame, 0, 1), "accLight")
        paint(lay, lens, "gold")
        paint(lay, lens & ~px.shift(lens, 0, -1), "goldDark")
        paint(lay, lens & ((px.XX - x - dx) + (px.YY - y) < -1.4), "white")
        stamp(layer, lay, "ink")


def crown(layer: Layer, c: Pt, p) -> None:
    t = _turn(p)
    x, y = c[0] + t, c[1] - 15
    lay = blank()
    m = rect(x - 9, y, x + 9, y + 4)
    for dx, h in ((-7.5, 4), (-4, 3), (0, 6), (4, 3), (7.5, 4)):
        m |= poly([(x + dx - 2.6, y + 1), (x + dx, y - h - 0.5), (x + dx + 2.6, y + 1)])
    paint(lay, m, "gold")
    paint(lay, m & (px.YY > y + 3), "goldDark")
    paint(lay, m & ~px.shift(m, -1, 0), "goldDark")
    for dx, col in ((-6, "red"), (0, "acc"), (6, "red")):
        paint(lay, rect(x + dx - 1, y + 1, x + dx + 1, y + 3), col)
    stamp(layer, lay, "ink")


# folder under public/mascot/v3 -> what he wears
OUTFITS: Dict[str, Optional[Callable]] = {"": None, "headphones": headphones, "gradcap": gradcap, "goggles": goggles, "crown": crown}
