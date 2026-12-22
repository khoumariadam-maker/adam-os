"""A small orange cat, drawn the same way he is: from joints, not from a picture."""
from __future__ import annotations

import math
from dataclasses import dataclass, replace
from typing import Tuple

import px
from px import Layer, blank, ellipse, limb, line, paint, poly, rect, stamp


@dataclass
class Cat:
    x: float = 0.0  # middle of the body
    y: float = px.GROUND  # what it stands on
    face: int = 1  # 1 looks right, -1 left
    pose: str = "walk"  # walk, sit, leap or loaf
    step: float = 0.0  # 0..1, where it is in its stride
    tail: float = 0.0  # -1..1, the tail's swing
    hx: float = 0.0  # head, relative to where the pose puts it
    hy: float = 0.0
    tilt: float = 0.0
    eyes: str = "open"  # open, shut (content) or wide
    low: float = 0.0  # crouched by this much
    rise: float = 0.0  # degrees, nose up (leap)
    ear: int = 0  # an ear flicks

    def but(self, **kw) -> "Cat":
        return replace(self, **kw)


def _fur(m, stripes=()) -> Layer:
    lay = blank()
    paint(lay, m, "amber")
    paint(lay, m & ~px.shift(m, 0, 1), "amberLight")
    paint(lay, m & ~px.shift(m, 0, -1), "amberDark")
    for s in stripes:
        paint(lay, s & m, "amberDark")
    return lay


def _head(x: float, y: float, c: Cat) -> Layer:
    lay = blank()
    x, y = float(round(x)), float(round(y))
    skull = ellipse(x, y, 5.8, 4.7)
    for s in (-1, 1):
        up = 0 if not (c.ear and s == c.ear) else 1
        ear = poly([(x + s * 5.6, y - 1), (x + s * (5.4 + up), y - 7.6 + up * 2), (x + s * 1.2, y - 3.6)])
        paint(lay, ear, "amber")
        paint(lay, ear & rect(x + s * 3.5 - 0.6, y - 6 + up, x + s * 3.5 + 0.6, y - 3), "rose")
    paint(lay, skull, "amber")
    paint(lay, skull & ~px.shift(skull, 0, 1), "amberLight")
    for dx in (-2, 0, 2):  # forehead stripes
        paint(lay, rect(x + dx - 0.5, y - 5, x + dx + 0.5, y - (2.5 if dx == 0 else 3.4)) & skull, "amberDark")
    paint(lay, ellipse(x, y + 2.4, 3.2, 1.9) & skull, "cream")
    paint(lay, rect(x - 0.6, y + 1, x + 0.6, y + 2), "rose")
    for s in (-1, 1):
        ex = x + s * 3 - 0.5
        if c.eyes == "shut":
            paint(lay, rect(ex - 1, y + 0, ex + 2, y + 1), "ink")
            paint(lay, rect(ex, y - 1, ex + 1, y), "ink")
            paint(lay, rect(ex, y + 0, ex + 1, y + 1), "amber")
        else:
            paint(lay, rect(ex - (0.4 if s < 0 else 0), y - 1.5, ex + (1 if s < 0 else 1.4), y + 1), "ink")
            if c.eyes == "wide":
                paint(lay, rect(ex - 1, y - 2, ex + 2, y + 1.4), "ink")
            paint(lay, rect(ex, y - 2, ex + 1, y - 1), "white")
    return px.rotate(lay, c.tilt, (x, y + 4)) if c.tilt else lay


def _collar(x: float, y: float, s: int) -> Layer:
    lay = blank()
    paint(lay, rect(x - 3, y, x + 3, y + 1.4), "cobalt")
    paint(lay, rect(x - 1 + s, y + 1, x + 1 + s, y + 3), "yellow")
    return lay


def _tail(fig: Layer, pts, w: float = 2.8) -> None:
    m = limb(pts, [w] * len(pts))
    lay = _fur(m)
    paint(lay, m & ellipse(pts[-1][0], pts[-1][1], 2.2, 2.2), "cream")
    stamp(fig, lay, "ink")


def paint_cat(fig: Layer, c: Cat) -> None:
    x, g, f = float(round(c.x)), float(round(c.y)), c.face
    if c.pose == "loaf":
        breath = 0.6 * c.step
        body = ellipse(x, g - 3.4 - breath / 2, 8.6, 4.0 + breath / 2) & (px.YY < g)
        _tail(fig, [(x - f * 7, g - 2), (x - f * 9.5, g - 1.4 - c.tail), (x - f * 5, g - 1)])
        stamp(fig, _fur(body, [rect(x - f * k - 0.5, g - 9, x - f * k + 0.5, g - 5) for k in (0, 3, 6)]), "ink")
        stamp(fig, _head(x + f * 5 + c.hx, g - 5 + c.hy, c), "ink")
        return
    if c.pose == "sit":
        body = ellipse(x, g - 5, 5.6, 5.4) & (px.YY < g) | poly([(x - 4, g - 5), (x + 4, g - 5), (x + f * 2 + 3, g - 11), (x + f * 2 - 3, g - 11)])
        t = c.tail
        _tail(fig, [(x - f * 4, g - 1.8), (x - f * 9, g - 2.2), (x - f * (11 + t), g - 5 - abs(t)), (x - f * (10 - 2 * t), g - 8 - t)])
        lay = _fur(body, [rect(x - f * 5 - 1.5, g - k, x - f * 5 + 2.5, g - k + 1) for k in (8, 6, 4)])
        paint(lay, ellipse(x + f * 3, g - 6, 2.0, 3.6) & body, "cream")
        stamp(fig, lay, "ink")
        paws = blank()
        paint(paws, rect(x + f * 3 - 2.6, g - 2, x + f * 3 + 2.6, g), "cream")
        stamp(fig, paws, "ink")
        stamp(fig, _collar(x + f * 2, g - 11, f), None)
        stamp(fig, _head(x + f * 2 + c.hx, g - 15 + c.hy, c), "ink")
        return
    leap = c.pose == "leap"
    lay_all = blank()
    by = g - 7.4 + c.low
    rx = 8.4 if leap else 7.4
    s = math.sin(math.tau * c.step)

    def leg(dx: float, swing: float, far: bool) -> None:
        up = max(0.0, math.cos(math.tau * c.step + (math.pi if swing < 0 else 0))) * 1.6 if not leap else 0
        top = (x + dx, by + 1.6)
        end = (x + dx + (4.5 * f * (1 if dx * f > 0 else -1) if leap else swing * 2.4), g - 1.2 - up - (3 if leap else 0))
        m = limb([top, end], [3.2, 2.4])
        lay = blank()
        paint(lay, m, "amberDark" if far else "amber")
        paint(lay, m & ellipse(end[0], end[1] + 0.4, 1.9, 1.5), "cream")
        stamp(lay_all, lay, "ink")

    leg(f * 5.4, -s, True)
    leg(-f * 4.2, s, True)
    t = c.tail
    if leap:
        _tail(lay_all, [(x - f * 7, by), (x - f * 12, by + 2), (x - f * 15, by + 1)])
    else:
        _tail(lay_all, [(x - f * 6.5, by - 1), (x - f * 9.5, by - 4), (x - f * (9 + t), by - 9), (x - f * (10 + 2.4 * t), by - 12.5)])
    body = ellipse(x, by, rx, 3.9 if not leap else 3.5)
    lay = _fur(body, [rect(x - f * k - 0.5, by - 5, x - f * k + 0.5, by - 0.6) for k in (-1, 2, 5)])
    stamp(lay_all, lay, "ink")
    leg(f * 4.2, s, False)
    leg(-f * 5.4, -s, False)
    stamp(lay_all, _collar(x + f * 6, by - 3, f), None)
    stamp(lay_all, _head(x + f * 8.4 + c.hx, by - 5.2 + c.hy, c), "ink")
    if c.rise:
        lay_all = px.rotate(lay_all, -f * c.rise, (x, by))
    stamp(fig, lay_all, "ink")


def cat(c: Cat):
    """Painter for Pose.under or Pose.over."""
    return lambda fig, rig: paint_cat(fig, c)


def cat_on_head(c: Cat, dx: float = 0.0, sink: float = 0.0):
    """Riding in his hair: it goes where his head goes."""
    def f(fig, rig):
        paint_cat(fig, c.but(x=rig.head[0] + dx, y=rig.head[1] - 17 + sink))
    return f
