"""All of his moves. A move is a function that returns its poses, one per frame.

Rules the moves follow: wind up before anything fast, go past the target and settle, hold the
poses that tell the story, travel in arcs, and let the curls arrive last (see `follow`).
"""
from __future__ import annotations

import math
import random
from dataclasses import fields
from typing import Callable, Dict, List, Tuple

import px
from body import Pose
from props import ART, at_hand, bench, bits, board, bubble, held_heart, iron, laptop, shades, sign, tears

P = Pose
S = Pose(view="side", rh=(-1.5, 10.5), lh=(3.0, 10.0), lz="back", lf=(1.5, 0.0), rf=(-1.5, 0.0))  # standing, seen from the side
TAU = math.tau
sin = lambda t: math.sin(TAU * t)
cos = lambda t: math.cos(TAU * t)

EASE: Dict[str, Callable[[float], float]] = {
    "lin": lambda t: t,
    "io": lambda t: t * t * (3 - 2 * t),
    "in": lambda t: t * t,
    "out": lambda t: 1 - (1 - t) ** 2,
    "snap": lambda t: 1 - (1 - t) ** 4,
    "hold": lambda t: 0.0,
}
NUMERIC = [f.name for f in fields(Pose) if isinstance(getattr(P(), f.name), float)]
POINTS = [f.name for f in fields(Pose) if isinstance(getattr(P(), f.name), tuple) and f.name not in ("under", "over", "fx", "face")]


def tween(n: int, *keys: Tuple[float, Pose, str]) -> List[Pose]:
    """Poses between keys (frame, pose, how to ease into the next one)."""
    out = []
    for i in range(n):
        a = max((k for k in keys if k[0] <= i), key=lambda k: k[0])
        later = [k for k in keys if k[0] > i]
        if not later:
            out.append(a[1].but())
            continue
        b = min(later, key=lambda k: k[0])
        t = EASE[a[2]]((i - a[0]) / (b[0] - a[0]))
        v = {f: getattr(a[1], f) + (getattr(b[1], f) - getattr(a[1], f)) * t for f in NUMERIC}
        for f in POINTS:
            u, w = getattr(a[1], f), getattr(b[1], f)
            v[f] = (u[0] + (w[0] - u[0]) * t, u[1] + (w[1] - u[1]) * t)
        out.append(a[1].but(**v))
    return out


def follow(ps: List[Pose], loop: bool, stiff: float = 0.42, damp: float = 0.62, limit: float = 2.6) -> List[Pose]:
    """Overlapping action: the curls hang on a spring behind the head."""
    pos = [(p.x + p.sway + p.lean + p.hx + p.tilt * 0.18, -p.air + p.hip - p.chest + p.hy) for p in ps]
    u, v = list(pos[0]), [0.0, 0.0]
    out = list(ps)
    for _ in range(4 if loop else 1):
        for i, h in enumerate(pos):
            for k in (0, 1):
                v[k] = v[k] * damp + (h[k] - u[k]) * stiff
                u[k] += v[k]
            off = [max(-limit, min(limit, u[k] - h[k])) for k in (0, 1)]
            out[i] = ps[i].but(hair=(ps[i].hair[0] + off[0], ps[i].hair[1] + off[1]))
    return out


def add(ps: List[Pose], fn: Callable[[int], dict]) -> List[Pose]:
    return [p.but(**fn(i)) for i, p in enumerate(ps)]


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
    return ps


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


GRIP = (65, 40)  # where the hand holds the thread, on the canvas (anims.ts mirrors it)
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
        ps.append(P(sway=-1, lean=-0.5, tilt=-5, rh=(9 + 2.6 * s, -8 + 0.9 * abs(s)), rs="open", rz="front", eyes="happy", mouth="grin", chest=0.5 + 0.5 * s, lh=(-3, 10)))
    return follow(ps, True)


def dance():
    n = 16
    ps = []
    for i in range(n):
        t = i / n
        side = sin(t)
        beat = abs(cos(2 * t))
        lu, ru = max(0, side), max(0, -side)
        ps.append(P(sway=3.2 * side, lean=-1.6 * side, hip=0.4 + 2.6 * beat, chest=-beat, tilt=8 * side, hy=0.5 * beat,
                    lh=(-7 - lu, 4 - 11 * lu), rh=(7 + ru, 4 - 11 * ru), ls="fist", rs="fist", lz="front", rz="front",
                    lf=(-2, 2.5 * max(0, -side - 0.3)), rf=(2, 2.5 * max(0, side - 0.3)), eyes="happy", mouth="grin" if i % 8 < 4 else "smile",
                    fx=(sign("note", 12 + 2 * side, 40 - (i % 16) * 1.3), sign("noteL", 78 - 2 * side, 40 - ((i + 8) % 16) * 1.3))))
    return follow(ps, True)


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
    return out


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
    return follow(ps, True)


def love():
    n = 16
    ps = []
    for i in range(n):
        t = i / n
        beat = max(0, sin(2 * t)) ** 2
        ps.append(P(sway=1.6 * sin(t), tilt=6 * sin(t - 0.08), chest=beat, lh=(5, 5), rh=(-5, 5), ls="none", rs="none", eyes="heart", mouth="smile" if i % 8 < 5 else "kiss", over=(held_heart(beat > 0.4),),
                    fx=tuple(sign("heart" if k % 2 == 0 else "heartS", x + 2 * sin(t * 2 + k), 34 - ((i + k * 5) % 16) * 1.8) for k, x in enumerate((10, 80, 22)))))
    return follow(ps, True)


def dizzy():
    n = 12
    ps = []
    for i in range(n):
        t = i / n
        orbit = [(48 + 19 * cos(t + k / 3), 17 + 4 * sin(t + k / 3)) for k in range(3)]
        ps.append(P(sway=2.4 * sin(t), lean=1.4 * sin(t - 0.1), hx=1.6 * sin(t - 0.2), hy=1 + 0.8 * cos(t), tilt=9 * sin(t - 0.2), hip=1.4 + cos(2 * t) * 0.6,
                    lh=(-6, 8 + sin(t)), rh=(6, 8 - sin(t)), ls="relax", rs="relax", eyes="spiral", mouth="wobble",
                    fx=tuple(sign("star", x - 2, y - 2) for x, y in orbit)))
    return follow(ps, True)


def surprised():
    return follow(tween(
        10,
        (0, P(hip=2, chest=-1, eyes="shut"), "snap"),
        (2, P(air=5, chest=2, hy=-1, lh=(-9, -3), rh=(9, -3), ls="wide", rs="wide", lz="front", rz="front", eyes="wide", mouth="o", lf=(-1, 0), rf=(1, 0), hair=(0, -1.5), fx=(sign("bang", 78, 14),)), "io"),
        (4, P(hip=2, chest=0, lh=(-8, 0), rh=(8, 0), ls="wide", rs="wide", lz="front", rz="front", eyes="wide", mouth="o", fx=(sign("bang", 78, 12),)), "io"),
        (6, P(chest=1, lh=(-8, -1), rh=(8, -1), ls="wide", rs="wide", lz="front", rz="front", eyes="wide", mouth="o", fx=(sign("bang", 78, 13),)), "lin"),
    ), False)


def annoyed():
    n = 12
    ps = []
    for i in range(n):
        tap = 1 if i % 6 in (1, 2) else 0
        ps.append(P(lh=(8, 6), rh=(-9, 4.5), ls="none", rs="relax", eyes="angry", mouth="frown", tilt=-3, sway=-1, rf=(2, 0), rt=-16.0 * tap, chest=0.5 + 0.5 * sin(i / n), yaw=-1.0,
                    fx=(sign("vein", 70, 20 - (1 if i % 6 < 3 else 0)),)))
    return ps


def laugh():
    n = 8
    ps = []
    for i in range(n):
        b = 1 if i % 4 < 2 else 0
        ps.append(P(chest=1.0 - 2 * b, hy=0.5 * b, pitch=-1.0, tilt=-5 + 2 * sin(i / n), lh=(4, 8), rh=(-5, 8), ls="relax", rs="relax", eyes="happy", mouth="laugh", hip=b,
                    fx=(sign("drop", 27 - (i % 4), 30 - (i % 4)), sign("drop", 66 + (i % 4), 30 - (i % 4))) if i % 4 < 3 else ()))
    return follow(ps, True)


def cry():
    n = 12
    ps = []
    for i in range(n):
        sob = max(0.0, sin(2 * i / n))
        ps.append(P(chest=-1 + 1.6 * sob, hy=1 - sob, pitch=1.0, tilt=-3, lh=(1, 9), rh=(-1, 9), ls="fist", rs="fist", eyes="sad", mouth="wobble" if i % 4 < 2 else "frown", over=(tears(i % 4),),
                    fx=(sign("drop", 32 - i % 6, 58 + (i % 6) * 2), sign("drop", 61 + i % 6, 58 + ((i + 3) % 6) * 2))))
    return follow(ps, True)


def facepalm():
    hand = dict(rh=(-1, -7), rs="palm", rz="front")
    return follow(tween(
        16,
        (0, P(), "out"), (2, P(rh=(9, 2), rs="open", rz="front", tilt=4, eyes="open", mouth="flat"), "in"),
        (4, P(eyes="shut", mouth="frown", tilt=-3, pitch=2, hy=1, hip=1, **hand), "snap"),
        (6, P(eyes="shut", mouth="frown", tilt=-1, pitch=1, chest=1, **hand), "io"),
        (10, P(eyes="shut", mouth="frown", tilt=-5, pitch=2, chest=-1, hy=1, lean=-1, **hand), "io"),
        (15, P(eyes="shut", mouth="flat", tilt=-5, pitch=2, chest=-1, hy=1, lean=-1, **hand), "lin"),
    ), False)


def shrug():
    up = P(chest=2, hy=1, lh=(-10, 1), rh=(10, 1), ls="flat", rs="flat", lz="front", rz="front", tilt=9, eyes="half", mouth="flat", lb=1, rb=1)
    return follow(tween(12, (0, P(), "out"), (2, P(hip=1, chest=-1, lh=(-3, 10), rh=(3, 10)), "snap"), (4, up, "io"), (7, up.but(chest=1.4), "io"), (9, up.but(chest=1.4), "io"), (11, P(mouth="flat"), "lin")), False)


def thumbs_up():
    end = P(rh=(9, -4), rs="thumb", rz="front", eyes="open", eyes2="happy", mouth="grin", tilt=-6, sway=-1)
    shine = lambda i: (sign("spark" if i % 4 < 2 else "sparkS", 72, 26),) if 5 <= i else ()
    return follow(add(tween(14, (0, P(), "out"), (2, P(hip=2, chest=-1, rh=(4, 11), rs="fist", eyes="shut"), "snap"), (4, end.but(rh=(11, -5), chest=1), "io"), (6, end, "lin")), lambda i: {"fx": shine(i)}), False)


def cool():
    ps = tween(
        20,
        (0, P(), "io"), (4, P(rh=(3, 11), eyes="open", pitch=-1), "io"),
        (9, P(eyes="shut", pitch=0, hy=0), "snap"), (10, P(hy=1, chest=-1, mouth="flat"), "out"), (12, P(lh=(8, 6), rh=(-9, 4.5), ls="none", rs="relax", tilt=5, mouth="smile", sway=1), "io"),
        (15, P(lh=(8, 6), rh=(-9, 4.5), ls="none", rs="relax", tilt=8, mouth="grin", sway=2), "lin"),
    )

    def extra(i):
        if i < 3:
            return {}
        if i < 9:
            return {"fx": (sign("shades", 36, 2 + (i - 3) * 6.0, False),)}
        glint = ()
        if 13 <= i:
            glint = (sign("spark" if i in (14, 15, 18) else "sparkS", 76, 26),)
        return {"face": (shades(),), "eyes": "none", "fx": glint}
    return follow(add(ps, extra), False)


def flex():
    a = P(lh=(-9, -5), rh=(9, -5), ls="fist", rs="fist", lz="front", rz="front", eyes="angry", mouth="grin")
    n = 16
    ps = tween(n, (0, a, "io"), (3, a.but(hip=2, chest=-1, lh=(-10, 1), rh=(10, 1)), "snap"), (5, a.but(chest=2, lh=(-7, -7), rh=(7, -7), tilt=5), "io"), (8, a.but(chest=1, tilt=5), "io"),
               (11, a.but(hip=2, chest=-1, lh=(-10, 1), rh=(10, 1)), "snap"), (13, a.but(chest=2, lh=(-7, -7), rh=(7, -7), tilt=-5), "io"), (16, a, "lin"))
    return follow(add(ps, lambda i: {"fx": (sign("spark", 14, 30), sign("sparkS", 78, 26)) if i in (5, 6) else (sign("sparkS", 15, 26), sign("spark", 76, 30)) if i in (13, 14) else ()}), True)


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
    return follow([P(tilt=7, sway=1, rh=(9.5 + (1.3 if i % 2 else -0.6), -11.5 + (1.5 if i % 2 else 0)), rs="wide", rz="front", eyes="half", eyes2="open", mouth="flat", yaw=-1.0, hair=(0.9 if i % 2 else -0.9, 0),
                     fx=(sign("what", 16, 20 - (1 if i < 4 else 0)),)) for i in range(n)], True)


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
    ps = tween(16, (0, st, "io"), (4, st.but(rf=(-9, 4), rt=30.0, lean=2, lh=(8, 2), rh=(-8, 4), ls="open", rs="open", tilt=4, hip=1), "in"), (6, st.but(rf=(10, 5), rt=-28.0, lean=-3, lh=(-3, 8), rh=(8, 3), tilt=-7, mouth="grin", eyes="squint"), "out"),
               (8, st.but(rf=(11, 8), rt=-38.0, lean=-4, air=0, lh=(-5, 6), rh=(9, 0), tilt=-9, mouth="laugh"), "io"), (12, st.but(rf=(2, 0), mouth="grin", eyes="happy"), "io"), (15, st.but(mouth="grin", eyes="happy"), "lin"))
    def ball(i):
        if i < 6:
            return (sign("ball", 60, 68),)
        k = i - 6
        return (sign("ball", 61 + k * 6, 66 - k * 9 + k * k * 0.6),) if k < 6 else ()
    return follow(add(ps, lambda i: {"fx": ball(i)}), False)


def shoot_web():
    st = S
    aim = st.but(lz="front", lh=(14, -4), ls="point", lean=2, lf=(4, 0), rf=(-5, 0), hip=2, rh=(-6, 7), rs="fist", eyes="squint", mouth="flat")
    return follow(tween(14, (0, st, "out"), (3, st.but(lz="front", lh=(-2, 3), ls="fist", lean=-3, hip=3, rf=(-4, 0), lf=(3, 0), rh=(-4, 8), eyes="squint", tilt=-4), "snap"), (4, aim.but(lh=(15, -5), lean=3), "out"), (6, aim.but(lean=1, lh=(12, -3), tilt=-3), "io"), (9, aim, "io"), (13, st, "lin")), False)


def spin():
    """A real turnaround: front, three-quarter, back, other three-quarter."""
    out = []
    arms = dict(lh=(-10.0, 3.0), rh=(10.0, 3.0), ls="flat", rs="flat")
    sarm = dict(lh=(9.0, 3.0), rh=(-9.0, 3.0), ls="flat", rs="flat", lz="back")
    seq = [P(yaw=0.0, mouth="grin", eyes="happy", **arms), P(yaw=3.0, mouth="grin", eyes="happy", **arms), P(view="side", mouth="grin", eyes="happy", lf=(3, 0), rf=(-2, 0), **sarm), P(view="back", yaw=0.0, **arms),
           P(view="back", **arms), P(view="side", mirror=True, mouth="grin", eyes="happy", lf=(3, 0), rf=(-2, 0), **sarm), P(yaw=-3.0, mouth="grin", eyes="happy", **arms), P(yaw=-1.0, mouth="grin", eyes="happy", **arms)]
    for i, p in enumerate(seq):
        out.append(p.but(air=1.0 if i % 4 in (1, 2) else 0.0, hair=((1.5 if not p.mirror else -1.5), 0.0)))
    return out


# --------------------------------------------------------------------------------- activities

def typing():
    n = 16
    ps = []
    for i in range(n):
        k = i % 2
        syms = tuple(sign(nm, x + 1.5 * sin((i + o) / 8), 40 - ((i + o) % 16) * 1.7) for nm, x, o in (("one", 15, 0), ("zero", 79, 5), ("one", 76, 12), ("zero", 12, 9)))
        ps.append(P(legs="lotus", hip=6, pitch=1.0, hy=1, yaw=-1.0 if i < 6 else 1.0 if i < 12 else 0.0, chest=0.6 * k, lh=(-3, 7.6 - k), rh=(3, 6.6 + k), ls="none", rs="none",
                    eyes="squint" if i in (7, 8) else "half", mouth="smile" if i > 11 else "flat", over=(laptop(1 if i % 8 < 4 else 0),), hair=(0, 0.7 * k), fx=syms))
    return ps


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
    return follow(ps, True)


def sit():
    """On a ledge, legs hanging over the edge."""
    n = 24
    ps = []
    for i in range(n):
        t = i / n
        ps.append(P(hip=10, knees=0.0, lf=(-1 + 0.0 * t, -7 + 2.2 * sin(2 * t)), rf=(1, -7 - 2.2 * sin(2 * t)), lh=(-4, 9), rh=(4, 9), ls="flat", rs="flat", chest=0.5 - 0.5 * cos(t), tilt=4 * sin(t), yaw=round(1.4 * sin(t)) * 1.0,
                    eyes="shut" if i == 9 else "half" if i in (8, 10) else "open", mouth="smile"))
    return follow(ps, True)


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
                    under=(), over=(bench(touch, i), iron()), fx=smoke + ((sign("sparkS", 53 + (work % 3) * 2, 58 - work % 2),) if touch and work % 2 else ())))
    return ps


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
    return follow(add(ps, lambda i: {"over": (at_hand("glass", "rhand", -3, -6), at_hand("mint", "rhand", -1, -8)), "fx": steam(i) + ((sign("heartS", 74, 24 - (i - 21)),) if 21 <= i < 28 else ())}), True)


def juggle():
    """Three parts in a cascade: each throw rises, crosses over and drops into the other hand."""
    n = 18
    names = ("led", "chip", "res")
    ps = []
    for i in range(n):
        t = i / n
        items, lift = [], [0.0, 0.0]
        for k, nm in enumerate(names):
            u = (t * 1.0 + k / 3) % 1.0 * 2  # a full trip there and back
            leg_, v = int(u), u % 1.0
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
        ps.append(P(lh=(-8, 4 + lift[0]), rh=(8, 4 + lift[1]), ls="flat", rs="flat", lz="front", rz="front", pitch=-1.0, yaw=round(1.6 * sin(t * 3)) * 1.0, mouth="smile", hip=0.6 + 0.6 * sin(3 * t), fx=tuple(items)))
    return ps


def meditate():
    n = 24
    ps = []
    for i in range(n):
        t = i / n
        glow = tuple(sign("sparkS" if (i // 4 + k) % 3 else "spark", x, y) for k, (x, y) in enumerate(((14, 36), (78, 30), (22, 14))) if (i // 6 + k) % 2 == 0)
        ps.append(P(legs="lotus", hip=7, air=6 + 2.4 * sin(t), chest=0.5 + 0.5 * sin(t - 0.1), lh=(-7, 8), rh=(7, 8), ls="flat", rs="flat", eyes="shut", mouth="smile", hair=(0, -0.8 * cos(t)), fx=glow))
    return follow(ps, True)


ANIMS: Dict[str, Tuple[Callable[[], List[Pose]], int, bool]] = {
    "idle": (idle, 10, True), "blink": (blink, 20, False), "look-left": (lambda: _look(-1), 10, True), "look-right": (lambda: _look(1), 10, True),
    "walk": (walk, 12, True), "hop": (hop, 16, False), "dance": (dance, 14, True), "wave": (wave, 14, True), "typing": (typing, 14, True), "sleep": (sleep, 8, True),
    "love": (love, 12, True), "dizzy": (dizzy, 12, True), "surprised": (surprised, 16, False), "annoyed": (annoyed, 12, True), "dangle": (dangle, 12, True), "swing": (swing, 8, True), "tumble": (tumble, 18, True), "talk": (talk, 12, True), "fall": (fall, 14, True), "land": (land, 20, False),
    "celebrate": (celebrate, 16, True), "loading": (loading, 12, True), "run": (run, 16, True), "climb": (climb, 14, True), "sit": (sit, 10, True), "stretch": (stretch, 12, False), "yawn": (yawn, 12, False),
    "scratch": (scratch, 12, True), "shoot-web": (shoot_web, 18, False), "thumbs-up": (thumbs_up, 14, False), "laugh": (laugh, 14, True), "shrug": (shrug, 14, False), "kick": (kick, 16, False), "sneeze": (sneeze, 14, False),
    "backflip": (backflip, 20, False), "spin": (spin, 14, True), "hang": (hang, 8, True), "cool": (cool, 14, False), "cry": (cry, 12, True), "facepalm": (facepalm, 12, False), "flex": (flex, 14, True),
    "solder": (solder, 12, True), "tea": (tea, 10, True), "juggle": (juggle, 18, True), "robot": (robot, 12, True), "meditate": (meditate, 10, True), "skate": (skate, 14, True),
}
