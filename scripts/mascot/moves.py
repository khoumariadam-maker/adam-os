"""All of his moves. A move is a function that returns its poses, one per frame.

Rules the moves follow: wind up before anything fast, go past the target and settle, hold the
poses that tell the story, travel in arcs, and let the curls arrive last (see `follow`).
"""
from __future__ import annotations

import math
import random
from typing import Callable, Dict, List, Tuple

import px
import scenes
import overclock
import stunts
from body import Pose
from bookends import CROUCH, READY, SMILE, TADA, bare, get_up, puffs, sit_down, staged, swish
from flight import FLIGHT, GRIP
from props import ART, arc, at_hand, behind, bench, bits, board, bubble, dust, glow, held_heart, iron, laptop, rising, shades, sign, tears
from timing import EASE, P, S, TAU, add, cos, follow, sin, tween


# ------------------------------------------------------------------------------------- idle

def _breath(i: int, n: int, base: Pose = P()) -> Pose:
    t = i / n
    b = 0.5 - 0.5 * cos(t)
    late = 0.5 - 0.5 * cos(t - 0.12)
    return base.but(chest=base.chest + b, hy=base.hy + (b - late),
                    lh=(base.lh[0] - 0.7 * late, base.lh[1] - 0.6 * late), rh=(base.rh[0] + 0.7 * late, base.rh[1] - 0.6 * late))


def idle():
    n = 40
    ps = [_breath(i % 20, 20) for i in range(n)]
    for i, e in ((15, "half"), (16, "shut"), (17, "half"), (31, "half"), (32, "shut"), (33, "shut"), (34, "half")):
        ps[i] = ps[i].but(eyes=e)
    for i in range(22, 31):  # a small glance, so he is never a loop of two frames
        ps[i] = ps[i].but(yaw=1.0)
    return ps


def blink():
    return [P(eyes=e) for e in ("half", "shut", "shut", "half", "open")]


def _look(s):
    return [_breath(i, 16, P(yaw=2.0 * s, hx=1.0 * s, tilt=2.0 * s)) for i in range(16)]


# ----------------------------------------------------------------------------------- walking

def _gait(n: int, stride: float, lift: float, stance: float, swing: float, bob: float, lean: float, arm: float, flight: float, **kw):
    """Feet slide back at a constant speed while they carry him, and swing forward in an arc."""
    ps = []
    for i in range(n):
        def foot(ph):
            ph %= 1.0
            if ph < stance:
                u = ph / stance
                return (stride * (1 - 2 * u), 0.0), 0.0 if u > 0.18 else -14.0 * (1 - u / 0.18) * swing
            u = (ph - stance) / (1 - stance)
            e = EASE["io"](u)
            return (-stride + 2 * stride * e, lift * math.sin(math.pi * u) ** 0.8), (34 * (1 - u) - 14 * u) * swing
        t = i / n
        (rf, rt), (lf, lt) = foot(t), foot(t + 0.5)
        up = abs(sin(t - 0.02 if flight else t - 0.06))
        air = max(0.0, flight * abs(sin(t + 0.23)) - flight * 0.35) if flight else 0.0
        a = sin(t + 0.25)  # opposite arm to leg
        ps.append(P(view="side", rf=rf, lf=lf, rt=rt, lt=lt, hip=bob * (1 - up), air=air, lean=lean, hx=1.0 if lean else 0.0,
                    rh=(-arm * a + (1 if flight else 0.5), (6.5 if flight else 10.2) - abs(a) * (3.0 if flight else 1.0)),
                    lh=(arm * a + (2 if flight else 0.0), (6.5 if flight else 10.2) - abs(a) * (3.0 if flight else 1.0)),
                    rs="fist", ls="fist", rz="side", lz="back", tilt=1.5 * sin(2 * t) if not flight else 3.0, **kw))
    return ps


def walk():
    return follow(_gait(8, 6.5, 3.6, 0.55, 1.0, 2.4, 1.0, 7.0, 0.0), True)


def run():
    ps = _gait(8, 8.0, 5.0, 0.4, 1.0, 2.4, 3.0, 7.0, 3.0, mouth="grin")
    ps = add(ps, lambda i: {"fx": (sign("puff" if i % 4 < 2 else "puffS", 30 - 4 * (i % 4), 69 - (i % 4), False), sign("dash", 20 - (i * 5) % 14, 44 + (i % 3) * 7, False))})
    return follow(ps, True)


def skate():
    n = 12
    ps = []
    for i in range(n):
        t = i / n
        ps.append(P(view="side", air=6.0, hip=3.5 + 1.2 * sin(t), lean=2.0, hx=1.0, tilt=3 + 3 * sin(t), lf=(6, 0), rf=(-6, 0),
                    rh=(-9, 2 + 2.5 * sin(t + 0.2)), lh=(10, -1 + 2.5 * sin(t + 0.6)), rs="open", ls="flat", lz="back", mouth="grin", hair=(-1.6, 0),
                    under=(board(0, i % 4),),
                    fx=tuple(sign("dash", 24 - ((i * 5 + k * 11) % 22), 46 + k * 9, False) for k in range(3))))
    return follow(ps, True)


# ---------------------------------------------------------------------------- jumps and falls

UP = dict(lh=(-8.0, -7.0), rh=(8.0, -7.0), ls="open", rs="open", lz="front", rz="front")


def hop():
    return follow(tween(
        9,
        (0, P(), "out"),
        (2, P(hip=4, chest=-2, lh=(-5, 9), rh=(5, 9), eyes="squint", hy=1), "snap"),
        (3, P(hip=-1, chest=1, air=1, lh=(-7, 3), rh=(7, 3), eyes="open"), "out"),
        (5, P(hip=0, chest=1, air=3, lf=(1, 2), rf=(-1, 2), mouth="grin", eyes="happy", **UP), "io"),
        (7, P(hip=3, chest=-2, hy=1, lh=(-6, 7), rh=(6, 7), eyes="happy"), "io"),
        (8, P(), "lin"),
    ), False)


def backflip():
    n = 14
    crouch = P(hip=5, chest=-2, hy=1, lh=(-3, 10), rh=(3, 10), eyes="squint", view="side", lean=2)
    ps = tween(
        n,
        (0, S, "out"), (2, crouch, "snap"),
        (3, P(view="side", hip=-1, chest=1, lh=(5, -7), rh=(4, -7), lz="back", rz="front", ls="fist", rs="fist", mouth="grin", rot=-12), "lin"),
        (11, P(view="side", hip=1, lh=(6, 4), rh=(4, 6), mouth="grin", rot=-360), "io"),
        (12, P(view="side", hip=5, chest=-2, hy=1, lh=(6, 4), rh=(-6, 6), mouth="grin"), "io"), (13, S.but(hip=1, mouth="smile"), "lin"),
    )
    for i in range(4, 11):  # tuck
        k = math.sin(math.pi * (i - 3) / 8)
        ps[i] = ps[i].but(hip=1, lf=(3 + 5 * k, 5 * k), rf=(1 + 5 * k, 5 * k), lt=-30.0 * k, rt=-30.0 * k, lh=(7, 8), rh=(8, 8), rz="side", rs="fist", ls="fist", eyes="squint" if i in (6, 7) else "open")
    end = tween(12, (0, P(hip=2, chest=-1, yaw=2.0, lh=(-4, 7), rh=(4, 7), eyes="happy", mouth="grin"), "snap"), (2, TADA.but(chest=2), "io"), (4, TADA, "io"), (8, TADA.but(chest=1), "io"), (11, SMILE, "lin"))
    def fx(i):
        if 2 <= i <= 4 or 12 <= i <= 14:
            return (dust(48, (i - (1 if i < 9 else 11)) / 4),)
        if 5 <= i <= 10:  # the path of his feet
            a = 90 - (i - 3) * 45
            return (arc(48, 44, 29, a + 95, a + 10),)
        return (sign("spark" if i % 2 else "sparkS", 78, 20), sign("sparkS", 14, 22)) if 16 <= i <= 20 else ()
    return follow(add(ps + end, lambda i: {"fx": fx(i)}), False)


def fall():
    n = 6
    return [P(lh=(-9, -5 + 3 * sin(i / n)), rh=(9, -5 + 3 * sin(i / n + 0.5)), ls="wide", rs="wide", lz="front", rz="front", eyes="wide", mouth="laugh" if i % 6 < 3 else "o",
              lf=(-1 + 2 * sin(i / n + 0.3), 1 + sin(i / n)), rf=(1 + 2 * sin(i / n), 1 - sin(i / n)), hair=(sin(i / n) * 0.8, -2.6), tilt=3 * sin(i / n)) for i in range(n)]


def land():
    return follow(tween(
        6,
        (0, P(hip=6, chest=-3, hy=2, lh=(-8, 5), rh=(8, 5), ls="flat", rs="flat", eyes="squint", mouth="flat"), "out"),
        (2, P(hip=5, chest=-2, hy=1, lh=(-6, 8), rh=(6, 8), eyes="half", mouth="flat"), "io"),
        (4, P(hip=-0.6, chest=1.4, lh=(-4, 9), rh=(4, 9)), "io"),
        (5, P(), "lin"),
    ), False)


SWING_ANGLES = range(-32, 33, 8)
SWING_KICKS = 4


def _hold(i: int, n: int) -> Pose:
    """Hanging from a thread by one hand, legs loose."""
    l = sin(i / n)
    return P(view="side", air=4, x=-1.0, lean=1.0, hx=-1, tilt=-5, lh=(13, -9), ls="grip", lz="front", rh=(-6 - 2 * l, 6 - l), rs="open",
             lf=(-2 - 3 * l, 2.5 + l), rf=(-4 - 3 * sin(i / n - 0.2), 1.5 - l), lt=26, rt=34, mouth="smile", hair=(-1.0 * l, 0.6))


def dangle():
    return [_hold(i, 12).but(rot=2.0 * sin(i / 12) - 6, pivot=GRIP) for i in range(12)]


def swing():
    """Not played in a row: the site picks the angle from his real speed (9 angles, 4 leg kicks each)."""
    ps = []
    for a in SWING_ANGLES:
        for k in range(SWING_KICKS):
            p = _hold(k, SWING_KICKS)
            ps.append(p.but(rot=a - 6.0, pivot=GRIP, hair=(p.hair[0] + a * 0.05, 0.4), mouth="grin" if abs(a) > 12 else "smile", eyes="happy" if abs(a) > 20 else "open"))
    return ps


def tumble():
    """Thrown: he balls up and rolls through the air."""
    n = 8
    return [P(view="side", air=2, hip=2, chest=-2, lf=(8, 5), rf=(6, 6), lt=-30, rt=-30, lh=(8, 8), rh=(9, 8), ls="fist", rs="fist", lz="back", eyes="x" if i % 4 < 2 else "wide", mouth="laugh", rot=45.0 * i, hair=(-1.2, 0)) for i in range(n)]


def climb():
    n = 8
    ps = []
    for i in range(n):
        t = i / n
        s = sin(t)
        up = 0.5 + 0.5 * s
        ps.append(P(view="side", air=3 + 1.4 * abs(cos(t)), lean=1, hip=1.5 * up, tilt=-7, pitch=-1,
                    lh=(13, -11 + 8 * up), rh=(16, -3 - 8 * up), ls="grip", rs="grip", lz="front", rz="front",
                    lf=(7, 3 + 3 * (1 - up)), rf=(7, 2 + 3 * up), lt=-20, rt=-20, eyes="open", mouth="flat"))
    return follow(ps, True)


def hang():
    """Upside down on the thread, arms folded, curls pulled by gravity."""
    n = 16
    ps = []
    for i in range(n):
        s = sin(i / n)
        ps.append(P(rot=180 + 4 * s, hip=0, lf=(4, 0), rf=(-4, 1.5), lh=(8, 6), rh=(-8, 5), ls="none", rs="fist", hair=(1.2 * sin(i / n - 0.2), -2.4 + 0.4 * s),
                    eyes="shut" if i == 12 else "half" if i in (11, 13) else "happy" if i < 5 else "open", mouth="smile"))
    return ps


# ------------------------------------------------------------------------------------- mood

def wave():
    n = 12
    ps = []
    for i in range(n):
        s = sin(2 * i / n)
        d = cos(2 * i / n)  # fastest in the middle of the swing: that is where the streak goes
        ps.append(P(sway=-1, lean=-0.5, tilt=-5 + 1.5 * s, rh=(9 + 3.2 * s, -8 + 1.1 * abs(s)), rs="open", rz="front", eyes="happy", mouth="grin", chest=0.5 + 0.5 * s, lh=(-3, 10),
                    fx=(arc(64, 50, 25, -95 if d > 0 else -35, -62 if d > 0 else -64),) if abs(d) > 0.8 else ()))
    loop = follow(ps, True)
    up = bare(loop[0])
    return staged(loop, 5, ((0, P(), "out"), (2, P(hip=1.4, chest=-1, rh=(4, 11), rs="fist", eyes="shut", sway=1), "snap"), (3, up.but(rh=(11, -9), chest=1.4, tilt=-7), "io")),
                  6, ((1, up.but(rh=(8, -10), chest=1.4, eyes="happy"), "io"), (4, P(rh=(6, 8), hip=1, eyes="happy", mouth="smile"), "io")), lambda i: {"fx": swish(1, i, 3)})


def talk():
    """Explaining something: the mouth runs, one hand makes the point, then the other."""
    n = 24
    mouths = ("grin", "flat", "o", "smile", "grin", "calm", "laugh", "flat")
    ps = []
    for i in range(n):
        t = i / n
        a, b = max(0.0, sin(t)), max(0.0, -sin(t))
        nod = abs(sin(2 * t))
        ps.append(P(rh=(2 + 6 * a, 10.5 - 11 * a - 1.6 * a * sin(6 * t)), rs="open" if a > 0.3 else "relax", rz="front" if a > 0.6 else "side",
                    lh=(-2 - 6 * b, 10.5 - 10 * b - 1.6 * b * sin(6 * t)), ls="flat" if b > 0.3 else "relax", lz="front" if b > 0.6 else "side",
                    tilt=4 * sin(t + 0.1), hy=0.7 * nod, chest=0.6 * nod, sway=0.8 * sin(t), mouth=mouths[(i // 2) % 8], eyes="shut" if i in (11, 12) else "happy" if 18 <= i <= 21 else "open"))
    return follow(ps, True)


def robot():
    a = P(lh=(-9, 0), rh=(9, 0), ls="flat", rs="flat", eyes="squint", mouth="flat")
    seq = [a.but(rh=(6, -7), rz="front", tilt=0), a.but(rh=(6, -7), rz="front", yaw=2.0, lh=(-7, 8)), a.but(lh=(-6, -7), lz="front", yaw=2.0, rh=(7, 8)),
           a.but(lh=(-6, -7), lz="front", yaw=-2.0, rh=(7, 8), lean=-2), a.but(yaw=0.0, hip=3, lh=(-8, 5), rh=(8, 5)), a.but(yaw=0.0, lh=(-9, -3), rh=(9, 5), lz="front", lean=2)]
    out = []
    for i, k in enumerate(seq):
        jolt = k.but(chest=k.chest + 1, hy=-1)
        out += [jolt, k, k, k]
    loop = out
    a = bare(loop[0])
    off = P(chest=-2, hy=3, hip=1, pitch=2.0, lh=(-6, 9), rh=(6, 9), ls="flat", rs="flat", eyes="shut", mouth="flat")
    boot = lambda i: {"fx": (bits([(72, 24 - 4 * k, "green" if k < i - 9 else "slate") for k in range(3)]),)} if 7 <= i <= 12 else {}
    return staged(loop, 6, ((0, P(), "hold"), (1, P(chest=1, mouth="flat", eyes="wide"), "hold"), (2, P(chest=1, lh=(-6, 8), rh=(6, 8), ls="flat", rs="flat", mouth="flat", eyes="squint"), "hold"), (4, P(lh=(-9, 0), rh=(9, 0), ls="flat", rs="flat", eyes="squint", mouth="flat"), "hold")),
                  18, ((1, a.but(rh=(9, 0), rz="side"), "hold"), (3, off.but(hy=1, chest=0, eyes="half"), "hold"), (5, off, "lin"), (11, off.but(chest=-1.6), "hold"), (13, P(chest=1.4, eyes="wide", mouth="o", lh=(-5, 9), rh=(5, 9)), "io"), (15, P(eyes="happy", mouth="grin"), "io")), None, boot)


def celebrate():
    rnd = random.Random(7)
    conf = [(rnd.uniform(8, 86), rnd.uniform(0, 1), rnd.choice(["red", "yellow", "cobalt", "pink", "green", "cyan"]), rnd.uniform(-3, 3)) for _ in range(16)]
    n = 12
    keys = (
        (0, P(hip=4, chest=-2, hy=1, lh=(-6, 6), rh=(6, 6), ls="fist", rs="fist", eyes="happy", mouth="grin"), "snap"),
        (2, P(air=5, chest=1, eyes="happy", mouth="laugh", **UP), "out"),
        (5, P(air=9, chest=1, lf=(-3, 2), rf=(3, 2), eyes="happy", mouth="laugh", **UP), "in"),
        (9, P(air=0, hip=1, lh=(-9, -3), rh=(9, -3), ls="open", rs="open", lz="front", rz="front", eyes="happy", mouth="laugh"), "out"),
        (11, P(hip=4, chest=-2, hy=1, lh=(-7, 5), rh=(7, 5), ls="fist", rs="fist", eyes="happy", mouth="grin"), "io"),
    )
    ps = add(tween(n, *keys), lambda i: {"fx": (bits([(x + d * sin(i / n + y), 6 + ((y + i / n) % 1) * 70, c) for x, y, c, d in conf]),)})
    loop = follow(ps, True)
    up = P(air=7, chest=1, eyes="happy", mouth="laugh", **UP)
    # The confetti starts above him and, at the end, is left to fall.
    def shower(shift):
        return bits([(x + d * sin(shift + y), 6 + (y + shift) * 70, c) for x, y, c, d in conf if 6 < 6 + (y + shift) * 70 < 78])
    return staged(loop, 5, ((0, P(), "out"), (2, P(hip=5, chest=-2, hy=2, lh=(-3, 10), rh=(3, 10), ls="fist", rs="fist", eyes="shut", mouth="flat"), "io")),
                  12, ((2, up, "out"), (4, up.but(air=9), "in"), (7, CROUCH.but(eyes="happy", mouth="grin", lh=(-7, 5), rh=(7, 5), ls="fist", rs="fist"), "io"), (9, P(rh=(6, 0), rs="fist", rz="front", chest=1, eyes="happy", mouth="grin"), "io")),
                  lambda i: {"fx": (shower((i - 5) / 12),)} if i else {}, lambda i: {"fx": (shower((i + 1) / 12),) + puffs(6)(i)})


def love():
    n = 16
    ps = []
    for i in range(n):
        t = i / n
        beat = max(0, sin(2 * t)) ** 2
        ps.append(P(sway=1.6 * sin(t), tilt=6 * sin(t - 0.08), chest=beat, lh=(5, 5), rh=(-5, 5), ls="none", rs="none", eyes="heart", mouth="smile" if i % 8 < 5 else "kiss", over=(held_heart(beat > 0.4),),
                    fx=tuple(sign("heart" if k % 2 == 0 else "heartS", x + 2 * sin(t * 2 + k), 34 - ((i + k * 5) % 16) * 1.8) for k, x in enumerate((10, 80, 22)))))
    loop = follow(ps, True)
    gasp = P(chest=2, hy=-1, lh=(-7, 3), rh=(7, 3), ls="open", rs="open", lz="front", rz="front", eyes="wide", mouth="o", hair=(0, -1.0))
    kiss = P(rh=(0, 0), rs="palm", rz="front", lh=(3, 7), ls="fist", lz="front", eyes="shut", mouth="kiss", tilt=5)
    blow = kiss.but(rh=(11, -1), rs="flat", eyes="happy", lean=1, tilt=-3)
    return staged(loop, 7, ((0, P(), "out"), (1, READY, "snap"), (2, gasp, "io"), (4, gasp.but(eyes="heart", chest=1), "io")),
                  14, ((2, kiss, "io"), (5, kiss.but(chest=1.4), "snap"), (7, blow, "io"), (10, blow, "io")),
                  lambda i: {"over": (held_heart(True),) if i >= 5 else (), "fx": (sign("sparkS", 20, 20), sign("sparkS", 74, 18)) if i in (2, 3) else ()},
                  lambda i: {"over": (held_heart(False),) if i < 1 else (), "fx": (sign("heartB" if i > 8 else "heart", 66 + (i - 6) * 1.6 + 2 * sin(i / 6), 44 - (i - 6) * 4.4),) if 6 <= i <= 12 else ()})


def dizzy():
    n = 12
    ps = []
    for i in range(n):
        t = i / n
        orbit = [(48 + 19 * cos(t + k / 3), 17 + 4 * sin(t + k / 3)) for k in range(3)]
        ps.append(P(sway=2.4 * sin(t), lean=1.4 * sin(t - 0.1), hx=1.6 * sin(t - 0.2), hy=1 + 0.8 * cos(t), tilt=9 * sin(t - 0.2), hip=1.4 + cos(2 * t) * 0.6,
                    lh=(-6, 8 + sin(t)), rh=(6, 8 - sin(t)), ls="relax", rs="relax", eyes="spiral", mouth="wobble",
                    fx=tuple(sign("star", x - 2, y - 2) for x, y in orbit)))
    loop = follow(ps, True)
    a = bare(loop[0])
    shake = lambda s: P(yaw=3.0 * s, hx=1.0 * s, tilt=3.0 * s, eyes="squint", mouth="flat", hair=(-2.0 * s, 0), lh=(-4, 9), rh=(4, 9))
    return staged(loop, 6, ((0, P(), "io"), (2, P(sway=-2, tilt=-8, eyes="half", mouth="flat", lh=(-7, 6), rh=(5, 8), ls="open", rs="open"), "io"), (4, P(sway=2, tilt=8, eyes="half", mouth="wobble", lh=(-5, 8), rh=(7, 6), ls="open", rs="open", hip=1), "io")),
                  13, ((2, a.but(hip=1, tilt=0, eyes="shut", mouth="flat"), "snap"), (4, shake(1), "io"), (6, shake(-1), "io"), (8, shake(1), "io"), (10, P(eyes="wide", mouth="o", chest=1), "hold"), (11, P(eyes="shut", mouth="smile"), "hold")),
                  lambda i: {"fx": tuple(sign("sparkS", 48 + 17 * cos(i / 12 + k / 3) - 1, 17 + 4 * sin(i / 12 + k / 3)) for k in range(3)) if i >= 3 else ()},
                  lambda i: {"fx": tuple(sign("star" if i < 3 else "sparkS", 48 + (19 + 4 * i) * cos((i + 1) / 12 + k / 3) - 2, 17 + (4 + i) * sin((i + 1) / 12 + k / 3) - 2) for k in range(3)) if i < 5 else ()})


def surprised():
    return follow(tween(
        21,
        (0, P(hip=2, chest=-1, eyes="shut"), "snap"),
        (2, P(air=5, chest=2, hy=-1, lh=(-9, -3), rh=(9, -3), ls="wide", rs="wide", lz="front", rz="front", eyes="wide", mouth="o", lf=(-1, 0), rf=(1, 0), hair=(0, -1.5), fx=(sign("bang", 78, 14),)), "io"),
        (4, P(hip=2, chest=0, lh=(-8, 0), rh=(8, 0), ls="wide", rs="wide", lz="front", rz="front", eyes="wide", mouth="o", fx=(sign("bang", 78, 12),)), "io"),
        (6, P(chest=1, lh=(-8, -1), rh=(8, -1), ls="wide", rs="wide", lz="front", rz="front", eyes="wide", mouth="o", fx=(sign("bang", 78, 13),)), "lin"),
        (10, P(chest=1, lh=(-8, -1), rh=(8, -1), ls="wide", rs="wide", lz="front", rz="front", eyes="wide", mouth="o"), "io"),
        (13, P(rh=(-4, 5), rs="palm", rz="front", eyes="shut", mouth="o", chest=-1, hy=1), "io"), (17, P(rh=(-4, 5), rs="palm", rz="front", eyes="happy", mouth="smile", chest=0.6), "io"), (20, SMILE, "lin"),
    ), False)


def annoyed():
    n = 12
    ps = []
    for i in range(n):
        tap = 1 if i % 6 in (1, 2) else 0
        ps.append(P(lh=(8, 6), rh=(-9, 4.5), ls="none", rs="relax", eyes="angry", mouth="frown", tilt=-3, sway=-1, rf=(2, 0), rt=-16.0 * tap, chest=0.5 + 0.5 * sin(i / n), yaw=-1.0,
                    fx=(sign("vein", 70, 20 - (1 if i % 6 < 3 else 0)),)))
    a = bare(ps[0], fx=())
    huff = P(chest=2, hy=-1, pitch=-1.0, eyes="shut", mouth="flat", lh=(-3, 9), rh=(3, 9), ls="fist", rs="fist")
    return staged(ps, 5, ((0, P(), "io"), (2, huff, "io"), (4, a.but(lh=(5, 5), rh=(-5, 4), chest=0), "io")),
                  9, ((2, a.but(chest=2, eyes="shut"), "snap"), (4, a.but(chest=-2, hy=1, eyes="shut", mouth="o"), "io"), (6, P(eyes="half", mouth="flat", chest=-1, hy=1), "io")),
                  None, lambda i: {"fx": (sign("puff" if i < 6 else "puffS", 66 + (i - 4) * 4, 44 - (i - 4) * 1.5),) if 4 <= i <= 7 else ()})


def laugh():
    n = 8
    ps = []
    for i in range(n):
        b = 1 if i % 4 < 2 else 0
        ps.append(P(chest=1.0 - 2 * b, hy=0.5 * b, pitch=-1.0, tilt=-5 + 2 * sin(i / n), lh=(4, 8), rh=(-5, 8), ls="relax", rs="relax", eyes="happy", mouth="laugh", hip=b,
                    fx=(sign("drop", 27 - (i % 4), 30 - (i % 4)), sign("drop", 66 + (i % 4), 30 - (i % 4))) if i % 4 < 3 else ()))
    loop = follow(ps, True)
    snort = P(hip=1, chest=-1, hy=1, eyes="squint", mouth="flat", lh=(3, 3), rh=(-3, 3), ls="none", rs="palm", rz="front", lz="front")
    wipe = P(rh=(3, -5), rs="fist", rz="front", eyes="happy", mouth="grin", tilt=5, chest=0.6)
    return staged(loop, 7, ((0, P(), "io"), (2, snort, "io"), (3, snort.but(hy=0, chest=0), "io"), (4, snort, "io"), (5, P(chest=2, pitch=-2.0, lh=(-6, 4), rh=(6, 4), ls="open", rs="open", eyes="happy", mouth="laugh"), "io")),
                  12, ((2, P(chest=-1, hip=1, eyes="happy", mouth="grin", lh=(3, 8), rh=(-3, 8)), "io"), (4, wipe, "io"), (7, wipe.but(rh=(6, -6)), "io"), (9, P(chest=1.4, eyes="shut", mouth="o"), "io")),
                  None, lambda i: {"fx": (sign("drop", 72 + (i - 5) * 2, 26 + (i - 5) * 3),) if 5 <= i <= 7 else ()})


def cry():
    n = 12
    ps = []
    for i in range(n):
        sob = max(0.0, sin(2 * i / n))
        ps.append(P(chest=-1 + 1.6 * sob, hy=1 - sob, pitch=1.0, tilt=-3, lh=(1, 9), rh=(-1, 9), ls="fist", rs="fist", eyes="sad", mouth="wobble" if i % 4 < 2 else "frown", over=(tears(i % 4),),
                    fx=(sign("drop", 32 - i % 6, 58 + (i % 6) * 2), sign("drop", 61 + i % 6, 58 + ((i + 3) % 6) * 2))))
    loop = follow(ps, True)
    a = bare(loop[0])
    sniff = P(pitch=1.0, hy=1, chest=-1, eyes="sad", mouth="frown")
    wipe = P(rh=(-1, -3), rs="fist", rz="front", eyes="shut", mouth="wobble", tilt=-4, hy=1)
    return staged(loop, 8, ((0, P(), "io"), (3, sniff, "io"), (4, sniff.but(chest=1, hy=0, mouth="wobble"), "snap"), (6, sniff, "io")),
                  14, ((2, a.but(chest=1.4, eyes="shut", mouth="flat", lh=(-2, 10), rh=(1, 8)), "io"), (4, wipe, "io"), (7, wipe.but(rh=(4, -3), tilt=2), "io"), (9, P(eyes="sad", mouth="flat", chest=1), "io"), (11, P(eyes="open", mouth="flat", chest=-0.5), "io")),
                  lambda i: {"fx": (sign("drop", 36, 52 + (i - 5) * 4),) if i >= 5 else ()}, lambda i: {"fx": (sign("sparkS", 74, 40),) if i in (8, 9) else ()})


def facepalm():
    hand = dict(rh=(-1, -7), rs="palm", rz="front")
    return follow(tween(
        27,
        (0, P(), "out"), (2, P(rh=(9, 2), rs="open", rz="front", tilt=4, eyes="open", mouth="flat"), "in"),
        (4, P(eyes="shut", mouth="frown", tilt=-3, pitch=2, hy=1, hip=1, **hand), "snap"),
        (6, P(eyes="shut", mouth="frown", tilt=-1, pitch=1, chest=1, **hand), "io"),
        (10, P(eyes="shut", mouth="frown", tilt=-5, pitch=2, chest=-1, hy=1, lean=-1, **hand), "io"),
        (15, P(eyes="shut", mouth="flat", tilt=-5, pitch=2, chest=-1, hy=1, lean=-1, **hand), "io"),
        (19, P(eyes="half", mouth="flat", tilt=-3, pitch=1, chest=1, rh=(0, 0), rs="palm", rz="front"), "io"),  # drags it down
        (22, P(eyes="half", mouth="o", chest=-1, hy=1, rh=(3, 7), tilt=3), "io"), (26, P(mouth="flat"), "lin"),
    ), False)


def shrug():
    up = P(chest=2, hy=1, lh=(-10, 1), rh=(10, 1), ls="flat", rs="flat", lz="front", rz="front", tilt=9, eyes="half", mouth="flat", lb=1, rb=1)
    return follow(tween(12, (0, P(), "out"), (2, P(hip=1, chest=-1, lh=(-3, 10), rh=(3, 10)), "snap"), (4, up, "io"), (7, up.but(chest=1.4), "io"), (9, up.but(chest=1.4), "io"), (11, P(mouth="flat"), "lin")), False)


def thumbs_up():
    end = P(rh=(9, -4), rs="thumb", rz="front", eyes="open", eyes2="happy", mouth="grin", tilt=-6, sway=-1)
    shine = lambda i: (sign("spark" if i % 4 < 2 else "sparkS", 72, 26),) if 5 <= i < 18 else ()
    return follow(add(tween(26, (0, P(), "out"), (2, P(hip=2, chest=-1, rh=(4, 11), rs="fist", eyes="shut"), "snap"), (4, end.but(rh=(11, -5), chest=1), "io"), (6, end, "lin"), (18, end.but(chest=0.6), "io"), (21, P(rh=(5, 9), hip=1, eyes="happy", mouth="smile"), "io"), (25, SMILE, "lin")), lambda i: {"fx": shine(i) + swish(1, i, 3)}), False)


def cool():
    ps = tween(
        39,
        (0, P(), "io"), (4, P(rh=(3, 11), eyes="open", pitch=-1), "io"),
        (9, P(eyes="shut", pitch=0, hy=0), "snap"), (10, P(hy=1, chest=-1, mouth="flat"), "out"), (12, P(lh=(8, 6), rh=(-9, 4.5), ls="none", rs="relax", tilt=5, mouth="smile", sway=1), "io"),
        (15, P(lh=(8, 6), rh=(-9, 4.5), ls="none", rs="relax", tilt=8, mouth="grin", sway=2), "io"),
        (26, P(lh=(8, 6), rh=(-9, 4.5), ls="none", rs="relax", tilt=6, mouth="grin", sway=2, chest=1), "io"), (29, P(rh=(2, -5), rs="point", rz="front", mouth="smile", tilt=-3), "io"),  # a finger pushes them back up
        (32, P(rh=(2, -8), rs="point", rz="front", pitch=-1.0, mouth="grin", eyes="happy", chest=1), "io"), (38, SMILE, "lin"),
    )

    def extra(i):
        if i < 3:
            return {}
        if i < 9:
            return {"fx": (sign("shades", 36, 2 + (i - 3) * 6.0, False),)}
        if i >= 32:
            return {"fx": (sign("shades", 36, 30 - (i - 31) * 9.0, False),) if i < 35 else (sign("sparkS", 46, 2),) if i < 37 else ()}
        glint = ()
        if 13 <= i <= 28:
            glint = (sign("spark" if i % 6 in (2, 3) else "sparkS", 76, 26),)
        return {"face": (shades(),), "eyes": "none", "fx": glint}
    return follow(add(ps, extra), False)


def flex():
    a = P(lh=(-9, -5), rh=(9, -5), ls="fist", rs="fist", lz="front", rz="front", eyes="angry", mouth="grin")
    n = 16
    ps = tween(n, (0, a, "io"), (3, a.but(hip=2, chest=-1, lh=(-10, 1), rh=(10, 1)), "snap"), (5, a.but(chest=2, lh=(-7, -7), rh=(7, -7), tilt=5), "io"), (8, a.but(chest=1, tilt=5), "io"),
               (11, a.but(hip=2, chest=-1, lh=(-10, 1), rh=(10, 1)), "snap"), (13, a.but(chest=2, lh=(-7, -7), rh=(7, -7), tilt=-5), "io"), (16, a, "lin"))
    loop = follow(add(ps, lambda i: {"fx": (sign("spark", 14, 30), sign("sparkS", 78, 26)) if i in (5, 6) else (sign("sparkS", 15, 26), sign("spark", 76, 30)) if i in (13, 14) else ()}), True)
    return staged(loop, 6, ((0, P(), "out"), (2, P(hip=2, chest=-1, lh=(-3, 9), rh=(3, 9), ls="fist", rs="fist", eyes="shut"), "io"), (4, a.but(chest=2, lh=(-12, -3), rh=(12, -3)), "io")),
                  12, ((2, a.but(eyes="happy", rh=(6, -5), yaw=2.0, tilt=5, mouth="kiss"), "io"), (6, a.but(eyes="shut", rh=(6, -5), yaw=2.0, tilt=7, mouth="kiss"), "io"), (9, P(eyes="happy", mouth="grin", chest=1), "io")),
                  lambda i: {"fx": swish(1, i, 4) + swish(-1, i, 4)}, lambda i: {"fx": (sign("heartS", 78, 26 - i),) if 5 <= i <= 9 else ()})


# ------------------------------------------------------------------------------------ fidgets

def stretch():
    top = P(chest=2, hy=0, lh=(-8, -11), rh=(8, -11), ls="fist", rs="fist", lz="front", rz="front", eyes="shut", mouth="yawn", tilt=0, lf=(-1, 0), rf=(1, 0))
    return follow(tween(20, (0, P(), "out"), (3, P(hip=2, chest=-1, lh=(-6, 6), rh=(6, 6), ls="fist", rs="fist", eyes="half"), "io"), (7, top, "io"), (10, top.but(lean=-2, tilt=-7), "io"), (14, top.but(lean=2, tilt=7), "io"),
                        (17, P(hip=2, chest=-1, eyes="happy", mouth="smile", lh=(-5, 9), rh=(5, 9)), "io"), (19, P(mouth="smile"), "lin")), False)


def yawn():
    big = P(rh=(-3, -2), rs="flat", rz="front", chest=2, pitch=-2, tilt=-5, eyes="shut", mouth="yawn")
    return follow(tween(20, (0, P(eyes="half"), "io"), (5, big.but(rh=(-2, 2), chest=1, mouth="o"), "io"), (8, big, "io"), (13, big.but(chest=2.4, tilt=-7), "io"), (17, P(eyes="half", hip=1, chest=-1, hy=1), "io"), (19, P(eyes="half"), "lin")), False)


def scratch():
    n = 8
    loop = follow([P(tilt=7, sway=1, rh=(9.5 + (1.3 if i % 2 else -0.6), -11.5 + (1.5 if i % 2 else 0)), rs="wide", rz="front", eyes="half", eyes2="open", mouth="flat", yaw=-1.0, hair=(0.9 if i % 2 else -0.9, 0),
                     fx=(sign("what", 16, 20 - (1 if i < 4 else 0)),)) for i in range(n)], True)
    a = bare(loop[0])
    return staged(loop, 4, ((0, P(), "io"), (2, a.but(rh=(9, 0), tilt=3), "io")), 7, ((1, a.but(rh=(8, -8), eyes="open", eyes2=None), "io"), (4, P(chest=1.4, lh=(-6, 6), rh=(6, 6), ls="flat", rs="flat", tilt=-4, eyes="half", mouth="flat"), "io")))


def sneeze():
    wind = P(chest=2, pitch=-2, tilt=-8, eyes="shut", mouth="o", lh=(-5, 7), rh=(5, 7), hy=-1)
    boom = P(hip=4, chest=-3, hy=3, pitch=2, tilt=6, eyes="x", mouth="laugh", lh=(-8, 4), rh=(8, 4), ls="wide", rs="wide")
    ps = tween(18, (0, P(eyes="half"), "io"), (3, wind.but(chest=1, tilt=-4), "io"), (5, wind.but(chest=0, tilt=-3), "io"), (8, wind, "io"), (10, wind.but(tilt=-10), "snap"), (11, boom, "out"), (13, boom.but(hy=2), "io"), (17, P(eyes="half", mouth="wobble"), "lin"))
    rnd = random.Random(3)
    dirs = [(rnd.uniform(-1, 1), rnd.uniform(0.1, 1)) for _ in range(9)]
    return follow(add(ps, lambda i: {"fx": (bits([(48 + d * (i - 10) * 8, 52 + v * (i - 10) * 4, "cyan" if k % 2 else "lav") for k, (d, v) in enumerate(dirs)]),) if 11 <= i <= 13 else ()}), False)


def kick():
    """He traps a ball and sends it."""
    st = S
    ps = tween(28, (0, st, "io"), (4, st.but(rf=(-9, 4), rt=30.0, lean=2, lh=(8, 2), rh=(-8, 4), ls="open", rs="open", tilt=4, hip=1), "in"), (6, st.but(rf=(10, 5), rt=-28.0, lean=-3, lh=(-3, 8), rh=(8, 3), tilt=-7, mouth="grin", eyes="squint"), "out"),
               (8, st.but(rf=(11, 8), rt=-38.0, lean=-4, air=0, lh=(-5, 6), rh=(9, 0), tilt=-9, mouth="laugh"), "io"), (12, st.but(rf=(2, 0), mouth="grin", eyes="happy"), "io"), (15, st.but(mouth="grin", eyes="happy"), "io"), (18, P(hip=2, chest=-1, eyes="happy", mouth="grin", lh=(-3, 8), rh=(3, 9), ls="fist", rs="fist"), "snap"), (20, P(rh=(7, -4), rs="fist", rz="front", chest=1.4, eyes="happy", mouth="laugh", tilt=-4), "io"), (23, P(rh=(7, -3), rs="fist", rz="front", eyes="happy", mouth="grin", tilt=-4), "io"), (27, SMILE, "lin"))
    def ball(i):
        if i < 6:
            return (sign("ball", 60, 68),)
        k = i - 6
        return (sign("ball", 61 + k * 6, 66 - k * 9 + k * k * 0.6),) if k < 6 else ()
    return follow(add(ps, lambda i: {"fx": ball(i) + ((arc(44, 40, 34, 110, 40, "lav", 2.2),) if i == 6 else (arc(44, 40, 34, 70, 25),) if i == 7 else ())}), False)


def shoot_web():
    st = S
    aim = st.but(lz="front", lh=(14, -4), ls="point", lean=2, lf=(4, 0), rf=(-5, 0), hip=2, rh=(-6, 7), rs="fist", eyes="squint", mouth="flat")
    return follow(tween(20, (0, st, "out"), (3, st.but(lz="front", lh=(-2, 3), ls="fist", lean=-3, hip=3, rf=(-4, 0), lf=(3, 0), rh=(-4, 8), eyes="squint", tilt=-4), "snap"), (4, aim.but(lh=(15, -5), lean=3), "out"), (6, aim.but(lean=1, lh=(12, -3), tilt=-3), "io"), (9, aim, "io"), (12, st, "io"), (14, P(rh=(4, 3), rs="fist", rz="front", eyes="happy", mouth="grin", chest=1), "io"), (19, SMILE, "lin")), False)


def spin():
    """A real turnaround: front, three-quarter, back, other three-quarter."""
    out = []
    arms = dict(lh=(-10.0, 3.0), rh=(10.0, 3.0), ls="flat", rs="flat")
    sarm = dict(lh=(9.0, 3.0), rh=(-9.0, 3.0), ls="flat", rs="flat", lz="back")
    seq = [P(yaw=0.0, mouth="grin", eyes="happy", **arms), P(yaw=3.0, mouth="grin", eyes="happy", **arms), P(view="side", mouth="grin", eyes="happy", lf=(3, 0), rf=(-2, 0), **sarm), P(view="back", yaw=0.0, **arms),
           P(view="back", **arms), P(view="side", mirror=True, mouth="grin", eyes="happy", lf=(3, 0), rf=(-2, 0), **sarm), P(yaw=-3.0, mouth="grin", eyes="happy", **arms), P(yaw=-1.0, mouth="grin", eyes="happy", **arms)]
    for i, p in enumerate(seq):
        out.append(p.but(air=1.0 if i % 4 in (1, 2) else 0.0, hair=((1.5 if not p.mirror else -1.5), 0.0)))
    streaks = lambda i: (arc(48, 55, 27, 90 - 45 * i, 0 - 45 * i, "lav", 1.8, 0.3), arc(48, 55, 27, 270 - 45 * i, 180 - 45 * i, "lav", 1.8, 0.3))
    out = add(out, lambda i: {"fx": streaks(i)})
    wind = P(yaw=-3.0, hx=-1, lean=-1, hip=2, chest=-1, lh=(-8, 6), rh=(-6, 5), ls="fist", rs="fist", rz="front", eyes="squint", mouth="flat", tilt=-4)
    wobble = P(sway=2, tilt=7, eyes="spiral", mouth="wobble", lh=(-8, 4), rh=(8, 6), ls="open", rs="open", hip=1)
    return staged(out, 5, ((0, P(), "io"), (2, wind, "io"), (3, wind.but(hip=3), "snap")),
                  14, ((1, P(yaw=2.0, mouth="grin", eyes="happy", lh=(-10, 3), rh=(10, 3), ls="flat", rs="flat"), "io"), (3, wobble, "io"), (6, wobble.but(sway=-2, tilt=-7, lh=(-8, 6), rh=(8, 4)), "io"), (8, READY, "snap"), (9, TADA, "io"), (11, TADA.but(chest=1), "io")),
                  None, lambda i: {"fx": (sign("spark" if i % 2 else "sparkS", 76, 22), sign("sparkS", 16, 24)) if i in (9, 10) else ()})


# --------------------------------------------------------------------------------- activities

def typing():
    n = 16
    ps = []
    for i in range(n):
        k = i % 2
        syms = tuple(sign(nm, x + 1.5 * sin((i + o) / 8), 40 - ((i + o) % 16) * 1.7) for nm, x, o in (("one", 15, 0), ("zero", 79, 5), ("one", 76, 12), ("zero", 12, 9)))
        ps.append(P(legs="lotus", hip=6, pitch=1.0, hy=1, yaw=-1.0 if i < 6 else 1.0 if i < 12 else 0.0, chest=0.6 * k, lh=(-3, 7.6 - k), rh=(3, 6.6 + k), ls="none", rs="none",
                    eyes="squint" if i in (7, 8) else "half", mouth="smile" if i > 11 else "flat", over=(laptop(1 if i % 8 < 4 else 0),), hair=(0, 0.7 * k), fx=(glow("cyan", 30, 34, 66, 66),) + syms))
    a = ps[0]
    crack = bare(a, lh=(-3, 1), rh=(3, 1), ls="fist", rs="fist", lz="front", rz="front", eyes="happy", mouth="grin")  # knuckles
    shine = lambda i: {"over": (rising(laptop(1), (i - 5) / 3),) if i >= 6 else (), "fx": puffs(6)(i)}
    done = lambda i: {"over": (rising(laptop(0), 1 - (i - 3) / 2),) if i < 5 else (), "fx": puffs(9)(i)}
    return staged(ps, 11, sit_down(a) + ((8, crack, "io"), (9, crack, "io")), 13, ((2, bare(a, rh=(6, 2), rs="fist", rz="front", eyes="happy", mouth="grin", chest=1), "io"), (4, bare(a, eyes="happy", mouth="grin"), "io")) + tuple(get_up(5, a)), shine, done)


def sleep():
    n = 24
    ps = []
    for i in range(n):
        b = 0.5 - 0.5 * cos(i / n)
        zs = []
        for k in range(2):
            u = ((i + k * 12) % n) / n
            if u < 0.86:
                zs.append(sign("z" if u < 0.4 else "Z", 64 + 12 * u + 1.5 * sin(2 * u), 26 - 18 * u))
        ps.append(P(legs="lotus", hip=7, chest=1.2 * b, pitch=2.0, hy=2 - 0.6 * b, tilt=7, lh=(4, 8.5), rh=(-4, 8.5), ls="none", rs="relax", eyes="shut", mouth="calm" if b < 0.5 else "o", face=(bubble(1.2 + 2.2 * b),), fx=tuple(zs)))
    loop = follow(ps, True)
    a = bare(loop[0])
    tired = P(eyes="half", mouth="yawn", rh=(-2, 1), rs="flat", rz="front", chest=1.4, tilt=-4)
    keys = sit_down(a, eyes="half", mouth="flat")
    return staged(loop, 16, ((0, P(eyes="half"), "io"), (3, tired, "io"), (6, tired.but(eyes="shut"), "io")) + tuple((t + 7, p, e) for t, p, e in keys[1:]) + ((14, a.but(tilt=2.0, hy=0.0), "io"),),
                  12, ((2, a.but(eyes="half", tilt=0, hy=0, mouth="flat"), "io"),) + tuple(get_up(4, a)), lambda i: {"fx": puffs(13)(i)}, lambda i: {"fx": puffs(8)(i)})


def sit():
    """On a ledge, legs hanging over the edge."""
    n = 24
    ps = []
    for i in range(n):
        t = i / n
        ps.append(P(hip=10, knees=0.0, lf=(-1 + 0.0 * t, -7 + 2.2 * sin(2 * t)), rf=(1, -7 - 2.2 * sin(2 * t)), lh=(-4, 9), rh=(4, 9), ls="flat", rs="flat", chest=0.5 - 0.5 * cos(t), tilt=4 * sin(t), yaw=round(1.4 * sin(t)) * 1.0,
                    eyes="shut" if i == 9 else "half" if i in (8, 10) else "open", mouth="smile"))
    loop = follow(ps, True)
    a = bare(loop[0])
    return staged(loop, 8, ((0, P(), "out"), (2, CROUCH, "snap"), (3, P(air=6, chest=1, eyes="happy", mouth="grin", lf=(-1, 1), rf=(1, 1), **UP), "in"), (5, a.but(hip=11, chest=-2, hy=1), "io")),
                  10, ((2, a.but(hip=11, chest=-1, hy=1), "io"), (4, P(air=6, chest=1, eyes="happy", mouth="grin", lf=(-1, 1), rf=(1, 1), **UP), "in"), (6, CROUCH.but(eyes="happy"), "io")), None, lambda i: {"fx": puffs(5)(i)})


def loading():
    """Waiting: he checks his wrist while the dots go round."""
    n = 16
    ps = []
    for i in range(n):
        tap = 1 if i % 8 in (2, 3) else 0
        lit = (i // 2) % 8
        ring = [(48 + 9 * cos(k / 8 - 0.25), 9 + 5 * sin(k / 8 - 0.25)) for k in range(8)]
        pts = [(x - 1, y - 1, "white" if k == lit else "lav" if (lit - k) % 8 < 3 else "slate") for k, (x, y) in enumerate(ring)]
        ps.append(P(lh=(0.5, 8), ls="fist", rh=(-0.5, 8), rs="fist", pitch=-1.0, yaw=1.0, tilt=-3 + 3 * sin(i / n), eyes="open" if i not in (11, 12) else "shut", mouth="flat", rt=-14.0 * tap, rf=(1, 0), chest=0.5 + 0.5 * sin(i / n), fx=(bits(pts),)))
    return ps


def solder():
    n = 16
    ps = []
    for i in range(n):
        work = i % 16
        touch = work in (4, 5, 6, 7, 8, 9)
        ry = 3 + (2.0 if touch else 0) + (0.5 if work % 2 and touch else 0)
        smoke = tuple(sign("puffS", 44 + 2 * sin((i + k * 4) / 8) - k * 3, 58 - ((i + k * 5) % 12) * 1.2, False) for k in range(2)) if 5 <= work <= 14 else ()
        ps.append(P(hy=1, pitch=1.6, tilt=3, rh=(-1, ry), rs="fist", lh=(0, 7), ls="relax", rz="front", eyes="squint" if touch else "open", mouth="flat" if touch else "smile", chest=0.4 * sin(i / n),
                    under=(), over=(bench(touch, i), iron()), fx=((glow("yellow", 34, 34, 62, 66),) if touch else ()) + smoke + ((sign("sparkS", 53 + (work % 3) * 2, 58 - work % 2),) if touch and work % 2 else ())))
    a = bare(ps[0])
    reach = P(rh=(-2, 11), rz="back", yaw=1.0, hy=1, eyes="open", mouth="flat")
    blow = P(rh=(2, -3), rs="fist", rz="front", lh=(-4, 8), eyes="half", mouth="kiss", tilt=4)

    def light(fig, rig):  # it works: the red LED on his board comes on
        x = round(rig.chestc[0])
        px.paint(fig, px.rect(x + 8, px.GROUND - 13, x + 13, px.GROUND - 9) & (fig != px.ID["ink"]), "yellow")
        px.paint(fig, px.rect(x + 9, px.GROUND - 12, x + 12, px.GROUND - 9), "white")
    return staged(ps, 9, ((0, P(), "io"), (2, reach, "io"), (4, reach.but(hip=1), "snap"), (6, P(rh=(6, 0), rs="fist", rz="front", eyes="open", mouth="smile"), "io")),
                  18, ((1, a.but(rh=(1, 1), eyes="half"), "io"), (3, blow.but(mouth="smile"), "io"), (5, blow, "io"), (7, blow, "io"), (9, P(rh=(7, 5), rs="fist", rz="front", eyes="wide", mouth="o", pitch=1.0), "io"), (12, P(rh=(6, -2), rs="fist", rz="front", eyes="happy", mouth="laugh", chest=1.4), "io"), (14, P(rh=(4, 8), rs="fist", eyes="happy", mouth="grin"), "io")),
                  lambda i: {"over": (rising(bench(False, 0), (i - 1) / 4, 14),) + ((iron(),) if i >= 5 else ()) if i >= 2 else ()},
                  lambda i: {"over": (rising(bench(False, 0), 1 - (i - 13) / 3, 14),) * (i < 16) + ((light,) if 7 <= i < 14 else ()) + ((iron(),) if i < 13 else ()),
                             "fx": (sign("puffS", 46 - (i - 3) * 4, 40 - (i - 3) * 2),) if 4 <= i <= 6 else (glow("yellow", 50, 40, 74, 66),) + ((sign("spark" if i % 2 else "sparkS", 74, 52),) if i < 12 else ()) if 7 <= i < 14 else ()})


def tea():
    n = 32
    rest = P(rh=(3, 4), rs="grip", rz="front", mouth="smile", lh=(-3, 10))
    lift = P(rh=(-4, 2), rs="grip", rz="front", mouth="kiss", eyes="half", tilt=-3, lh=(-3, 10))
    sip = lift.but(rh=(-4, 1), tilt=-9, eyes="shut", pitch=-1, chest=1)
    ps = tween(n, (0, rest, "io"), (6, rest, "io"), (10, lift, "io"), (12, sip, "io"), (18, sip.but(chest=1.6), "io"), (21, rest.but(eyes="happy"), "io"), (28, rest.but(chest=1, eyes="happy"), "io"), (32, rest, "lin"))
    def steam(i):
        if 9 <= i <= 21:
            return ()
        return tuple(sign("dot", 64 + 1.6 * sin((i + 5 * k) / 8), 44 - ((i + 6 * k) % 12) * 1.3, False) for k in range(2))
    loop = follow(add(ps, lambda i: {"over": (at_hand("glass", "rhand", -3, -6), at_hand("mint", "rhand", -1, -8)), "fx": steam(i) + ((sign("heartS", 74, 24 - (i - 21)),) if 21 <= i < 28 else ())}), True)
    hand = {"over": (at_hand("glass", "rhand", -3, -6), at_hand("mint", "rhand", -1, -8))}
    a = bare(loop[0])
    reach = P(rh=(-2, 11), rz="back", yaw=1.0, tilt=3)
    toast = a.but(rh=(9, -4), rs="grip", chest=1.4, eyes="happy", mouth="grin", tilt=-5)
    return staged(loop, 8, ((0, P(), "io"), (2, reach, "io"), (3, reach.but(chest=1), "io"), (5, a.but(rh=(5, 2), eyes="happy", chest=1), "io")), 12, ((3, toast, "io"), (6, toast, "io"), (9, reach.but(eyes="happy", mouth="smile"), "io")),
                  lambda i: hand if i >= 4 else {}, lambda i: {**hand, "fx": (sign("spark" if i % 2 else "sparkS", 76, 18),) if 2 <= i <= 6 else ()} if i < 7 else {})


JUGGLE = ("led", "chip", "res")


def _toss(t: float, held: Callable[[int, int], bool] = lambda k, lap: True) -> Pose:
    """The cascade at time t (1 = a full round). `held(k, lap)` says whether part k is in play yet."""
    items, lift = [], [0.0, 0.0]
    for k, nm in enumerate(JUGGLE):
        whole = (t + k / 3) * 2  # a full trip there and back
        lap = math.floor(whole)
        leg_, v = lap % 2, whole - lap
        if not held(k, lap):
            continue
        x0, x1 = (30, 66) if leg_ == 0 else (66, 30)
        hold = 0.16
        if v < hold:
            x, y = x0, 55 + 2 * math.sin(math.pi * v / hold)
            lift[leg_] = 2.0
        else:
            w = (v - hold) / (1 - hold)
            x, y = x0 + (x1 - x0) * w, 55 - 4 * 47 * w * (1 - w)
        a = ART[nm]
        items.append(sign(nm, x - len(a[0]) / 2, y - len(a) / 2))
    return P(lh=(-8, 4 + lift[0]), rh=(8, 4 + lift[1]), ls="flat", rs="flat", lz="front", rz="front", pitch=-1.0, yaw=round(1.6 * sin(t * 3)) * 1.0, mouth="smile", hip=0.6 + 0.6 * sin(3 * t), fx=tuple(items))


def juggle():
    """Three parts in a cascade: each throw rises, crosses over and drops into the other hand."""
    n = 18
    loop = [_toss(i / n) for i in range(n)]
    first = {k: math.floor((k / 3) * 2) for k in range(3)}  # which lap each part is on when the loop begins
    # The parts join one at a time, each from a hand; at the end they are caught one at a time.
    enter = [_toss((i - 11) / n, lambda k, lap: lap >= first[k] - (0 if k else 1)) for i in range(11)]
    leave = [_toss(1 + i / n, lambda k, lap: lap <= first[k] + 2 and not (k == 2 and lap > first[k] + 2)) for i in range(9)]
    pocket = tween(4, (0, P(), "io"), (2, P(lh=(-1, 11), rh=(1, 11), lz="back", rz="back", yaw=1.0), "io"), (4, bare(enter[0]), "lin"))
    end = tween(11, (0, bare(leave[-1], hip=1.0), "io"), (2, P(hip=2, chest=-1, lh=(-2, 11), rh=(2, 11), lz="back", rz="back", eyes="shut"), "snap"), (4, TADA, "io"), (8, TADA.but(chest=1), "io"), (10, SMILE, "lin"))
    return follow(pocket, False) + enter + loop + leave + follow(add(end, lambda i: {"fx": (sign("spark" if i % 2 else "sparkS", 78, 20), sign("sparkS" if i % 2 else "spark", 14, 24)) if 4 <= i <= 7 else ()}), False)


def _orbit(t: float, up: float = 1.0) -> tuple:
    """Parts from his desk drifting around him; `up` 0..1 lifts them off the ground."""
    out = []
    for k, nm in enumerate(("led", "chip", "res")):
        q = t + k / 3
        a = ART[nm]
        x, y = 48 + 33 * cos(q), 50 + 6 * sin(q) + 1.5 * sin(2 * q) + (1 - up) * 18
        s = sign(nm, round(x) - len(a[0]) // 2, round(y) - len(a) // 2)
        out.append(s if sin(q) > 0 else behind(s))
    return tuple(out)


def meditate():
    n = 24
    ps = []
    for i in range(n):
        t = i / n
        shine = tuple(sign("sparkS" if (i // 4 + k) % 3 else "spark", x, y) for k, (x, y) in enumerate(((14, 36), (78, 30), (22, 14))) if (i // 6 + k) % 2 == 0)
        ps.append(P(legs="lotus", hip=7, air=6 + 2.4 * sin(t), chest=0.5 + 0.5 * sin(t - 0.1), lh=(-7, 8), rh=(7, 8), ls="flat", rs="flat", eyes="shut", mouth="smile", hair=(0, -0.8 * cos(t)), fx=shine + _orbit(t)))
    loop = follow(ps, True)
    a = bare(loop[0])
    seat = a.but(air=0.0, eyes="open", mouth="calm")
    return staged(loop, 17, sit_down(seat) + ((9, seat.but(chest=1.8, eyes="half"), "io"), (12, seat.but(chest=-0.5, eyes="shut"), "io")), 16, ((6, a.but(air=0.0, chest=1.5), "io"), (8, seat.but(eyes="half"), "io")) + tuple(get_up(9, a)),
                  lambda i: {"fx": puffs(6)(i) + (_orbit(i / 24 - 17 / 24, max(0.0, (i - 11) / 6)) if i > 11 else ())}, lambda i: {"fx": (_orbit(i / 24, 1 - (i + 1) / 6) if i < 5 else ()) + puffs(13)(i)})


ANIMS: Dict[str, Tuple[Callable[[], List[Pose]], int, bool]] = {
    "idle": (idle, 10, True), "blink": (blink, 20, False), "look-left": (lambda: _look(-1), 10, True), "look-right": (lambda: _look(1), 10, True),
    "walk": (walk, 12, True), "hop": (hop, 16, False), "dance": (scenes.dance, 14, True), "wave": (wave, 14, True), "typing": (typing, 14, True), "sleep": (sleep, 8, True),
    "love": (love, 12, True), "dizzy": (dizzy, 12, True), "surprised": (surprised, 16, False), "annoyed": (annoyed, 12, True), "dangle": (dangle, 12, True), "swing": (swing, 8, True), "tumble": (tumble, 18, True), "talk": (talk, 12, True), "fall": (fall, 14, True), "land": (land, 20, False),
    "celebrate": (celebrate, 16, True), "loading": (loading, 12, True), "run": (run, 16, True), "climb": (climb, 14, True), "sit": (sit, 10, True), "stretch": (stretch, 12, False), "yawn": (yawn, 12, False),
    "scratch": (scratch, 12, True), "shoot-web": (shoot_web, 18, False), "thumbs-up": (thumbs_up, 14, False), "laugh": (laugh, 14, True), "shrug": (shrug, 14, False), "kick": (kick, 16, False), "sneeze": (sneeze, 14, False),
    "backflip": (backflip, 20, False), "spin": (spin, 14, True), "hang": (hang, 8, True), "cool": (cool, 14, False), "cry": (cry, 12, True), "facepalm": (facepalm, 12, False), "flex": (flex, 14, True),
    "solder": (solder, 12, True), "tea": (tea, 10, True), "juggle": (juggle, 18, True), "robot": (robot, 12, True), "meditate": (meditate, 10, True), "skate": (skate, 14, True),
    "basketball": (scenes.basketball, 15, True), "cat": (scenes.cat, 12, True),
    "drone": (stunts.pilot, 14, True), "power-up": (stunts.power_up, 15, True), "hammock": (stunts.nap_in_web, 12, True), "overclock": (overclock.overclock, 14, True),
    **FLIGHT,  # only used by Threadline.exe
}

# Scenes that need more room than the usual 96x96 frame (always centred on him, extra height goes on top).
SIZES: Dict[str, Tuple[int, int]] = {"rope": (128, 112), "kick": (128, 96), "basketball": (136, 128), "cat": (112, 112), "drone": (128, 128), "power-up": (128, 112), "hammock": (160, 112), "overclock": (128, 144)}

# Moves with a beginning and an end: (first, last + 1) of the frames in the middle that repeat.
LOOPS: Dict[str, Tuple[int, int]] = {"dance": scenes.DANCE_LOOP, "basketball": scenes.BALL_LOOP, "cat": scenes.CAT_LOOP, "drone": stunts.DRONE_LOOP, "power-up": stunts.POWER_LOOP, "hammock": stunts.HAMMOCK_LOOP, "overclock": overclock.LOOP,
    "wave": (5, 17), "robot": (6, 30), "celebrate": (5, 17), "love": (7, 23), "dizzy": (6, 18), "annoyed": (5, 17), "laugh": (7, 15), "cry": (8, 20), "flex": (6, 22), "scratch": (4, 12),
    "spin": (5, 13), "typing": (11, 27), "sleep": (16, 40), "sit": (8, 32), "solder": (9, 25), "tea": (8, 40), "juggle": (15, 33), "meditate": (17, 41),
}
