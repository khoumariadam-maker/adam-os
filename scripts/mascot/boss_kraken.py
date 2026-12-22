"""Boss 1, the Cable Kraken: a knot of network cables that has had enough. Its face is a network socket."""
from __future__ import annotations

import math
from typing import List

import numpy as np

import px
from boss_kit import BLUE, C, RED, TAU, YELLOW, apart, bend, plug, tube, wave, webbing, wrapped
from px import Layer, Pt, blank, ellipse, line, paint, rect, rrect, stamp

# Where the arms leave the knot, which way they go, how long they are and their colour. Back ones first.
ARMS = [
    ((-17, -14), -2.4, 42, 1.5, RED, True), ((18, -14), -0.7, 40, -1.5, BLUE, True), ((-8, 17), 2.0, 38, -1.0, YELLOW, True), ((12, 18), 1.05, 38, 1.1, RED, True),
    ((-25, 0), 3.25, 44, -1.7, BLUE, False), ((26, 3), -0.1, 40, 1.9, YELLOW, False), ((-17, 17), 2.45, 38, 1.4, RED, False), ((20, 15), 0.62, 40, -1.3, RED, False),
]


def arms(fig: Layer, t: float, back: bool, lift: float, limp: float, pull: Pt) -> None:
    for k, ((x, y), angle, length, curl, tones, behind) in enumerate(ARMS):
        if behind != back:
            continue
        side = 1 if x > 0 else -1
        # Raised arms swing up over its head; limp ones hang.
        a = angle + (1.0 * lift * (1 if side < 0 else -1) if y < 13 else 0.55 * lift * (1 if side < 0 else -1))
        down = math.pi / 2 + (0.35 if side < 0 else -0.35)
        while a - down > math.pi:
            a -= TAU
        while down - a > math.pi:
            a += TAU
        a += (down - a) * limp
        c = curl * (1 - 0.7 * limp) * (1 - 0.35 * lift)
        pts = bend((C[0] + x + pull[0], C[1] + y + pull[1]), a, length * (1 + 0.1 * lift), c, 0.55 * (1 - 0.6 * limp), t + k * 0.13)
        (x0, y0), (x1, y1) = pts[-2], pts[-1]
        stamp(fig, plug((x1, y1), math.atan2(y1 - y0, x1 - x0)), "ink")
        stamp(fig, tube(pts, 7.4, tones, 5.0), "ink")


# The knot itself: loops of cable, each an arc across the ball. (centre, radii, tilt, colour)
LOOPS = [
    ((-4, -15), (24, 12), -0.25, RED), ((5, 14), (23, 12), 0.2, BLUE), ((-17, 2), (12, 22), 0.3, RED), ((17, -2), (12, 23), -0.25, YELLOW),
    ((3, -21), (19, 8), 0.18, BLUE), ((-8, 19), (18, 8), -0.3, YELLOW), ((11, 19), (15, 8), 0.45, RED), ((-20, -10), (10, 13), -0.6, YELLOW), ((21, 10), (9, 13), 0.5, RED), ((-22, 9), (8, 11), 0.4, BLUE),
]


def knot(fig: Layer, breath: float, pull: Pt) -> None:
    cx, cy = C[0] + pull[0], C[1] + pull[1]
    core = blank()
    paint(core, ellipse(cx, cy, 30 + breath, 28 + breath), "crimsonDark")
    stamp(fig, core, "ink")
    for (x, y), (rx, ry), tilt, tones in LOOPS:
        pts = []
        for i in range(19):
            a = TAU * i / 18
            u, v = math.cos(a) * (rx + breath * 0.6), math.sin(a) * (ry + breath * 0.6)
            pts.append((cx + x + u * math.cos(tilt) - v * math.sin(tilt), cy + y + u * math.sin(tilt) + v * math.cos(tilt)))
        stamp(fig, tube(pts, 6.2, tones), "ink")


FACES = ("calm", "angry", "tired", "hurt", "bound")


def face(fig: Layer, mood: str, t: float, pull: Pt, jaw: float) -> None:
    """A network socket for a mouth, with its gold pins for teeth, and two link lights for eyes."""
    cx, cy = C[0] + pull[0], C[1] + pull[1]
    lay = blank()
    paint(lay, rrect(cx - 18, cy - 14, cx + 18, cy + 15 + jaw), "slate")
    paint(lay, rect(cx - 17, cy - 14, cx + 17, cy - 13), "steel")
    paint(lay, rect(cx - 18, cy - 12, cx - 17, cy + 13 + jaw), "steel")
    paint(lay, rect(cx - 16, cy + 14 + jaw, cx + 17, cy + 15 + jaw), "ink")
    stamp(fig, lay, "ink")
    # The mouth: a socket with its notch.
    top = cy - 1
    hole = rect(cx - 13, top, cx + 13, cy + 9 + jaw) | rect(cx - 6, cy + 9 + jaw, cx + 6, cy + 12 + jaw)
    paint(fig, px.grow(hole), "ink")
    paint(fig, hole, "shirt")
    teeth = 6 if mood in ("angry", "hurt") else 5
    for k in range(8):
        x = cx - 12 + 3 * k
        drop = teeth - (1 if k % 2 else 0)
        paint(fig, rect(x, top, x + 2, top + drop), "goldDark")
        paint(fig, rect(x, top, x + 1, top + drop), "yellow")
        paint(fig, rect(x, top, x + 2, top + 1), "volt")
    if mood == "tired":  # out of breath: the tongue hangs out, and the data shows in its throat
        glow = ellipse(cx, cy + 9 + jaw * 0.6, 8.5, 3.4 + 0.5 * math.sin(TAU * 2 * t)) & hole
        paint(fig, glow, "green")
        paint(fig, ellipse(cx - 1, cy + 8.6 + jaw * 0.6, 4.6, 1.8) & hole, "plug")
        tongue = rrect(cx - 3, cy + 7 + jaw, cx + 4, cy + 19 + jaw + round(math.sin(TAU * t)))
        paint(fig, px.grow(tongue), "ink")
        paint(fig, tongue, "red")
        paint(fig, tongue & (px.XX < cx), "pink")
    # Eyes.
    for s in (-1, 1):
        ex, ey = cx + 9 * s, cy - 8
        box_ = rrect(ex - 6, ey - 4, ex + 6, ey + 4)
        paint(fig, px.grow(box_), "ink")
        if mood == "hurt":
            paint(fig, box_, "shirt")
            for a, b in (((ex - 4, ey - 3), (ex + 3, ey + 2)), ((ex + 3, ey - 3), (ex - 4, ey + 2))):
                m = line(a, b)
                paint(fig, m | px.shift(m, 1, 0), "white")
            continue
        dark, body, light = {"calm": ("shirt", "green", "plug"), "angry": ("crimson", "red", "pink"), "bound": ("crimson", "red", "pink"), "tired": ("amberDark", "amber", "amberLight")}[mood]
        blink = mood == "calm" and 0.9 < t % 1.0
        paint(fig, box_, dark)
        if not blink:
            paint(fig, rrect(ex - 5, ey - 3, ex + 5, ey + 3), body)
            paint(fig, rect(ex - 4, ey - 3, ex - 1, ey - 1), light)
            paint(fig, rect(ex - 1 - 2 * (mood != "tired"), ey, ex + 2 - 2 * (mood != "tired"), ey + 3), "ink")  # the pupil looks at him
        # A cable bent into an eyebrow.
        lift = {"calm": 0, "angry": 3, "tired": -2, "bound": 2}[mood]
        a, b = (ex - 7, ey - 6 + (lift if s > 0 else 0)), (ex + 7, ey - 6 + (lift if s < 0 else 0))
        if lift < 0:
            a, b = (ex - 7, ey - 6 + (0 if s > 0 else 2)), (ex + 7, ey - 6 + (0 if s < 0 else 2))
        stamp(fig, tube([a, b], 4.2, YELLOW), "ink")


def kraken(t: float, mood: str = "calm", lift: float = 0.0, limp: float = 0.0, pull: Pt = (0.0, 0.0), jaw: float = 0.0, breath: float = 0.0) -> Layer:
    fig = blank()
    arms(fig, t, True, lift, limp, (pull[0] * 0.5, pull[1] * 0.5))
    knot(fig, breath, pull)
    face(fig, mood, t, pull, jaw)
    arms(fig, t, False, lift, limp, pull)
    px.outline(fig)
    return fig


def idle() -> List[Layer]:
    return [kraken(i / 16, "calm", breath=0.7 * wave(i / 16), jaw=0.0) for i in range(16)]


def windup() -> List[Layer]:
    """Arms up, jaw open: something is coming. 0-4 raise, 5-10 repeat."""
    up = [0.25, 0.6, 0.9, 1.1, 1.0]
    out = [kraken(i / 12, "angry", lift=k, jaw=round(3 * k), breath=k) for i, k in enumerate(up)]
    return out + [kraken((5 + i) / 12, "angry", lift=1.0 + 0.06 * wave(i / 3), jaw=3 + i % 2, breath=1.0, pull=(0.6 if i % 2 else -0.6, 0)) for i in range(6)]


def strike() -> List[Layer]:
    """Thrown forward (to the left, at him), then back."""
    keys = [(-6, 0.9, 5), (-9, 0.5, 6), (-7, 0.35, 5), (-4, 0.2, 3), (-2, 0.1, 1), (0, 0.0, 0)]
    return [kraken(0.4 + i / 14, "angry", lift=k, jaw=j, pull=(x, 0)) for i, (x, k, j) in enumerate(keys)]


def tired() -> List[Layer]:
    return [kraken(i / 14, "tired", limp=0.72, jaw=4 + round(1.2 * wave(2 * i / 14)), breath=1.2 * wave(2 * i / 14), pull=(0, 2 + wave(2 * i / 14))) for i in range(14)]


def hit() -> List[Layer]:
    return [kraken(0.1 + i / 20, "hurt", limp=0.3, jaw=3, pull=(x, y)) for i, (x, y) in enumerate(((5, -2), (7, -1), (3, 1), (-1, 1)))]


def bound() -> List[Layer]:
    """Wrapped up and fighting it."""
    return [wrapped(kraken(i / 8, "bound", limp=0.85, jaw=1 + i % 2, pull=((2, -1, -2, 1)[i % 4], 0)), (2, -1, -2, 1)[i % 4]) for i in range(8)]


def down() -> List[Layer]:
    """It loses its grip on itself: a shudder, then the whole knot falls apart into pixels."""
    out = [kraken(0.1 + i / 9, "hurt", limp=0.4 + 0.1 * i, jaw=4, pull=((3, -3)[i % 2], 0)) for i in range(5)]
    return out + apart(kraken(0.7, "hurt", limp=0.9, jaw=4), 13, 21)


MOVES = {"idle": (idle, 10, True), "windup": (windup, 14, False), "strike": (strike, 16, False), "tired": (tired, 10, True), "hit": (hit, 16, False), "bound": (bound, 12, True), "webbing": (webbing, 1, False), "down": (down, 9, False)}
