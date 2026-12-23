"""The character, drawn part by part from a Pose. No part is copied or stretched from a still picture."""
from __future__ import annotations

from dataclasses import dataclass, field, replace
from typing import Callable, Dict, List, Optional, Sequence, Tuple

import numpy as np

import crest
import px
from px import CX, GROUND, ID, Layer, Pt, paint, put, stamp

UPPER, FORE = 6.0, 6.0  # arm bones


@dataclass
class Pose:
    view: str = "front"  # front, side (three-quarter, facing right) or back
    x: float = 0.0  # whole figure
    air: float = 0.0  # height off the ground
    hip: float = 0.0  # pelvis lowered by this much (knees bend)
    sway: float = 0.0  # pelvis sideways
    lean: float = 0.0  # chest sideways relative to the pelvis
    chest: float = 0.0  # breathing: chest up (+) or down (-)
    hx: float = 0.0  # head relative to the chest
    hy: float = 0.0
    tilt: float = 0.0  # degrees
    yaw: float = 0.0  # face turned, px (front view)
    pitch: float = 0.0  # face down (+) / up (-), px
    hair: Tuple[float, float] = (0.0, 0.0)  # the hair lags behind the head
    crest: float = 0.0  # overclocked: how far his hair has risen (1 = full, more = overshoot)
    flow: float = 0.0  # where the flame in it is, in turns
    wind: Tuple[float, float] = (0.0, 0.0)  # the locks stream this way
    wick: Tuple[float, float] = (0.0, 0.0)  # one gold curl standing up: how far it bends, how high it is
    hem: Tuple[float, float] = (0.0, 0.0)  # the jacket's hem lags behind the chest
    sq: float = 0.0  # squash (+) or stretch (-) of the head, px; it gets wider as it gets shorter
    eyes: str = "open"
    eyes2: Optional[str] = None  # the other eye, if it differs (wink)
    mouth: str = "calm"
    # Hands: offset from the shoulder. L is screen-left (far arm in side view).
    lh: Pt = (-2.0, 10.5)
    rh: Pt = (2.0, 10.5)
    lb: float = 1.0  # elbow: 1 bends the natural way (down and away), -1 the other way
    rb: float = 1.0
    ls: str = "relax"
    rs: str = "relax"
    lz: str = "side"  # side (between body and head), back, front (over the head)
    rz: str = "side"
    # Feet: x offset from under the hip, height, and which way the toe points
    lf: Pt = (0.0, 0.0)
    rf: Pt = (0.0, 0.0)
    lt: float = 0.0
    rt: float = 0.0
    knees: float = 1.0  # 0 = legs drawn straight from hip to foot (seen from the front, seated)
    legs: str = "stand"  # stand, lotus (cross-legged) or none
    rot: float = 0.0  # whole figure, degrees
    pivot: Optional[Pt] = None  # turn around this point instead of the belly
    mirror: bool = False  # flip the finished frame (for turning around)
    under: Sequence[Callable[[Layer, "Rig"], None]] = field(default_factory=tuple)
    mid: Sequence[Callable[[Layer, "Rig"], None]] = field(default_factory=tuple)  # between his legs: in front of the far one only
    over: Sequence[Callable[[Layer, "Rig"], None]] = field(default_factory=tuple)
    face: Sequence[Callable[[Layer, float, float], None]] = field(default_factory=tuple)  # worn on the head: tilts with it
    fx: Sequence[Callable[[Layer, "Rig"], None]] = field(default_factory=tuple)

    def but(self, **kw) -> "Pose":
        return replace(self, **kw)


@dataclass
class Rig:
    """Where the joints ended up, for props and effects."""
    head: Pt = (0, 0)
    lhand: Pt = (0, 0)
    rhand: Pt = (0, 0)
    hipc: Pt = (0, 0)
    chestc: Pt = (0, 0)


# ------------------------------------------------------------------------------------- hands

_H = {"o": "skin", "d": "skinDark", "l": "skinLight", "#": "ink"}
HANDS: Dict[str, List[str]] = {  # drawn for the screen-right hand
    "relax": [".oo..", "ooood"[:5], "ooood"[:5], ".ooo.", "..dd."],
    "fist": [".ooo.", "loooo", "odddo", "ooooo", ".ddd."],
    "open": ["o.o.o", "ooooo", "ooooo", "ooood", ".odd."],
    "wide": ["o.o..", "ooo.o", "ooooo", "ooood", ".odd."],
    "thumb": [".lo...", ".lo...", ".oooo.", "oodddd", "oooooo", "oodddd", ".oooo."],
    "palm": [".o.o.o", ".ooooo", "oooooo", "oooood", ".ooood", "..ddd."],
    "point": ["..o..", "..o..", ".ooo.", "ooood", ".odd."],
    "flat": ["ooooo", "ooood", ".ddd."],
    "grip": [".ooo.", "loooo", "odddd", ".ooo."],
}


def _hand(fig: Layer, at: Pt, shape: str, mirror: bool, edge: str) -> None:
    if shape == "none":
        return
    a = px.art(HANDS[shape], _H)
    if mirror:
        a = a[:, ::-1]
    layer = px.blank()
    h, w = a.shape
    put(layer, a, at[0] - w / 2, at[1] - h / 2)
    stamp(fig, layer, edge)


# -------------------------------------------------------------------------------------- arms

def _arm(fig: Layer, sh: Pt, hand: Pt, bend: float, shape: str, far: bool, mirror: bool, edge: str, side: bool) -> Pt:
    ways = [px.ik(sh, hand, UPPER, FORE, b) for b in (1, -1)]
    out = -1 if mirror or side else 1
    across = (hand[0] - sh[0]) * out < -2  # reaching over the chest: the elbow drops; otherwise it points out
    ways.sort(key=lambda w: -((w[0][0] - sh[0]) * out * (0.5 if across else 1.0) + (w[0][1] - sh[1]) * (1.0 if across else 0.3)))
    elbow, wrist = ways[0] if bend >= 0 else ways[1]
    sleeve = px.limb([sh, elbow, wrist], [5.4, 5.0, 5.0])
    layer = px.blank()
    paint(layer, sleeve, "hoodMid" if far else "hood")
    # Shade the underside: pixels whose lower or right neighbour is outside the sleeve.
    low = sleeve & ~px.shift(sleeve, 0, -1)
    right = sleeve & ~px.shift(sleeve, -1, 0)
    paint(layer, low if far else low | right, "hoodDark" if far else "hoodMid")
    # The cuff closes the sleeve just before the hand.
    dx, dy = wrist[0] - elbow[0], wrist[1] - elbow[1]
    n = (dx * dx + dy * dy) ** 0.5 or 1
    ux, uy = dx / n, dy / n
    along = (px.XX - wrist[0]) * ux + (px.YY - wrist[1]) * uy
    paint(layer, sleeve & (along > 0.4), "seam" if not far else "seamDark")
    end = (wrist[0] + ux * 3.0, wrist[1] + uy * 3.0)
    if shape != "palm":
        _hand(fig, end, shape, mirror, "ink")
    stamp(fig, layer, edge)
    if shape == "palm":  # pressed on the face, in front of the cuff
        _hand(fig, end, shape, mirror, "ink")
    return end


# -------------------------------------------------------------------------------------- legs

SHOE = [  # three-quarter sneaker, toe to the right
    ".SSSs...",
    "SSSSSSS.",
    "SSSSSSSS",
    "dddddddd",
]
SHOE_FRONT = [
    ".SssS.",
    "SSSSSS",
    "SSSSSS",
    "dddddd",
]


def _shoe(at: Pt, view: str, toe: float, mirror: bool, far: bool) -> Layer:
    key = {"S": "shoeDark" if far else "shoe", "s": "accLight", "d": "shoeDark"}
    a = px.art(SHOE_FRONT if view != "side" else SHOE, key)
    if mirror:
        a = a[:, ::-1]
    layer = px.blank()
    h, w = a.shape
    x = at[0] - (w / 2 if view != "side" else 3.5)
    put(layer, a, x, at[1] - h)
    if abs(toe) > 1:
        layer = px.rotate(layer, toe, (at[0], at[1] - 2))
    return layer


def _leg(fig: Layer, hip: Pt, foot: Pt, view: str, bend: float, toe: float, mirror: bool, far: bool) -> None:
    ankle = (foot[0], foot[1] - 3.0)
    bone = 5.1 if view == "side" else 4.6
    knee, ank = px.ik(hip, ankle, bone, bone, bend)
    if bend == 0:
        knee, ank = ((hip[0] + ankle[0]) / 2, (hip[1] + ankle[1]) / 2), ankle
    m = px.limb([hip, knee, (ank[0], ank[1] - 0.5)], [6.6, 6.0, 5.6])
    layer = px.blank()
    paint(layer, m, "pantsDark" if far else "pants")
    lit = m & ~px.shift(m, 1, 0)
    if not far:
        paint(layer, lit, "pantsLight")
    stamp(fig, layer, "ink")
    stamp(fig, _shoe((ank[0], ank[1] + 3.0), view, toe, mirror, far), "ink")


def _lotus(fig: Layer, x: float, ground: float) -> None:
    layer = px.blank()
    m = (px.ellipse(x - 6.5, ground - 3.2, 7.2, 3.6) | px.ellipse(x + 6.5, ground - 3.2, 7.2, 3.6)) & (px.YY < ground)
    paint(layer, m, "pants")
    paint(layer, m & ~px.shift(m, 0, 1), "pantsLight")
    paint(layer, px.line((x + 1, ground - 1), (x - 7, ground - 4)) & m, "pantsDark")
    stamp(fig, layer, "ink")
    for s in (-1, 1):
        shoe = px.blank()
        a = px.art(["SSSS.", "SSSSS", "ddddd"], {"S": "shoe", "d": "shoeDark"})
        put(shoe, a[:, ::-1] if s < 0 else a, x + s * 6 - 2.5, ground - 3)
        stamp(fig, shoe, "ink")


# ------------------------------------------------------------------------------------- torso

def _torso(fig: Layer, hip: Pt, chest: Pt, view: str, hem: Pt = (0.0, 0.0)) -> None:
    w0, w1 = (8.0, 9.0) if view != "side" else (6.6, 7.2)
    top, bot = chest[1] - 2, hip[1] + 2
    # The hem swings: it trails sideways, and flares when it is thrown up.
    sx, lift = round(hem[0]), max(-1, min(3, round(-hem[1])))
    flare = 1 if lift >= 2 else 0
    lo = bot - max(0, lift - 1)
    l, r = hip[0] - w1 - flare + sx, hip[0] + w1 + flare + sx
    m = px.poly([(chest[0] - w0 + 2, top), (chest[0] + w0 - 2, top), (chest[0] + w0, top + 2), (r, lo - 2 - (sx > 0)),
                 (r, lo - (sx > 1)), (l, lo - (sx < -1)), (l, lo - 2 - (sx < 0)), (chest[0] - w0, top + 2)])
    layer = px.blank()
    paint(layer, m, "hood")
    edge = m & ~px.shift(m, 0, -1)
    paint(layer, m & ~px.shift(m, 0, -2), "hoodMid")
    paint(layer, edge, "hoodDark")
    paint(layer, m & ~px.shift(m, -2, 0) & (px.YY < lo - 1), "hoodMid")

    def mid(y: np.ndarray) -> np.ndarray:  # the jacket's centre line follows the lean
        return hip[0] + (chest[0] - hip[0]) * np.clip((bot - y) / max(1.0, bot - top), 0, 1)

    c = mid(px.YY)
    if view == "back":
        paint(layer, m & (np.abs(px.XX - c) < 0.6) & (px.YY > top + 5), "hoodMid")
        paint(layer, m & (px.YY > top + 4) & (px.YY < top + 5), "seam")
        stamp(fig, layer, "ink")
        return
    if view == "side":
        c = c + 3.0
    else:  # a chest pocket, and the fold it pulls
        px_, py_ = round(chest[0]) + 3, round(top) + 6
        paint(layer, m & px.rect(px_, py_, px_ + 4, py_ + 1), "hoodMid")
    # Black tee in the open collar, then the button line.
    v = np.abs(px.XX - c) + (px.YY - top) * 0.62
    paint(layer, m & (v < 5.4), "seam")
    paint(layer, m & (v < 4.2), "shirt")
    cols = np.floor(c).astype(int)
    line = m & (px.YY > top + 6) & (np.floor(px.XX).astype(int) == cols)
    paint(layer, line, "seam")
    for k in (8, 11):  # buttons
        paint(layer, line & (px.YY > top + k) & (px.YY < top + k + 1), "seamDark")
    stamp(fig, layer, "ink")


# -------------------------------------------------------------------------------------- head

EYES: Dict[str, List[str]] = {  # screen-left eye, 10x10; W white, v shade
    "open": [".WWWW.....", "WWWWWWW...", "WWWWWWWW..", "WWWWWWWWW.", "WWWWWWWWW.", "WWWWWWWWWW", ".WWWWWWWWW", ".WWWWWWWWW", "..WWWWWWv.", "....vvv..."],
    "wide": ["..WWWW....", ".WWWWWWW..", "WWWWWWWWW.", "WWWWWWWWWW", "WWWWWWWWWW", "WWWWWWWWWW", "WWWWWWWWWW", "WWWWWWWWWW", ".WWWWWWWv.", "...vvvv..."],
    "half": ["..........", "..........", "..........", "..........", "WWWWWW....", "WWWWWWWWWW", ".WWWWWWWWW", ".WWWWWWWWW", "..WWWWWWv.", "....vvv..."],
    "shut": ["..........", "..........", "..........", "..........", "..........", "W.........", "WWW.....WW", ".vWWWWWWW.", "...vvvv...", ".........."],
    "none": ["." * 10] * 10,
    "happy": ["..........", "..........", "...WWWW...", "..WWWWWW..", ".WWW..WWW.", ".WW....WW.", ".W......W.", "..........", "..........", ".........."],
    "angry": ["..........", "..........", "WW........", "WWWW......", "WWWWWWW...", "WWWWWWWWW.", ".WWWWWWWWW", ".WWWWWWWWW", "..WWWWWWv.", "....vvv..."],
    "sad": ["..........", "..........", "..........", ".....WWW..", "...WWWWWW.", ".WWWWWWWWW", "WWWWWWWWWW", ".WWWWWWWWW", "..WWWWWWv.", "....vvv..."],
    "squint": ["..........", "..........", "..........", "..........", "WWWW......", "WWWWWWWW..", ".WWWWWWWWW", "...vvvvvv.", "..........", ".........."],
    "x": ["..........", ".WW...WW..", ".WWW.WWW..", "..WWWWW...", "...WWW....", "..WWWWW...", ".WWW.WWW..", ".WW...WW..", "..........", ".........."],
    "heart": ["..........", ".RRR.RRR..", "RPRRRRRRR.", "RPRRRRRRR.", "RRRRRRRRR.", ".RRRRRRR..", "..RRRRR...", "...RRR....", "....R.....", ".........."],
    "star": ["....Y.....", "....Y.....", "...YYY....", "YYYYYYYYY.", ".YYYYYYY..", "..YYYYY...", ".YYYYYYY..", ".YY...YY..", ".Y.....Y..", ".........."],
    "power": ["....WW....", ".WW.WW.WW.", "WW..WW..WW", "WW..WW..WW", "W...WW...W", "W........W", "WW......WW", ".WW....WW.", "..WWWWWW..", "...WWWW..."],
    "spiral": [".WWWWWWW..", "W.......W.", "W.WWWWW.W.", "W.W...W.W.", "W.W.W.W.W.", "W.W.WWW.W.", "W.W.....W.", "W..WWWWW..", ".W........", "..WWWWWW.."],
}
_E = {"W": "eye", "v": "eyeShade", "R": "red", "P": "pink", "Y": "yellow"}

_M = {"s": "skin", "d": "skinDark", "l": "skinLight", "#": "hair", "m": "mouth", "t": "white", "k": "ink", "r": "red"}
MOUTHS: Dict[str, List[str]] = {  # the opening in the mask: moustache, lips, goatee
    "calm": [".sssss..", "ss####ss", "ssdddds.", ".s####s.", "..####.."],
    "smile": [".ssssss.", "ss####ss", "skssssks", "sskkkkss", ".s####s.", "..####.."],
    "grin": [".ssssss.", "ss####ss", "kttttttk", "skttttks", ".skkkks.", "..####.."],
    "laugh": [".ssssss.", "ss####ss", "kttttttk", "kmmmmmmk", "skmrrmks", ".skkkks.", "..####.."],
    "o": [".ssssss.", "ss####ss", "sskkkkss", "sskmmkss", ".skkkks.", "..####.."],
    "yawn": [".ssssss.", "ss####ss", "skkkkkks", "skmmmmks", "skmrrmks", ".skkkks.", "..####.."],
    "scream": ["..ssssss..", ".ss####ss.", "skkkkkkkks", "kttttttttk", "kmmmmmmmmk", "kmmmrrmmmk", "skmrrrrmks", ".skkkkkks.", "..s####s.."],
    "frown": [".ssssss.", "ss####ss", "sskkkkss", "skssssks", ".s####s.", "..####.."],
    "flat": [".ssssss.", "ss####ss", "skkkkkks", ".s####s.", "..####.."],
    "wobble": [".ssssss.", "ss####ss", "sksskssk", "kskksksk", ".s####s.", "..####.."],
    "kiss": [".ssssss.", "ss####ss", "sssrrsss", ".s####s.", "..####.."],
    "none": [],
}
MOUTHS["calm"][0] = ".ssssss."
MOUTHS["calm"][2] = "ssddddss"

# Hair traced from Adam's profile picture, one pixel for one pixel (three plain crown rows left out).
# "D" deep strands and edge, "h" brown, "L" light; dots are open. Column 25 / row 0 sit at x -0.5, y -21.
HAIR = """
....................DDDDDDDDDDDD..................
................DDDDhhhhhhhhhhhDDD................
.............DDDhhhhhhhhhhhhhhhhhhDDDD............
............DDhhhhhhhhhhhhhhhhhhhhhhDD............
...........DDhhLhhhhhhhhhhhhhhhhhhhhhDD...........
..........DDhLLhhhhhhhhhhhhhhhLLLhLhhhDD..........
..........DDhLLLhhhhhLhhhhhhhhLLLLLhLhDD..........
..........DDhhhhhhhhhLLLLhhhhDhhhLLhhhhDD.........
........DDhhhhhhhhhDhhhhhhDhhDDDDhhhhhhhDD........
.........DhhhhhhhDDhhhhhhDhhD...DDhhDhhhDD........
.........DDDhhhhhDhhDDhhDhhDD....DDhhDhDDDD.......
........DDDhhhhhDhhhDhhDDhhD......DDhDhD.DD.......
........DDhhhhhhhhDDhhD..hh........DDhDD.D........
........DDDhhhhhhhDDDDD..h..........DhhDD.........
.........DDDhhhDhDDDDD..............DDhhDD........
..........DDDDDDDD...................Dhh.D........
..........DDDDDD.....................DhD.D........
..........DDDDD......................DD...........
...........DDD.......................D............
...........DDD....................................
...........DDD....................................
............DD....................................
""".strip().split("\n")
HAIR_SIDE_TAIL = {17: (10, 17), 18: (10, 16), 19: (10, 16), 20: (10, 16), 21: (11, 16), 22: (11, 16), 23: (12, 16), 24: (12, 16), 25: (13, 16)}
# From behind there is no face to frame: the strands fall from the crown to an uneven nape.
# Each strand is (column, row, length, lean per row); the nape says how far down each column reaches.
HAIR_BACK_STRANDS = [
    (24, 7, 5, 0.0), (19, 8, 8, -0.3), (30, 8, 7, 0.35), (14, 10, 8, -0.25), (35, 10, 8, 0.25), (26, 14, 9, 0.1), (22, 15, 7, -0.15),
    (11, 16, 6, 0.1), (39, 15, 7, -0.1), (17, 19, 8, 0.1), (32, 18, 8, 0.0), (36, 20, 6, -0.2), (28, 24, 6, 0.0), (21, 24, 6, 0.1), (13, 21, 4, 0.2),
]
HAIR_BACK_NAPE = [(9, 20), (10, 22), (12, 24), (14, 26), (16, 28), (18, 27), (20, 30), (23, 28), (25, 30), (28, 29), (31, 27), (33, 28), (35, 26), (37, 24), (39, 22), (41, 20)]
_HK = {"D": "hairDeep", "h": "hair", "L": "hairLight"}
_GOLD = {"D": "voltDark", "h": "yellow", "L": "volt"}


def _hair_rows(view: str) -> List[List[str]]:
    rows = [list(r) for r in HAIR] + [["."] * 50 for _ in range(31 - len(HAIR))]
    if view == "side":
        for y, (a, b) in HAIR_SIDE_TAIL.items():
            for x in range(a, b):
                rows[y][x] = "h" if a < x < b - 2 else "D"
    elif view == "back":
        ends = {x: end for (a, end), (b, _) in zip(HAIR_BACK_NAPE, HAIR_BACK_NAPE[1:] + [(42, 0)]) for x in range(a, b)}
        for x, end in ends.items():
            for y in range(8, end + 1):
                rows[y][x] = "D" if y >= end - 1 or x in (9, 41) else "h"
        for x, y, n, lean in HAIR_BACK_STRANDS:
            for i in range(n):
                rows[y + i][round(x + lean * i)] = "D"
    return rows


def _hair(layer: Layer, c: Pt, eyes: np.ndarray, lag: Pt, p: Pose) -> None:
    art = px.blank()
    ox, oy = round(c[0]) - 25, round(c[1]) - 21
    for y, r in enumerate(_hair_rows(p.view)):
        k = max(0.0, 1 - y / 16)  # the higher the strand, the more it lags
        dx, dy = round(lag[0] * k), round(lag[1] * k)
        for x, ch in enumerate(r):
            u, v = ox + x + dx - px.X0, oy + y + dy - px.Y0
            if ch != "." and 0 <= u < px.W and 0 <= v < px.H:
                gold = crest.gold(y - 21.0 + (0, 3, 1, 5, 2, 6, 1, 4)[(x + y // 3) % 8], p.crest)  # strand by strand
                art[v, u] = ID[(_GOLD if gold else _HK)[ch]]
    full = [y for y in range(px.H) if (art[y] != px.CLEAR).any()]
    for y in range(full[0] + 1, full[-1]) if full else ():  # a stretched bounce must not open a gap
        if y not in full:
            art[y] = art[y - 1]
    on = (art != px.CLEAR) & ~eyes  # the fringe parts around his eyes, so every look still reads
    ring = px.grow(on) & ~on & ~eyes & (layer != px.CLEAR) & (px.YY < c[1] - 5)
    layer[ring] = ID["ink"]
    layer[on] = art[on]
    if p.crest > 0.02:  # the flames grow out of the crown; below it they stay behind his hair
        lit = layer.copy()
        crest.crest(lit, c, p.view, p.crest, p.flow, lag, p.wind)
        edge = c[1] + lag[1] - 13.5 + np.abs((px.XX - c[0]) * 0.5 % 4 - 2)
        m = (layer == px.CLEAR) | (px.YY < edge)
        layer[m] = lit[m]
    crest.wick(layer, (c[0] + lag[0], c[1] + lag[1]), *p.wick)


def _web(layer: Layer, m: np.ndarray, nose: Pt) -> None:
    """Threads fan out from the bridge of the nose; cross threads sag between them."""
    x, y = nose[0], nose[1]
    lit, dim = "web", "webDark"
    paint(layer, px.line((x + 0.5, y - 14), (x + 0.5, y + 5)) & m, dim)  # a lit and a dark column read
    paint(layer, px.line((x - 0.5, y - 14), (x - 0.5, y + 5)) & m, lit)  # as one centred thread
    for s in (-1, 1):
        o = x - 0.5 + (0 if s < 0 else 0.99)
        for a, b, col in (
            ((o + s * 2, y - 6), (o + s * 7, y - 11), lit),
            ((o + s * 5, y + 9), (o + s * 9, y + 7), lit), ((o + s * 9, y + 7), (o + s * 14, y + 7), dim),
            ((o + s * 9, y + 7), (o + s * 7, y + 12), lit),
        ):
            paint(layer, px.line(a, b) & m, col)


def head(p: Pose, c: Pt, accessory: Optional[Callable] = None) -> Layer:
    """c is the centre of the face."""
    layer = px.blank()
    lag = (p.hair[0], p.hair[1] + p.sq)
    skull = px.ellipse(c[0], c[1] + p.sq * 0.4, 14.0 + p.sq * 0.6, 12.4 - p.sq * 0.6) | px.ellipse(c[0], c[1] + 3.5, 11.0 + p.sq * 0.5, 9.6)
    if p.view == "back":
        paint(layer, skull, "mask")
        _hair(layer, c, np.zeros_like(skull), lag, p)
        if accessory:
            accessory(layer, c, p)
        return layer
    side = p.view == "side"
    fx, fy = c[0] + (4.0 if side else 0) + round(p.yaw), c[1] + round(p.pitch)
    paint(layer, skull, "mask")
    paint(layer, skull & ~px.shift(skull, 1, 0) | skull & ~px.shift(skull, -1, 0) | (skull & ~px.shift(skull, 0, -1)), "maskNavy")
    _web(layer, skull, (fx, fy))

    le, re = p.eyes, p.eyes2 or p.eyes
    eye_y = fy - 4
    seen = np.zeros_like(skull)
    for shape, is_left in ((le, True), (re, False)):
        a = px.art(EYES[shape], _E)
        if not is_left and shape not in ("spiral",):
            a = a[:, ::-1]
        sock = px.art(EYES["wide" if shape in ("wide", "star", "power") else "open"], _E)
        sock = sock if is_left else sock[:, ::-1]
        x = fx - 12 if is_left else fx + 2
        far = (side and not is_left) or p.yaw >= 2 and not is_left or p.yaw <= -2 and is_left
        if far:  # the eye on the turned side is narrower
            keep = [0, 1, 3, 4, 6, 7, 9]
            a, sock = a[:, keep], sock[:, keep]
            x = x + (3 if is_left else 0)
        s = px.blank()
        put(s, sock, x, eye_y)
        ring = px.grow(s != px.CLEAR)
        ring = ring | px.shift(ring, 0, -1)
        paint(layer, ring & skull, "ink")
        e = px.blank()
        put(e, a, x, eye_y)
        m = (e != px.CLEAR) & skull
        layer[m] = e[m]
        seen |= m

    if p.mouth != "none":
        a = px.art(MOUTHS[p.mouth], _M)
        if side:
            a = a[:, 1:]
        w = a.shape[1]
        m = px.blank()
        put(m, a, fx - w / 2 + (0.5 if side else 0), fy + 7)
        on = m != px.CLEAR
        ring = px.grow(on) & ~on & (layer != px.CLEAR)
        layer[ring] = ID["ink"]
        layer[on] = m[on]
    _hair(layer, c, seen, lag, p)
    for f in p.face:
        f(layer, fx, fy)
    if accessory:
        accessory(layer, c, p)
    return layer


# ------------------------------------------------------------------------------------ figure

def _frame(p: Pose):
    """Ground, pelvis, chest, head centre and the two shoulders of a pose."""
    r = lambda v: float(round(v))
    side = p.view == "side"
    base = CX + r(p.x)
    ground = GROUND - r(p.air)
    hip = (base + r(p.sway), ground - 12 + r(p.hip))
    chest = (hip[0] + r(p.lean), hip[1] - 11 - r(p.chest))
    hc = (chest[0] + r(p.hx) + (1 if side else 0), chest[1] - 13 + r(p.hy))
    lsh, rsh = (chest[0] - 7.0, chest[1] + 1.5), (chest[0] + 7.0, chest[1] + 1.5)
    if side:
        lsh, rsh = (chest[0] + 3.5, chest[1] + 1.5), (chest[0] - 2.5, chest[1] + 1.8)
    return base, ground, hip, chest, hc, lsh, rsh


def reach(p: Pose, hand: str, x: float, y: float, **kw) -> Pose:
    """Put a hand ("l" or "r") at a point of the scene, wherever the body is."""
    lsh, rsh = _frame(p)[5:]
    sh = lsh if hand == "l" else rsh
    dx, dy = x - sh[0], y - sh[1]
    d = (dx * dx + dy * dy) ** 0.5 or 1.0
    k = max(0.0, d - 3.0) / d  # the hand itself is 3px past the wrist
    return p.but(**{hand + "h": (dx * k, dy * k)}, **kw)


def draw(p: Pose, accessory: Optional[Callable] = None) -> Layer:
    fig = px.blank()
    rig = Rig()
    side = p.view == "side"
    r = lambda v: float(round(v))
    base, ground, hip, chest, hc, lsh, rsh = _frame(p)
    rig.hipc, rig.chestc, rig.head = hip, chest, hc
    hj = 3.8 if not side else 1.5  # pelvis to hip joint

    for f in p.under:
        f(fig, rig)

    def leg(left: bool, far: bool) -> None:
        f, t = (p.lf, p.lt) if left else (p.rf, p.rt)
        s = -1 if left else 1
        if side:
            hx = hip[0] + (1.5 if left else -1.5)
            foot = (hip[0] - r(p.sway) + r(f[0]) + (1 if left else -1), ground - r(f[1]))
            _leg(fig, (hx, hip[1]), foot, "side", -1, t, False, far)
        else:
            foot = (base + s * 4.0 + r(f[0]), ground - r(f[1]))
            _leg(fig, (hip[0] + s * hj, hip[1] + 0.5), foot, p.view, s * -1 * p.knees, t, left, far)

    def arm(left: bool, far: bool, edge: str) -> None:
        h, b, shp = (p.lh, p.lb, p.ls) if left else (p.rh, p.rb, p.rs)
        sh = lsh if left else rsh
        hand = (sh[0] + h[0], sh[1] + h[1])
        if edge == "hoodDark" and (h[0] > 3) == left and abs(h[0]) > 3 and not side:
            edge = "seamDark"
        if side:
            end = _arm(fig, sh, hand, b, shp, far, False, edge, True)
        else:
            end = _arm(fig, sh, hand, b, shp, far, left, edge, False)
        if left:
            rig.lhand = end
        else:
            rig.rhand = end

    if p.lz == "back":
        arm(True, side, "ink")
    if p.rz == "back":
        arm(False, False, "ink")
    if p.legs == "stand":
        leg(True, side)
        for f in p.mid:
            f(fig, rig)
        leg(False, False)
    _torso(fig, hip, chest, p.view, p.hem)
    if p.legs == "lotus":
        _lotus(fig, hip[0], ground)
    if p.lz == "side":
        arm(True, False, "hoodDark" if not side else "ink")
    if p.rz == "side":
        arm(False, False, "hoodDark")
    h = head(p, hc, accessory)
    h = px.rotate(h, p.tilt, (hc[0], hc[1] + 11))
    over = h != px.CLEAR
    px.shadow(fig, (px.shift(over, 0, 2) | px.shift(over, 0, 1)) & ~over & (px.YY < chest[1] + 5))  # his head shades the collar
    stamp(fig, h, "ink")
    if p.lz == "front":
        arm(True, False, "ink")
    if p.rz == "front":
        arm(False, False, "ink")
    for f in p.over:
        f(fig, rig)
    if p.rot:
        fig = px.rotate(fig, p.rot, p.pivot or (base, ground - 27))
    px.outline(fig)
    if p.mirror:
        fig = fig[:, ::-1].copy()
    for f in p.fx:
        f(fig, rig)
    return fig
