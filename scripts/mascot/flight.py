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


# ---------------------------------------------------------------- the free hand, while the other one holds on

COARSE = range(-88, 89, 16)  # for moves of the free hand every second angle is enough


def _hanging() -> Pose:
    return P(view="side", air=4, x=-1.0, lean=1.0, hx=-1, tilt=-5, lh=(13, -9), ls="grip", lz="front", rs="fist", lf=(-3, 0), rf=(-6, 1), lt=30, rt=36, mouth="grin", hair=(-1.4, 0.8), hem=(-1, 1))


def _on_rope(moves: List[Pose]) -> List[Pose]:
    return [p.but(rot=a - 6.0, pivot=GRIP) for a in COARSE for p in moves]


def rope_shoot() -> List[Pose]:
    """The free arm snaps forward; the web itself is the game's. Four pictures for each angle."""
    h = _hanging()
    aim = h.but(rz="front", rs="point", eyes="angry", mouth="flat", lf=(-1, 1), rf=(-5, 2))
    return _on_rope([aim.but(rh=(1, 6), rs="fist", chest=-0.6), aim.but(rh=(14, 6), hx=0, chest=0.6), aim.but(rh=(12, 5)), aim.but(rh=(6, 6))])


def rope_emote() -> List[Pose]:
    """Six pictures for each angle: three of a wave, then three of a cheer with his legs kicking."""
    h = _hanging()
    wave = h.but(rz="front", rs="open", eyes="happy", mouth="laugh", tilt=-2, lf=(1, 2), rf=(-4, 3))
    cheer = h.but(rz="front", rs="fist", eyes="star", mouth="laugh", tilt=-3)
    return _on_rope([
        wave.but(rh=(-12, -3)), wave.but(rh=(-11, -7)), wave.but(rh=(-13, 0)),
        cheer.but(rh=(-10, -8), lf=(8, 6), rf=(-6, 4), lt=-24, rt=30), cheer.but(rh=(-8, -11), lf=(4, 3), rf=(0, 5), lt=0, rt=10, chest=1), cheer.but(rh=(-11, -4), lf=(-3, 5), rf=(7, 4), lt=30, rt=-24),
    ])


def pull() -> List[Pose]:
    """Both ends of a tug of war: he hangs by one hand and hauls the boss in with the other. 0-3 repeat, 4-11 are one pull."""
    h = P(view="side", air=5, lean=-1, hx=0, tilt=-6, lh=(9, -11), ls="grip", lz="back", rh=(12, 2), rs="grip", rz="front", lf=(9, 4), rf=(4, 2), lt=-24, rt=-14, eyes="squint", mouth="flat", hair=(1.0, 0.0), hem=(1, 0))
    hold = [h.but(rh=(12 + (i % 2), 2), x=0.6 * (i % 2)) for i in range(4)]
    reach_ = h.but(rh=(14, 0), lean=1, hx=2, eyes="wide", mouth="o")
    haul = h.but(rh=(-6, 4), lean=-4, hx=-2, chest=1, tilt=-14, eyes="shut", mouth="scream", pitch=-2.0, lf=(12, 7), rf=(9, 3), lt=-34, rt=-28, hair=(2.4, 0.6), hem=(2, -1))
    ps = tween(8, (0, reach_, "in"), (2, haul, "hold"), (4, haul.but(rh=(-7, 5), tilt=-11, mouth="grin", eyes="angry", pitch=0.0), "io"), (7, h, "lin"))
    return hold + ps


# ------------------------------------------------------------------------------------- in the air


def air_shoot() -> List[Pose]:
    """A web from one hand, the other thrown back for balance."""
    ready = SOAR.but(lh=(3, 2), ls="fist", lz="front", rh=(-9, -2), eyes="angry", mouth="flat", chest=-0.6)
    snap = ready.but(lh=(14, -3), ls="point", lean=3, hx=1, chest=1, rh=(-11, 1), mouth="grin")
    return tween(6, (0, ready, "hold"), (1, snap, "io"), (3, snap.but(lh=(11, -4)), "io"), (5, SOAR, "lin"))


def hurt() -> List[Pose]:
    """Knocked back: folded over the hit, then arms and legs everywhere."""
    hit = P(view="side", air=3, lean=-3, hx=-2, chest=-2, sq=1, lh=(12, 1), rh=(10, 4), ls="wide", rs="wide", lz="front", rz="front", lf=(11, 5), rf=(8, 3), lt=-30, rt=-30, eyes="x", mouth="scream", pitch=-2.0, hair=(2.8, -0.6), hem=(2, -1))
    flail = P(air=3, lh=(-11, -4), rh=(11, -2), ls="wide", rs="wide", lz="front", rz="front", lf=(-6, 3), rf=(6, 1), lt=24, rt=-30, eyes="wide", mouth="wobble", hair=(1.6, 1.4), hem=(0, -2))
    ps = tween(10, (0, hit, "hold"), (2, hit.but(rot=-16), "out"), (4, flail.but(rot=-22), "io"), (6, flail.but(rot=-8, lh=(-10, 3), rh=(12, -6)), "io"), (8, flail.but(rot=6, lh=(-12, -6), rh=(10, 2)), "io"), (9, SOAR, "lin"))
    return add(ps, lambda i: {"fx": (sign("spark", 64 + 2 * i, 34 - 2 * i), sign("sparkS", 68 + i, 52))} if i < 2 else {})


def bounce() -> List[Pose]:
    """Off a keyboard key: pressed flat, then up like a cork."""
    squat = P(hip=6, chest=-2, sq=2.0, lh=(-10, 3), rh=(10, 3), ls="open", rs="open", lz="front", rz="front", lf=(-4, 0), rf=(4, 0), eyes="shut", mouth="flat", hair=(0, 2.6), hem=(0, 2))
    shoot = P(air=4, chest=3, sq=-1.6, lh=(-6, -12), rh=(6, -12), ls="fist", rs="fist", lz="front", rz="front", lf=(-1, 1), rf=(1, 0), lt=34, rt=-34, eyes="happy", mouth="laugh", hair=(0, 2.4), hem=(0, 2))
    star = P(air=4, lh=(-12, -6), rh=(12, -6), ls="wide", rs="wide", lz="front", rz="front", lf=(-8, 4), rf=(8, 4), lt=22, rt=-22, eyes="happy", mouth="laugh", chest=1, hair=(0, -0.6), hem=(0, -2))
    return tween(11, (0, squat, "hold"), (2, shoot, "hold"), (4, shoot.but(chest=2, sq=-0.6), "io"), (7, star, "io"), (9, star.but(lh=(-11, -3), rh=(11, -3)), "io"), (10, SOAR, "lin"))


def _floating(**kw) -> Pose:
    return P(air=3, lf=(-4, 3), rf=(4, 1), lt=16, rt=-22, hem=(0, -2), hair=(-1.0, -0.6), chest=0.6).but(**kw)


def _drift(ps: List[Pose]) -> List[Pose]:
    """Legs paddle slowly under whatever the top half is doing."""
    n = len(ps)
    return add(ps, lambda i: {"air": ps[i].air + 1.2 * sin(i / n), "lf": (ps[i].lf[0] + 1.6 * sin(2 * i / n), ps[i].lf[1] + 1.2 * cos(2 * i / n)), "rf": (ps[i].rf[0] + 1.6 * sin(2 * i / n + 0.5), ps[i].rf[1] + 1.2 * cos(2 * i / n + 0.5))})


def air_wave() -> List[Pose]:
    """Hello down there."""
    a = _floating(rh=(9, -8), rs="open", rz="front", lh=(-8, 5), eyes="happy", mouth="laugh", tilt=6)
    b = a.but(rh=(13, -5), tilt=3)
    return _drift(tween(15, (0, _floating(), "out"), (2, a, "io"), (4, b, "io"), (6, a, "io"), (8, b, "io"), (10, a, "io"), (12, b, "io"), (14, _floating(mouth="smile"), "lin")))


def air_laugh() -> List[Pose]:
    """Laughing so hard he has to hold his belly."""
    hold = _floating(lh=(3, 8), rh=(-3, 8), ls="open", rs="open", lz="front", rz="front", eyes="happy", mouth="laugh", lf=(-6, 6), rf=(6, 6), lt=30, rt=-30)
    up, down = hold.but(pitch=-3.0, chest=1.6, rot=-9), hold.but(pitch=1.0, chest=-1, rot=-3)
    return _drift(tween(15, (0, _floating(), "out"), (2, down, "io"), (4, up, "io"), (6, down.but(rot=-6), "io"), (8, up.but(rot=-14), "io"), (10, down.but(rot=-4), "io"), (12, up, "io"), (14, _floating(mouth="grin"), "lin")))


def air_flex() -> List[Pose]:
    """Both arms up, twice, for whoever is watching."""
    show = _floating(lh=(-7, -7), rh=(7, -7), ls="fist", rs="fist", lz="front", rz="front", eyes="angry", mouth="grin", chest=2)
    gather = show.but(lh=(-10, 1), rh=(10, 1), chest=-1, eyes="shut", mouth="flat")
    ps = tween(15, (0, _floating(), "in"), (2, gather, "in"), (4, show, "hold"), (8, gather, "in"), (10, show.but(yaw=2.0, tilt=5), "hold"), (13, show.but(tilt=2), "io"), (14, _floating(mouth="grin"), "lin"))
    return add(_drift(ps), lambda i: {"fx": (sign("sparkS", 22, 34), sign("sparkS", 72, 34))} if i in (4, 5, 10, 11) else {})


def air_victory() -> List[Pose]:
    """One fist to the sky, a full turn, and again."""
    up = _floating(rh=(5, -13), rs="fist", rz="front", lh=(-8, 4), ls="fist", eyes="star", mouth="laugh", chest=2, lf=(-2, 0), rf=(5, 6), lt=30, rt=-20)
    coil = up.but(rh=(8, 2), chest=-1, eyes="happy", mouth="grin", lf=(-4, 5), rf=(4, 5))
    side = dict(view="side", lh=(5, 5), rh=(3, 5), ls="fist", rs="fist", lz="back", rz="front", eyes="happy", mouth="laugh")
    ps = tween(15, (0, _floating(), "in"), (1, coil, "in"), (3, up, "hold"), (6, coil, "hold"), (7, P(air=3, **side), "hold"), (8, P(air=4, view="back", lh=(-6, 5), rh=(6, 5)), "hold"), (9, P(air=4, mirror=True, **side), "hold"), (10, up, "hold"), (13, up.but(rh=(6, -11)), "io"), (14, _floating(mouth="grin"), "lin"))
    return add(ps, lambda i: {"hem": (0.0, -2.0)} if 7 <= i <= 9 else {})


FLIGHT = {
    "rope": (rope, 8, False), "air": (air, 14, True), "trick-flip": (trick_flip, 22, False), "trick-twist": (trick_twist, 20, False),
    "trick-dive": (trick_dive, 16, False), "trick-spin": (trick_spin, 20, False), "splat": (splat, 14, False),
    "rope-shoot": (rope_shoot, 20, False), "rope-emote": (rope_emote, 9, False), "pull": (pull, 14, False),
    "air-shoot": (air_shoot, 20, False), "hurt": (hurt, 14, False), "bounce": (bounce, 16, False),
    "air-wave": (air_wave, 14, False), "air-laugh": (air_laugh, 14, False), "air-flex": (air_flex, 14, False), "air-victory": (air_victory, 14, False),
}
# Not played in a row either: the site picks the frame.
PICKED = ("rope", "rope-shoot", "rope-emote", "pull")
WIDE = {"rope": (128, 112), "rope-shoot": (128, 112), "rope-emote": (128, 112), "pull": (128, 112)}


def golden(name: str) -> List[Pose]:
    """The same move with his hair overclocked. build.py keeps only the pixels that differ, so the game can
    lay them over any skin. The locks stream back when he flies sideways, and flicker from frame to frame."""
    ps = FLIGHT[name][0]()
    loose = name in PICKED
    out = []
    for i, p in enumerate(ps):
        side = p.view == "side"
        t = (i * 0.37 if loose else i / 8) % 1.0
        out.append(p.but(crest=0.72, flow=t, wind=(-8.0, 6.0) if side else (0.0, 2.0)))
    return out


GOLDEN = [n for n in FLIGHT if n != "splat"]
