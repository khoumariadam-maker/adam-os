"""How every emote starts and how it gets back to standing.

moves.py draws the part that repeats. Here each of those gets a wind-up into its first frame and a
way out of it, so he never snaps into a pose or drops out of one.
"""
from __future__ import annotations

from typing import Callable, List, Optional, Sequence, Tuple

from body import Pose
from props import arc, at_hand, dust, sign
from timing import P, follow, sin, tween

Keys = Sequence[Tuple[float, Pose, str]]
Extra = Optional[Callable[[int], dict]]

CROUCH = P(hip=4, chest=-2, hy=1, lh=(-5, 9), rh=(5, 9), eyes="squint")
READY = P(hip=1.6, chest=-1, eyes="shut")
TADA = P(chest=1.4, lh=(-10, -2), rh=(10, -2), ls="open", rs="open", lz="front", rz="front", eyes="happy", mouth="grin")
SMILE = P(mouth="smile")


def bare(p: Pose, **kw) -> Pose:
    return p.but(**{"under": (), "mid": (), "over": (), "face": (), "fx": (), **kw})


def staged(loop: List[Pose], n_in: int, start: Keys, n_out: int, end: Keys, enter: Extra = None, leave: Extra = None) -> List[Pose]:
    """start (from standing to the loop's first frame) + loop + end (from that same frame back to standing).

    `start` ends just before the loop; `end` begins one frame after it. Curls and jacket keep swinging in both."""
    first = bare(loop[0])
    a = follow(tween(n_in, *start, (n_in, first, "lin")), False)
    for i, p in enumerate(a):  # hand the curls over to the loop's own swing
        k = max(0.0, 1 - (n_in - i) / 4)
        a[i] = p.but(hair=tuple(u + (v - u) * k for u, v in zip(p.hair, first.hair)), hem=tuple(u + (v - u) * k for u, v in zip(p.hem, first.hem)))
    b = follow(tween(n_out + 1, (0, first, "io"), *end, (n_out, SMILE, "lin")), False)[1:]
    if enter:
        a = [p.but(**enter(i)) for i, p in enumerate(a)]
    if leave:
        b = [p.but(**leave(i)) for i, p in enumerate(b)]
    return a + list(loop) + b


def sit_down(target: Pose, **kw) -> Keys:
    """Hop, fold the legs in the air, land on the seat."""
    t = bare(target)
    return ((0, P(), "out"), (2, CROUCH.but(**kw), "snap"), (3, t.but(air=5.0, hip=5.0, chest=1.5, lh=(-9, -2), rh=(9, -2), ls="open", rs="open", lz="front", rz="front", **kw), "io"),
            (4, t.but(air=9.0, hip=5.0, chest=1.5, lh=(-9, -4), rh=(9, -4), ls="open", rs="open", lz="front", rz="front", **kw), "in"), (6, t.but(air=0.0, hip=t.hip + 1, chest=-2, hy=2.0, **kw), "io"))


def get_up(at: int, src: Pose) -> Keys:
    """From the seat back onto his feet."""
    s = bare(src)
    return ((at, s.but(air=0.0, chest=-2, hy=1.0, lh=(-7, 9), rh=(7, 9), ls="flat", rs="flat", lz="side", rz="side", eyes="open"), "out"),
            (at + 2, P(air=6, chest=1, lh=(-8, -3), rh=(8, -3), ls="open", rs="open", lz="front", rz="front", lf=(-1, 2), rf=(1, 2), eyes="happy", mouth="grin"), "in"),
            (at + 4, P(hip=4, chest=-2, hy=1, lh=(-6, 7), rh=(6, 7), eyes="happy", mouth="smile"), "io"))


def puffs(at: int, x: float = 48) -> Callable[[int], tuple]:
    return lambda i: (dust(x, (i - at + 1) / 4),) if at <= i < at + 3 else ()


def swish(side: int, i: int, at: int, r: float = 30) -> tuple:
    """The streak of a hand that goes up quickly (screen side -1 or 1)."""
    if not at <= i < at + 2:
        return ()
    a0, a1 = (50, -20) if i == at else (20, -35)
    return (arc(48, 48, r, a0, a1),) if side > 0 else (arc(48, 48, r, 180 - a0, 180 - a1),)
