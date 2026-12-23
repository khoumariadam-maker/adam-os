"""Turning a few key poses into frames: easing, tweening and springs."""
from __future__ import annotations

import math
from dataclasses import fields
from typing import Callable, Dict, List, Tuple

from body import Pose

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
POINTS = [f.name for f in fields(Pose) if isinstance(getattr(P(), f.name), tuple) and f.name not in ("under", "mid", "over", "fx", "face")]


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
    """Overlapping action: the hair hangs on a spring behind the head, the jacket's hem behind the hips."""
    out = _spring(ps, "hair", [(p.x + p.sway + p.lean + p.hx + p.tilt * 0.18, -p.air + p.hip - p.chest + p.hy) for p in ps], loop, stiff, damp, limit)
    return _spring(out, "hem", [(p.x + p.sway + p.lean * 0.5, -p.air + p.hip * 0.6) for p in ps], loop, 0.36, 0.6, 2.4)


def _spring(ps: List[Pose], part: str, pos: List[Tuple[float, float]], loop: bool, stiff: float, damp: float, limit: float) -> List[Pose]:
    u, v = list(pos[0]), [0.0, 0.0]
    out = list(ps)
    for _ in range(4 if loop else 1):
        for i, h in enumerate(pos):
            for k in (0, 1):
                v[k] = v[k] * damp + (h[k] - u[k]) * stiff
                u[k] += v[k]
            off = [max(-limit, min(limit, u[k] - h[k])) for k in (0, 1)]
            was = getattr(ps[i], part)
            out[i] = ps[i].but(**{part: (was[0] + off[0], was[1] + off[1])})
    return out


def add(ps: List[Pose], fn: Callable[[int], dict]) -> List[Pose]:
    return [p.but(**fn(i)) for i, p in enumerate(ps)]
