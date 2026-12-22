"""Three more little stories: the drone, the power-up, the hammock."""
from __future__ import annotations

import math
import random
from typing import List

from body import Pose, _frame
from gear import bolts, drone, glass, glitch, hammock, lit, motes, on_hair, remote, ring, shatter, splat, thread, turned
from props import dust, sign
from timing import P, S, add, cos, follow, sin, tween

# ------------------------------------------------------------------------------------- drone

DRONE_LOOP = (20, 52)


def pilot() -> List[Pose]:
    n = 78
    a, b = DRONE_LOOP
    pads = dict(lh=(4.5, 6.0), rh=(-4.5, 6.0), ls="fist", rs="fist", lz="front", rz="front")
    show = P(rh=(11, 6), rs="flat", rz="front", lh=(2, 7), ls="fist", lz="front", yaw=2.0, tilt=3, mouth="smile", lean=1)
    fly = P(pitch=-2.0, eyes="open", mouth="smile", chest=0.4, **pads)
    ps = tween(
        n,
        (0, P(), "io"), (3, P(hip=1, yaw=-1.0, rh=(-2, 11), rz="back", lh=(-1, 11), lz="back", tilt=-3, mouth="flat"), "out"), (6, show.but(rh=(12, 4), chest=1), "io"),
        (9, show.but(eyes="wide", mouth="o"), "io"), (12, show.but(hip=1.4, chest=-1, rh=(11, 8), eyes="open", mouth="o"), "snap"), (14, show.but(rh=(11, -8), rs="open", chest=1.4, pitch=-2.0, mouth="grin"), "io"), (18, fly, "io"),
        (b, fly, "io"), (58, fly.but(yaw=0.0), "io"), (62, fly.but(pitch=-3.0, eyes="wide", mouth="o"), "hold"),
        (63, P(hip=1.6, chest=-1, sq=2.4, eyes="squint", mouth="flat", lh=(-3, 8), rh=(3, 8), ls="open", rs="open"), "snap"), (65, P(chest=1, sq=1.0, pitch=-2.0, eyes="wide", mouth="flat", lh=(-7, 5), rh=(7, 5), ls="open", rs="open"), "io"),
        (68, P(sq=1.0, pitch=-1.0, eyes="happy", mouth="grin", lh=(-9, 1), rh=(9, 1), ls="flat", rs="flat", lz="front", rz="front", chest=1.6, tilt=4), "io"), (73, P(sq=1.0, eyes="happy", mouth="grin", lh=(-7, 5), rh=(7, 5), ls="flat", rs="flat"), "io"), (77, P(mouth="smile"), "lin"),
    )

    def air(i: int):
        """(x, y, tilt) of the drone, or None while something else holds it."""
        if i < 12:
            return None
        if i < a:
            k = (i - 12) / (a - 12)
            e = k * k * (3 - 2 * k)
            return 75 + 11 * e, 44 - 56 * e, 10 * math.sin(math.pi * k)
        if i < b:  # a figure of eight over his head, with one roll
            t = (i - a) / (b - a)
            x, y = 48 + 38 * math.cos(math.tau * t), -4 + 9 * math.sin(2 * math.tau * t) - 8 * math.cos(math.tau * t)
            roll = min(1.0, max(0.0, (t - 0.19) / 0.17))
            return x, y, -16 * math.sin(math.tau * t) - 360 * (roll * roll * (3 - 2 * roll))
        if i < 63:
            k = (i - b) / 11
            e = k * k * (3 - 2 * k)
            return 86 - 38 * min(1, e * 1.5) + (1 - min(1, e * 1.5)) * 0, -12 + 26 * max(0.0, e - 0.25) / 0.75 - 6 * math.sin(math.pi * min(1, k * 1.6)) , -14 * math.sin(math.pi * min(1.0, k * 1.5))
        return None

    # Head, eyes and shoulders follow it; the thumbs work.
    for i in range(14, 63):
        got = air(i)
        if not got or i < a - 2:
            continue
        x, y, _ = got
        d = max(-1.0, min(1.0, (x - 48) / 38))
        q = ps[i]
        ps[i] = q.but(yaw=float(round(2.4 * d)), tilt=6 * d, sway=-1.4 * d, lean=1.2 * d, hx=0.8 * d, lh=(q.lh[0], q.lh[1] + (0.7 if i % 4 < 2 else 0)), rh=(q.rh[0], q.rh[1] + (0.7 if i % 4 >= 2 else 0)), mouth="laugh" if 28 <= i <= 33 else q.mouth, eyes="happy" if 30 <= i <= 34 else q.eyes)
    ps = follow(ps, False)

    def extra(i: int) -> dict:
        over, fx, under = [], [], []
        if 5 <= i < 12:  # presented on his palm
            def held(fig, rig, i=i):
                drone(rig.rhand[0] + 5, rig.rhand[1] - 7, 0, 0 if i < 9 else 1, i)(fig, rig)
            over.append(held)
            if i >= 9:
                fx += [sign("dash", 68 + (i % 2) * 3, 36, False), sign("dash", 86 - (i % 2) * 3, 38, False)]
        if 16 <= i < 62:
            over.append(remote(i))
        got = air(i)
        if got:
            x, y, r = got
            fx.append(drone(x, y, r, 1, i))
            if i in (13, 14):
                fx.append(dust(x, (i - 12) / 3, y=y + 14))
        if 63 <= i < 74:
            spin = 1 if i < 66 else 0.3 if i < 69 else 0
            over.append(on_hair(lambda hx, hy, i=i, s=spin: drone(hx, hy + (1 if i == 63 else 0), 0, s, i if s else 0)))
            if i in (63, 64):
                fx += [sign("puffS", 26 - (i - 63) * 3, 14, False), sign("puffS", 68 + (i - 63) * 3, 14, False)]
            if 68 <= i <= 72:
                fx.append(sign("spark" if i % 2 else "sparkS", 74, 2))
        if 74 <= i < 77:
            under.append(on_hair(lambda hx, hy, i=i: drone(hx, hy + (i - 73) * 8, 0, 0, 0)))
        return {"over": tuple(over), "fx": tuple(fx), "under": tuple(under)}
    return add(ps, extra)


# ---------------------------------------------------------------------------- power-up, glitch

POWER_LOOP = (10, 34)


def power_up() -> List[Pose]:
    n = 78
    a, b = POWER_LOOP
    wide = P(hip=3, chest=-1, hy=1, lh=(-10, 5), rh=(10, 5), ls="fist", rs="fist", lz="front", rz="front", lf=(-5, 0), rf=(5, 0), eyes="angry", mouth="flat")
    low = wide.but(hip=5, chest=-3, hy=2, lh=(-6, 8), rh=(6, 8), eyes="squint", sq=1.0)
    boom = P(air=5, chest=2, lh=(-12, -5), rh=(12, -5), ls="wide", rs="wide", lz="front", rz="front", lf=(-5, 1), rf=(5, 1), eyes="wide", mouth="laugh", hair=(0, -3), sq=-1.0)
    puzzled = P(pitch=2.0, tilt=6, hy=1, lh=(-6, 1), rh=(6, 1), ls="open", rs="open", lz="front", rz="front", eyes="open", mouth="flat")
    ps = tween(
        n,
        (0, P(), "io"), (2, P(eyes="shut", mouth="flat", chest=1), "io"), (5, wide.but(hip=1, chest=1.6, lh=(-7, 8), rh=(7, 8), lf=(-3, 0), rf=(3, 0), eyes="shut"), "snap"), (8, wide, "io"),
        (b, wide, "io"), (37, low, "io"), (39, low.but(hip=6), "snap"), (40, boom, "out"), (43, boom.but(air=7), "io"), (58, boom.but(air=5), "io"),
        (59, P(air=3, lh=(-8, 4), rh=(8, 4), ls="open", rs="open", eyes="wide", mouth="o"), "in"), (66, P(air=0, lh=(-8, 4), rh=(8, 4), ls="open", rs="open", eyes="wide", mouth="o"), "out"),
        (68, P(hip=3, chest=-1, lh=(-6, 6), rh=(6, 6), ls="open", rs="open", eyes="squint", mouth="flat"), "io"), (70, puzzled, "io"), (73, puzzled.but(tilt=-6, yaw=-1.0), "io"), (75, P(eyes="happy", mouth="grin", lh=(-5, 8), rh=(5, 8)), "io"), (77, P(mouth="smile"), "lin"),
    )
    for i in range(5, 40):  # the charge pulls curls and jacket up
        k = min(1.0, (i - 4) / 6)
        t = (i - a) / 24
        shake = (0.6 if i % 4 < 2 else -0.6) if i >= a else 0.0
        q = ps[i]
        ps[i] = q.but(hair=(0.5 * sin(4 * t), -2.6 * k + 0.5 * sin(3 * t)), hem=(0.8 * sin(2 * t), -2.4 * k), x=shake, mouth="grin" if a + 8 <= i < a + 20 else q.mouth)
    rnd = random.Random(11)
    specks = [(rnd.uniform(16, 80), rnd.random(), rnd.choice(("cyan", "white", "cyan", "accLight"))) for _ in range(20)]

    def extra(i: int) -> dict:
        fx = []
        if 4 <= i < 40:
            k = min(1.0, (i - 3) / 6)
            t = (i - a) / 24
            if (i // 6) % 2 == 0 and i >= 8:  # a slow pulse, never a strobe
                fx.append(lit("cyan"))
            seed = 100 + ((i - a) % 24 // 3 if i < b else i)
            rr = random.Random(seed)
            pairs = []
            for s in (-1, 1):
                x = 48 + s * rr.uniform(23, 31)
                y = rr.uniform(20, 40)
                pairs.append(((x, y), (48 + s * rr.uniform(17, 25), y + 14 + 14 * k)))
            if rr.random() < 0.6:
                x = 48 + rr.uniform(-16, 16)
                pairs.append(((x, 74), (x + rr.choice((-1, 1)) * rr.uniform(14, 24), 73)))
            if k > 0.5:
                fx.append(bolts(pairs, seed, 3.2))
            pts = []
            for x, o, c in specks[: int(20 * k)]:
                u = (t * 2 + o) % 1.0
                pts.append((x + 2 * sin(u + o), 72 - 66 * u, c))
            fx.append(motes([p for p in pts if abs(p[0] - 48) > 15 or p[1] < 6]))
        if 40 <= i < 45:
            k = i - 40
            fx.append(ring(48, 74, 10 + 9 * k, ("white", "cyan"), 0.36))
            if k < 4:
                fx.append(lit("white" if k < 2 else "cyan"))
                rr = random.Random(60 + k)
                fx.append(bolts([((48 + 20 * math.cos(q), 40 + 20 * math.sin(q)), (48 + (30 + 5 * k) * math.cos(q), 40 + (30 + 3 * k) * math.sin(q))) for q in [rr.uniform(0, 0.8) + j * math.tau / 7 for j in range(7)]], 60 + k, 2.5))
        if 44 <= i < 51:
            fx.append(glitch((2, 4, 1, 6, 3, 7, 4)[i - 44], i))
        if 50 <= i < 59:
            fx.append(shatter((i - 49) / 9.0, 5))
        if i == 58:
            fx.append(motes([(40, 20, "cyan"), (56, 8, "white"), (60, 34, "cyan")]))
        if 59 <= i < 67:
            fx.append(shatter(1 - (i - 58) / 8.6, 9, fall=True))
        if i in (67, 69):
            fx.append(glitch(2 if i == 67 else 1, i))
        if i == 68:
            fx.append(dust(48, 0.3))
        if 71 <= i <= 74:
            fx.append(sign("what", 72, 14 - (1 if i % 2 else 0)))
        return {"fx": tuple(fx)}
    return add(ps, extra)


# ------------------------------------------------------------------------------------- hammock

HAMMOCK_LOOP = (26, 50)
LEFT, RIGHT = (-24.0, -8.0), (120.0, -8.0)


def nap_in_web() -> List[Pose]:
    n = 62
    a, b = HAMMOCK_LOOP
    ps: List[Pose] = tween(
        20,
        (0, P(), "out"), (2, P(hip=1, chest=-1, yaw=2.0, rh=(3, 5), rs="fist", rz="front", eyes="squint"), "snap"), (4, P(yaw=2.0, rh=(11, -7), rs="point", rz="front", lean=1, tilt=4, eyes="open", mouth="flat"), "io"),
        (6, P(yaw=0.0, rh=(9, -3), rs="grip", rz="front", lh=(-3, 5), ls="fist", lz="front", eyes="squint"), "snap"), (8, P(yaw=-2.0, rh=(9, -3), rs="grip", rz="front", lh=(-11, -7), ls="point", lz="front", tilt=-4, lean=-1, mouth="flat"), "io"),
        (10, P(hip=1, chest=-1, lh=(-8, 3), rh=(8, 3), ls="grip", rs="grip", lz="front", rz="front", eyes="happy", mouth="smile"), "io"), (12, P(lh=(5, 4), rh=(-5, 6), ls="fist", rs="fist", lz="front", rz="front", mouth="smile", tilt=3), "io"),
        (14, P(lh=(-6, 5), rh=(6, 4), ls="fist", rs="fist", lz="front", rz="front", mouth="smile", tilt=-3), "io"), (16, P(hip=5, chest=-2, hy=1, lh=(-6, 8), rh=(6, 8), ls="open", rs="open", eyes="squint", mouth="flat"), "snap"),
        (17, P(air=8, chest=2, lh=(-8, -6), rh=(8, -6), ls="open", rs="open", lz="front", rz="front", eyes="happy", mouth="laugh", lf=(-1, 1), rf=(1, 1), lt=10, rt=-10), "out"), (19, P(air=14, chest=1, lh=(-8, -6), rh=(8, -6), ls="open", rs="open", lz="front", rz="front", eyes="happy", mouth="laugh", lf=(-1, 3), rf=(1, 3)), "lin"),
    )
    lying = P(view="side", air=3, x=1.0, hip=0, lean=1, tilt=10, lh=(9, 3), ls="grip", lz="front", rh=(-8, -6), rs="none", rz="back", lf=(3, 2), rf=(8, 8), lt=-10.0, rt=-34.0, eyes="half", mouth="smile", rot=-62.0)
    drops = [(-30.0, 14, 0.0), (-52.0, 7, 2.0), (-66.0, 0, 5.0), (-64.0, 0, 4.0), (-60.0, 2, 2.0), (-61.0, 4, 0.0)]
    for r, air, sink in drops:
        ps.append(lying.but(rot=r, air=float(air), eyes="happy", mouth="laugh" if sink > 1 else "grin"))
    for i in range(b - a):
        t = i / (b - a)
        sip = max(0.0, math.sin(math.tau * (t - 0.42) / 0.8)) if 0.42 <= t <= 0.82 else 0.0
        ps.append(lying.but(rot=-62 + 4 * sin(t), x=2 + 5 * sin(t), air=3 + 1.2 * abs(sin(t)), rf=(8, 8 + 1.6 * sin(2 * t)), lh=(9 - 3.4 * sip, 3 - 5 * sip),
                            mouth="kiss" if sip > 0.6 else "smile", eyes="shut" if sip > 0.5 else "happy" if 0.84 < t or t < 0.08 else "half", hair=(-1.4 * cos(t), 0.6)))
    out = tween(12, (0, lying.but(rot=-50, air=7, eyes="open", mouth="grin", lh=(8, 6), ls="fist"), "io"), (2, lying.but(rot=-22, air=13, eyes="open", mouth="grin", lh=(9, -2), ls="open", rh=(-8, 0), rs="open", rz="side"), "in"),
                (3, P(air=10, lh=(-8, -3), rh=(8, -3), ls="open", rs="open", lz="front", rz="front", eyes="open", mouth="grin", lf=(-1, 1), rf=(1, 1), hair=(0, -1.5)), "in"), (5, P(hip=5, chest=-2, hy=1, sq=1, lh=(-8, 6), rh=(8, 6), ls="flat", rs="flat", eyes="squint", mouth="flat"), "io"),
                (8, P(chest=1, eyes="happy", mouth="grin", rh=(8, -4), rs="open", rz="front", tilt=-4), "io"), (11, P(mouth="smile"), "lin"))
    ps += out
    ps = follow(ps, False)
    assert len(ps) == n

    def low(i: int):
        """(where the net hangs deepest, how wide it is open)."""
        if i < 11:
            return None
        if i < 16:
            return (48.0, 52.0 - (i - 11)), (i - 10) / 6
        if i < 20:
            return (48.0, 48.0), 1.0
        if i < a:
            return (50.0, 58.0 + drops[i - 20][2]), 1.0
        if i < b:
            t = (i - a) / (b - a)
            return (50.0 + 5 * sin(t), 58.0 - 1.2 * abs(sin(t))), 1.0
        k = i - b
        if k < 3:
            return (49.0, 57.0 - 2 * k), 1.0
        return ((48.0, 44.0 - (k - 3) * 9), 1.0 - (k - 2) * 0.22) if k < 7 else None

    def extra(i: int) -> dict:
        fx = []
        hung = i < b + 7
        for start, end, hand in ((3, RIGHT, "rhand"), (7, LEFT, "lhand")):
            if start <= i < 11:
                u = min(1.0, (i - start + 1) / 2)

                def shot(fig, rig, u=u, end=end, hand=hand):
                    h = getattr(rig, hand)
                    thread(h, (h[0] + (end[0] - h[0]) * u, h[1] + (end[1] - h[1]) * u), 0.0, "white" if u < 1 else "lav")(fig, rig)
                fx.append(shot)
            if i > start and hung:
                fx.append(splat(*end))
        got = low(i)
        if got:
            (x, y), w = got
            fx.append(hammock(LEFT, RIGHT, (x, y), w, front=20 <= i < b + 2))
        if 11 <= i < 16:
            fx += [sign("dash", 20 + 6 * (i % 3), 38 + 4 * (i % 2), False), sign("dash", 72 - 6 * (i % 3), 44 - 4 * (i % 2), False)]
        if 23 <= i < b:
            p = ps[i]

            def tea(fig, rig, p=p, i=i):
                pivot = (48 + round(p.x), 74 - round(p.air) - 27)
                h = turned(rig.lhand, p.rot, pivot)
                sip = p.mouth == "kiss"
                glass((h[0] + 1, h[1] - 1), -34 if sip else 0)(fig, rig)
            fx.append(tea)
        if i in (b + 5, b + 6):
            fx.append(dust(48, (i - b - 4) / 3))
        if a <= i < b:
            t = (i - a) / (b - a)
            fx.append(sign("note", 84 + 2 * sin(2 * t), 34 - 22 * t))
            fx.append(sign("noteL", 8 - 2 * sin(2 * t), 26 - 22 * ((t + 0.5) % 1.0)))
        return {"fx": tuple(fx)}
    return add(ps, extra)
