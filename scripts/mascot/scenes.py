"""The big emotes: little stories with a beginning, a part that repeats and an end."""
from __future__ import annotations

import math
from typing import List

from body import Pose, reach
from cat import Cat, cat as cat_at, cat_on_head
from props import BALL_R, HOOP, ball, dust, equaliser, hoop, sign, trail
from px import GROUND
from timing import P, S, add, cos, follow, sin, tween

# ------------------------------------------------------------------------------------- dance

DANCE_LOOP = (4, 52)


def _two_step(i: int) -> Pose:
    """Step, touch, step, touch; the shoulders answer the hips."""
    t = i / 16
    side = sin(t)
    beat = abs(cos(2 * t)) ** 1.5  # down on the beat
    up = max(0.0, side)
    dn = max(0.0, -side)
    return P(sway=4 * side, lean=-2 * side, hip=0.6 + 2.6 * beat, chest=0.6 - 1.4 * beat, hy=0.6 * beat, tilt=9 * side, sq=0.8 * beat,
             lh=(-6 - 2 * up, 5 - 12 * up + 2 * dn), rh=(6 + 2 * dn, 5 - 12 * dn + 2 * up), ls="fist", rs="fist", lz="front", rz="front",
             lf=(-3 + 2 * up, 3.0 * max(0.0, side - 0.45)), rf=(3 - 2 * dn, 3.0 * max(0.0, -side - 0.45)), eyes="happy", mouth="grin" if i % 8 < 4 else "smile")


def _arm_wave(i: int) -> Pose:
    """A wave runs from one hand, through the shoulders, to the other."""
    def bump(at: float) -> float:
        d = (i / 16 - at + 0.5) % 1.0 - 0.5
        return math.exp(-((d / 0.13) ** 2))
    beat = abs(cos(i / 8)) ** 1.5
    l, c, r = bump(0.14), bump(0.42), bump(0.70)
    return P(hip=0.6 + 1.8 * beat, chest=-0.4 + 2.2 * c, sway=1.6 * (r - l), hx=1.2 * (r - l), hy=-0.4 * c, tilt=7 * (r - l),
             yaw=1.0 * (r - l), lh=(-12 + 2.5 * l, 3 - 10 * l - 2 * c), rh=(12 - 2.5 * r, 3 - 10 * r - 2 * c), ls="flat", rs="flat", lz="front", rz="front",
             lf=(-3, 0), rf=(3, 0), eyes="shut" if 0.3 < i / 16 < 0.55 else "happy", mouth="smile" if c < 0.5 else "o")


def _turn_and_point(i: int) -> Pose:
    arms = dict(lh=(-10.0, 2.0), rh=(10.0, 2.0), ls="flat", rs="flat")
    sarm = dict(lh=(9.0, 3.0), rh=(-9.0, 3.0), ls="flat", rs="flat", lz="back", lf=(3.0, 0.0), rf=(-2.0, 0.0))
    turn = [P(hip=3, chest=-1, yaw=-2.0, lh=(6, 6), rh=(9, 4), ls="fist", rs="fist", rz="front", eyes="happy", mouth="smile"),
            P(yaw=3.0, air=1, eyes="happy", mouth="grin", **arms), P(view="side", air=2, eyes="happy", mouth="grin", **sarm), P(view="back", air=2, **arms),
            P(view="side", mirror=True, air=1, eyes="happy", mouth="grin", **sarm), P(yaw=-2.0, hip=3, chest=-2, eyes="happy", mouth="grin", lh=(-6, 6), rh=(6, 6), ls="fist", rs="fist")]
    if i < 6:
        return turn[i]
    # The pose that ends the phrase: one arm to the sky, hip out, and it holds.
    hit = P(rh=(10, -9), rs="point", rz="front", lh=(-7, 7), ls="fist", sway=-3, lean=2, tilt=-8, chest=1.6, hip=1.2, lf=(-3, 0), rf=(3, 0), eyes="open", eyes2="happy", mouth="grin")
    keys = tween(10, (0, hit.but(rh=(11, -7), chest=2.6, tilt=-13, sway=-4), "out"), (2, hit.but(tilt=-6, chest=1.0), "io"), (4, hit, "io"), (7, hit.but(chest=1.2), "io"),
                 (9, P(hip=2, lh=(-6, 5), rh=(6, 2), ls="fist", rs="fist", lz="front", rz="front", lf=(-3, 0), rf=(3, 0), eyes="happy", mouth="grin"), "lin"))
    return keys[i - 6]


def dance() -> List[Pose]:
    intro = tween(4, (0, P(yaw=1.0, mouth="smile"), "out"), (2, P(hip=3, chest=-2, hy=1, sq=1, lh=(-5, 8), rh=(5, 8), ls="fist", rs="fist", eyes="shut", mouth="smile"), "io"),
                  (4, P(hip=2.6, lh=(-6, 5), rh=(6, 5), ls="fist", rs="fist", eyes="happy", mouth="grin", lf=(-3, 0), rf=(3, 0)), "lin"))
    loop = [_two_step(i) for i in range(16)] + [_arm_wave(i) for i in range(16)] + [_turn_and_point(i) for i in range(16)]
    bow = P(hip=2, chest=-3, hy=2, pitch=2, sq=0.6, lean=1, tilt=4, lh=(7, 6), rh=(9, 5), ls="flat", rs="open", lz="front", eyes="shut", mouth="smile")
    outro = tween(10, (0, P(hip=2.4, lh=(-7, 2), rh=(8, -4), ls="fist", rs="open", rz="front", eyes="happy", mouth="grin", lf=(-2, 0), rf=(2, 0)), "io"), (3, bow, "io"), (6, bow.but(hy=1), "io"), (9, P(mouth="smile"), "lin"))
    ps = intro + loop + outro
    a, b = DANCE_LOOP

    def extra(i: int) -> dict:
        t = (i - a) / 8
        level = min(1.0, max(0.0, (i + 1) / 5)) if i < a else 1.0 if i < b else max(0.0, 1 - (i - b + 1) / 6)
        fx = [equaliser(t, level)] if level > 0 else []
        if a <= i < b:
            k = i - a
            fx += [sign("note", 9 + 1.6 * sin(k / 16), 42 - (k % 16) * 1.5), sign("noteL", 80 - 1.6 * sin(k / 16), 42 - ((k + 8) % 16) * 1.5)]
            if k in (38, 39, 40):
                fx.append(sign("spark" if k == 39 else "sparkS", 66, 17))
        return {"fx": tuple(fx)}
    return add(follow(ps, False), extra)


# -------------------------------------------------------------------------------- basketball

BALL_LOOP = (14, 38)
FLOOR = GROUND - BALL_R + 0.4  # where the ball's middle is when it touches the ground


def basketball() -> List[Pose]:
    n = 72
    stance = S.but(hip=1.0, lean=1, hx=1, lf=(5, 0), rf=(-4, 0), lh=(6, 7), ls="open", lz="back", rz="front", rs="flat", mouth="smile", tilt=2)
    low = stance.but(hip=3.0, lean=2, lf=(9, 0), rf=(-8, 0), tilt=5, pitch=1)
    look = P(yaw=2.0, mouth="smile")
    spin = S.but(lh=(9, -10), ls="point", lz="front", rh=(-6, 7), rs="fist", rz="side", pitch=-1, tilt=-9, lean=-1, hx=-1, mouth="smile", eyes="open", chest=1, lf=(3, 0), rf=(-2, 0))
    load = S.but(hip=5, chest=-2, hy=1, lean=1, sq=1, lh=(8, 1), rh=(12, 1), ls="open", rs="open", lz="front", rz="front", eyes="open", mouth="flat", lf=(3, 0), rf=(-2, 0), tilt=-4)
    jump = S.but(air=7, chest=2, sq=-1, lh=(8, -10), rh=(13, -9), ls="open", rs="open", lz="front", rz="front", mouth="o", pitch=-1, tilt=-6, lf=(1, 0), rf=(-2, 1), lt=20, rt=26)
    hold = jump.but(air=0, hip=1, lt=0.0, rt=0.0, lf=(3, 0), rf=(-2, 0), lh=(9, -9), rh=(12, -6), ls="relax", rs="relax", sq=0.0)
    pump = S.but(hip=1, lean=-1, lh=(7, -8), ls="fist", lz="front", rh=(-7, 6), rs="fist", tilt=-7, eyes="happy", mouth="laugh", chest=2, lf=(3, 0), rf=(-2, 0))
    ps = tween(
        n,
        (0, P(), "io"), (1, look, "io"), (3, look.but(hy=-1, eyes="wide", mouth="o"), "hold"), (5, S.but(pitch=-2, tilt=-5, mouth="smile"), "io"), (8, stance.but(pitch=1), "io"), (13, stance, "io"),
        (22, stance, "io"), (24, low, "io"), (34, low, "io"), (37, stance, "io"),
        (39, stance, "io"), (42, spin, "io"), (46, spin.but(chest=0.4, tilt=-8), "io"), (48, spin, "io"),
        (50, load, "io"), (52, load.but(hip=6), "snap"), (54, jump, "out"), (55, jump.but(air=8), "in"), (58, hold.but(hip=3, sq=1, lh=(9, -7), rh=(12, -5)), "io"), (60, hold, "io"), (62, hold.but(eyes="wide", mouth="o"), "hold"),
        (63, pump.but(hip=4, chest=-1, lh=(6, 4), sq=1), "snap"), (65, pump, "io"), (68, pump.but(chest=1, lh=(7, -6)), "io"), (70, P(eyes="happy", mouth="grin", yaw=2.0), "io"), (71, P(mouth="smile"), "lin"),
    )

    # Where the ball is in every frame: (x, y, seam angle, squash on the ground, behind his near leg).
    at: List[tuple] = [None] * n  # type: ignore[list-item]
    drop = [(96, 2), (96, 11), (96, 23), (96, 40), (95, 62), (94, FLOOR), (87, 52), (79, 44), (72, 45), (66, 52)]  # out of the hoop and over to him
    for k, (x, y) in enumerate(drop):
        at[4 + k] = (x, y, k * 40, 1.6 if y == FLOOR else 0, False)
    dribble = [57, 60, 64.5, FLOOR, 64, 59.5, 57, 56]
    for k in range(8):
        for start in (14, 38 - 8):
            at[start + k] = (64, dribble[k], k * 20, 1.6 if k == 3 else 0, False)
    # Between the legs and back: the last eight frames of the loop are the return trip.
    through = [(63, 58), (60, 62), (54, 66), (48, FLOOR), (42, 65), (37, 61), (35, 59), (34, 58)]
    for k, (x, y) in enumerate(through):
        at[22 + k] = (x, y, -k * 40, 1.4 if k == 3 else 0, 1 <= k <= 5)
        at[30 + k] = (through[7 - k][0], through[7 - k][1] - (1 if k == 7 else 0), k * 40, 1.4 if k == 4 else 0, 2 <= k <= 6)
    for k, (x, y) in enumerate([(64, 57), (64, 62), (64, FLOOR), (65, 54), (66, 38)]):  # one last bounce, higher
        at[38 + k] = (x, y, k * 30, 1.6 if y == FLOOR else 0, False)
    ps = ps[:n]

    out: List[Pose] = []
    for i, p in enumerate(ps):
        out.append(p)
    # Hands on the ball.
    for i in list(range(13, 39)):
        x, y, *_ = at[i]
        touch = y < 61.5
        if 26 <= i <= 33:  # it is behind him: the far arm waits in front, the near hand reaches back
            out[i] = reach(out[i], "r", x + 1, y - 5 if touch else 55, rs="flat", rz="side")
        else:
            out[i] = reach(out[i], "r", x - 1, y - 6 if touch else 53, rs="flat", rz="front")
    for i in range(43, 49):  # spinning on a fingertip
        out[i] = reach(out[i], "l", 65, 42, ls="point")
        at[i] = (66, 32, (i - 43) * 65, 0, False)
    for i, y in ((49, 40), (50, 47), (51, 49), (52, 49), (53, 40), (54, 24)):  # gathered, then up
        at[i] = (63 if i < 53 else 64, y, 0, 0, False)
        out[i] = reach(reach(out[i], "l", 65, y + 3, ls="open"), "r", 59, y + 3, rs="open")
    x0, y0 = 64.0, 24.0
    T = 8
    for k in range(1, T + 1):  # the arc: up over the frame's middle and down through the ring
        u = k / T
        x = x0 + (HOOP[0] - x0) * u
        y = y0 + (HOOP[1] - 3 - y0) * u - 4 * 33 * u * (1 - u)
        at[54 + k] = (x, y, -k * 50, 0, False)
    for k, (x, y) in enumerate([(96, 10), (96, 24), (96, 44), (96, FLOOR), (99, 56), (102, 52)]):
        at[63 + k] = (x, y, k * 30, 1.6 if y == FLOOR else 0, False)
    out = follow(out, False)

    def extra(i: int) -> dict:
        up = min(1.0, (i / 5) ** 0.7) if i < 6 else 1.0 if i < 67 else max(0.0, 1 - (i - 66) / 4)
        over, under, mid, fx = [], [], [], []
        swish = {63: 1.0, 64: 0.7, 65: 0.2}.get(i, 0.0)
        under.append(hoop(up, swish, -1 if i == 6 else 0))
        if i in (1, 2, 3):
            fx.append(dust(100, (i - 1) / 3))
        b = at[i]
        if b:
            x, y, turn, flat, behind = b
            prev = at[i - 1] if i and at[i - 1] else b
            v = (x - prev[0], y - prev[1])
            quick = math.hypot(*v) > 6.5 and not flat
            painter = ball(x, y, turn, v if quick else (0.0, 0.0), flat)
            in_net = i in (4, 5, 62, 63, 64)
            (mid if behind else under if in_net else over).append(painter)
            if in_net:  # the ring stays in front of the ball
                under.insert(0, under.pop())
                under.append(hoop(up, swish))
            if quick:
                fx.append(trail([(x - v[0] * 0.5, y - v[1] * 0.5), (prev[0], prev[1])], width=4.5))
            if flat:
                fx.append(dust(x, 0.35))
        if i == 69:
            fx += [sign("puff", 100, 47, False), sign("sparkS", 97, 44)]
        if i == 70:
            fx.append(sign("puffS", 102, 46, False))
        if 43 <= i < 49:
            fx.append(sign("dash", 74 if i % 2 else 54, 30 + (i % 3), False))
        if 63 <= i <= 66:
            fx += [sign("spark" if i % 2 else "sparkS", 84, 2 - (i - 63)), sign("sparkS" if i % 2 else "spark", 104, 14 + (i - 63))]
        if i == 58:
            fx.append(dust(48, 0.3))
        return {"under": tuple(under), "mid": tuple(mid), "over": tuple(over), "fx": tuple(fx)}
    return add(out, extra)


# --------------------------------------------------------------------------------------- cat

CAT_LOOP = (30, 54)


def cat() -> List[Pose]:
    n = 86
    down = P(yaw=2.0, pitch=2.0, tilt=5, hx=1, mouth="smile", rh=(4, 10), eyes="open")
    kneel = P(hip=6, lean=2, chest=-1, yaw=2.0, pitch=2.0, tilt=3, hx=-3, hy=-1, lf=(-2, 0), rf=(1, 0), eyes="happy", mouth="smile", rs="flat", rz="front", rh=(9, 4), lh=(-3, 9))
    peek = P(yaw=2.0, tilt=3, eyes="wide", mouth="o", chest=1)
    hit = P(hip=2, chest=-2, hy=1, sq=2, eyes="squint", mouth="o", lh=(-8, 4), rh=(8, 4), ls="wide", rs="wide")
    up = P(pitch=-2.0, eyes="open", mouth="smile", chest=0.6)
    ps = tween(
        n,
        (0, P(), "io"), (4, P(yaw=1.0), "io"), (6, peek, "io"), (9, peek.but(chest=0), "io"), (12, down, "io"), (20, down.but(eyes="happy"), "io"),
        (25, kneel, "io"), (54, kneel, "io"), (57, P(yaw=2.0, pitch=1.0, eyes="open", mouth="smile", rh=(5, 8)), "io"), (58, P(yaw=1.0, eyes="wide", mouth="o", rh=(6, 5), hip=1), "hold"),
        (60, hit, "snap"), (62, P(hip=1, chest=1, eyes="wide", mouth="flat", lh=(-7, 5), rh=(7, 5), ls="open", rs="open"), "io"), (66, up, "io"), (74, up.but(eyes="happy", mouth="grin"), "io"),
        (76, up.but(lh=(-8, 4), rh=(8, 4), ls="flat", rs="flat", mouth="grin", eyes="happy", chest=2), "io"), (79, up.but(mouth="smile"), "io"), (82, P(yaw=-2.0, eyes="open", mouth="smile"), "io"), (85, P(), "lin"),
    )
    a, b = CAT_LOOP

    def the_cat(i: int):
        """(cat, layer) in frame i."""
        if i < 3:
            return None
        if i < 9:  # a head looks out from behind his leg
            k = min(1.0, (i - 2) / 4)
            return Cat(x=46 + 12 * k, face=1, pose="walk", step=0.0, eyes="open", tail=0.4, tilt=-6.0 if i > 6 else 0.0), "under"
        if i < 17:  # out it comes, and turns round
            k = i - 9
            return Cat(x=58 + 2.2 * k, face=1, step=(k / 6) % 1, tail=math.sin(k * 0.9)), "under"
        if i < 26:  # back to rub against his leg
            k = i - 17
            push = [0, 0, 1, 2, 2, 1, 0, 0, 0][k]
            return Cat(x=[76, 74, 72, 70, 70, 71, 73, 74, 74][k], face=-1, step=(k / 6) % 1 if k < 4 else 0.0, tail=math.sin(k * 0.8), hx=-push, hy=push * 0.5, tilt=-7.0 * push, eyes="shut" if 2 <= k <= 6 else "open"), "over"
        if i < 30:
            return Cat(x=73, face=-1, pose="sit", tail=0.3 * (i - 26), eyes="open"), "under"
        if i < b:  # petted
            t = (i - a) / 24
            s = sin(2 * t)
            return Cat(x=73, face=-1, pose="sit", tail=sin(t), eyes="shut", hy=0.8 + 0.6 * s, hx=0.8 * s, tilt=5 * s), "under"
        if i < 57:  # it has an idea
            k = i - b
            return Cat(x=74 + k, face=-1, pose="walk", low=1.0 + k * 0.7, eyes="wide", hy=1.0, tail=0.8 if k % 2 else -0.8), "over"
        if i < 60:  # one leap
            x, y, r = ((70, 56, 48), (62, 34, 30), (54, 20, 4))[i - 57]
            return Cat(x=x, y=y, face=-1, pose="leap", rise=r, eyes="wide"), "over"
        if i < 63:
            return Cat(face=-1, pose="walk", low=2.0, eyes="wide", tail=0.5), "head"
        if i < 67:  # treads the curls flat
            return Cat(face=-1, pose="walk", low=1.5 + (i % 2), step=(i % 4) / 4, eyes="open", tail=0.6 if i % 2 else -0.6), "head"
        if i < 79:
            return Cat(face=-1, pose="loaf", eyes="shut", step=0.5 + 0.5 * sin((i - 67) / 8), ear=1 if i in (72, 73) else 0), "head"
        if i < 84:
            return Cat(face=-1, pose="loaf", eyes="open" if i < 81 else "shut"), "gone"
        return None

    # The hand follows the cat's head and back.
    for i in range(25, b):
        u = 0.0 if i < a else (i - a) / 12 % 1.0
        stroke = 0.5 - 0.5 * cos(u)
        lift = max(0.0, -3.0 * sin(u))  # off the fur on the way back
        ps[i] = reach(ps[i], "r", 67 + 6.5 * stroke, 55 + 1.2 * stroke - lift, rs="flat", rz="front")
    ps = follow(ps, False)

    def extra(i: int) -> dict:
        got = the_cat(i)
        fx = []
        if a <= i < b:
            for k in range(2):
                u = ((i - a + 12 * k) % 24) / 24
                fx.append(sign("heart" if k else "heartS", 84 + 4 * k + 2 * sin(u * 2), 50 - 26 * u))
        if i in (6, 7, 8):
            fx.append(sign("bang", 74, 12))
        if i in (57, 58):
            fx.append(dust(74, (i - 57) / 2 + 0.2))
        if i == 58:
            fx.append(trail([(66, 40), (72, 58)], "amberLight", 4))
        if 68 <= i < 79:
            u = ((i - 68) % 11) / 11
            fx.append(sign("z", 66 + 6 * u, 10 - 8 * u))
        if not got:
            return {"fx": tuple(fx)}
        c, where = got
        if where == "head":
            return {"over": (cat_on_head(c, 1.0, 2.0),), "fx": tuple(fx)}
        if where == "gone":  # slides down behind him
            return {"under": (cat_on_head(c, 1.0, 2.0 + (i - 78) * 2.4),), "fx": tuple(fx)}
        return {where: (cat_at(c),), "fx": tuple(fx)}
    return add(ps, extra)
