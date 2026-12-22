"""How he moves in Threadline.exe: on the thread, through the air, and into the furniture."""
from __future__ import annotations

from typing import List

from body import Pose
from props import dust, sign
from timing import P, S, add, cos, follow, sin, tween

GRIP = (65, 40)  # where the hand holds the thread, on the canvas (anims.ts mirrors it)
ROPE_ANGLES = range(-88, 89, 8)  # the whole arc: 23 angles, positive = feet to the left
ROPE_BODY = 3  # for each angle: legs trailing, stretched out, thrown forward


def rope() -> List[Pose]:
    """Not played in a row: the game picks the angle, and how his legs are, from his real speed."""
    base = P(view="side", air=4, x=-1.0, lean=1.0, hx=-1, tilt=-5, lh=(13, -9), ls="grip", lz="front")
    trail = base.but(rh=(-9, 7), rs="open", lf=(-6, 3), rf=(-9, 5), lt=34, rt=44, tilt=-9, mouth="flat", eyes="squint", hair=(-2.0, 0.4), hem=(-2, 0))
    line = base.but(rh=(-11, 3), rs="fist", lf=(-3, 0), rf=(-6, 1), lt=30, rt=36, mouth="grin", hair=(-1.4, 0.8), hem=(-1, 1))
    kick = base.but(rh=(-9, -3), rs="open", lf=(9, 7), rf=(7, 4), lt=-26, rt=-22, tilt=2, mouth="laugh", eyes="happy", hair=(-0.6, 1.4), hem=(0, -2))
    return [body.but(rot=a - 6.0, pivot=GRIP) for a in ROPE_ANGLES for body in (trail, line, kick)]


SOAR = S.but(air=2, lean=2, lh=(8, -7), ls="open", rh=(-9, -5), rs="open", lz="back", rz="side", lf=(7, 6), rf=(-7, 4), lt=-14, rt=34, mouth="grin", hair=(-2.2, 0.0), hem=(-2.0, -2.0))


def air() -> List[Pose]:
    n = 8
    return [SOAR.but(lh=(8, -7 + 1.6 * sin(i / n)), rh=(-9, -5 + 1.6 * sin(i / n + 0.3)), rf=(-7 + 1.4 * cos(i / n), 4 + sin(i / n)), lf=(7 - cos(i / n), 6 + sin(i / n + 0.5)),
                     hair=(-2.2 + 0.5 * sin(2 * i / n), 0.4 * cos(2 * i / n)), hem=(-2.0 + (i // 2) % 2, -2.0)) for i in range(n)]


def trick_flip() -> List[Pose]:
    """A tight somersault that opens again."""
    ball = SOAR.but(hip=2, chest=-2, lf=(10, 4), rf=(8, 2), lt=-30, rt=-30, lh=(5, 6), rh=(7, 6), ls="none", rs="fist", rz="side", eyes="squint", mouth="grin", lean=1)
    ps = tween(12, (0, SOAR.but(lh=(9, -9), rh=(5, -9), rz="front"), "out"), (2, ball.but(rot=-50), "lin"), (9, ball.but(rot=-325), "out"), (11, SOAR.but(rot=-360), "lin"))
    return follow(ps, False)


def trick_twist() -> List[Pose]:
    """A pirouette, arms in then out."""
    arms = dict(lh=(-6.0, 5.0), rh=(6.0, 5.0), ls="fist", rs="fist", lz="front", rz="front")
    side = dict(lh=(6.0, 5.0), rh=(4.0, 5.0), ls="fist", rs="fist", lz="back", rz="front", lf=(2.0, 1.0), rf=(-2.0, 2.0), lt=20.0, rt=26.0)
    legs = dict(lf=(2.0, 1.0), rf=(-2.0, 1.0))
    one = [P(view="side", **side), P(yaw=3.0, eyes="happy", mouth="grin", **arms, **legs), P(yaw=-3.0, eyes="happy", mouth="grin", **arms, **legs), P(view="side", mirror=True, **side), P(view="back", **arms, **legs)]
    ps = [SOAR] + one + one + [SOAR]
    return [p.but(air=2 + 2 * sin(i / 24), hair=(-1.4 if not p.mirror else 1.4, 0.8), hem=(0.0, -2.0), chest=1.0) if 0 < i < 11 else p for i, p in enumerate(ps)]


def trick_dive() -> List[Pose]:
    """Flat out, one fist ahead, jacket flapping."""
    flat = S.but(air=2, lean=1, chest=1, lh=(9, -8), ls="fist", lz="front", rh=(-5, 9), rs="fist", lf=(-2, 0), rf=(-4, 2), lt=40, rt=46, tilt=-24, mouth="flat", eyes="squint", rot=58)
    ps = tween(12, (0, SOAR, "out"), (3, flat, "io"), (8, flat.but(rot=64), "io"), (11, SOAR, "lin"))
    return add(ps, lambda i: {"hair": (-1.0, 2.2 + (i % 2) * 0.6), "hem": (0.0, -1.0 - (i % 2) * 2)} if 2 <= i <= 9 else {})


def trick_spin() -> List[Pose]:
    """A star turning through the air."""
    star = P(air=2, lh=(-11, -5), rh=(11, -5), ls="wide", rs="wide", lz="front", rz="front", lf=(-6, 2), rf=(6, 2), lt=20, rt=-20, eyes="happy", mouth="laugh", chest=1)
    ps = tween(12, (0, SOAR, "out"), (1, star, "lin"), (10, star.but(rot=360), "lin"), (11, SOAR, "lin"))
    return [p.but(hair=(-1.6 * cos(p.rot / 360), 1.6 * sin(p.rot / 360))) if 0 < i < 11 else p for i, p in enumerate(ps)]


def splat() -> List[Pose]:
    """Straight into something hard: flattened, then he slides off it with stars around his head."""
    hit = P(view="side", air=2, lean=3, hx=3, sq=2, chest=-1, lh=(9, -6), rh=(12, -5), ls="wide", rs="wide", lz="front", rz="front", lf=(7, 5), rf=(5, 2), lt=-30, rt=-30, eyes="x", mouth="o", hair=(3.0, 0), hem=(2, -2))
    limp = P(air=2, lh=(-8, 3), rh=(8, 3), ls="relax", rs="relax", eyes="spiral", mouth="wobble", tilt=10, lf=(-1, 1), rf=(1, 0), hair=(0, -1.6), hem=(0, -2))
    ps = tween(12, (0, hit, "snap"), (3, hit.but(lean=1, hx=1, sq=1, x=-2), "hold"), (4, limp.but(rot=-10), "io"), (11, limp.but(rot=-34, tilt=-6), "lin"))

    def stars(i: int) -> dict:
        if i < 2:
            return {"fx": (sign("spark", 72, 30), sign("sparkS", 76, 48), sign("spark", 70, 60))}
        return {"fx": tuple(sign("star", 46 + 19 * cos(i / 8 + k / 3) - 2, 13 + 4 * sin(i / 8 + k / 3)) for k in range(3)) if i >= 4 else ()}
    return add(ps, stars)


FLIGHT = {
    "rope": (rope, 8, False), "air": (air, 14, True), "trick-flip": (trick_flip, 22, False), "trick-twist": (trick_twist, 20, False),
    "trick-dive": (trick_dive, 16, False), "trick-spin": (trick_spin, 20, False), "splat": (splat, 14, False),
}
