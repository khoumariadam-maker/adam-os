"""Things he holds and little signs that float around him. Each returns a painter for Pose.under/over/fx."""
from __future__ import annotations

import px
from px import GROUND, art, blank, paint, put, stamp

K = {"#": "ink", "W": "white", "R": "red", "P": "pink", "Y": "yellow", "L": "lav", "C": "cobalt", "S": "steel", "s": "slate",
     "G": "green", "A": "amber", "B": "wood", "c": "cyan", "g": "goldDark", "k": "shirt"}

ART = {
    "heart": [".RR.RR.", "RPRRRRR", "RRRRRRR", ".RRRRR.", "..RRR..", "...R..."],
    "heartS": ["R.R", "RRR", ".R."],
    "note": ["..YYY", "..Y.Y", "..Y.Y", "YYYYY", "YY.YY"],
    "noteL": ["..LLL", "..L..", "..L..", "LLL..", "LLL.."],
    "z": ["LLLL", "..L.", ".L..", "LLLL"],
    "Z": ["LLLLLL", "....L.", "...L..", "..L...", ".L....", "LLLLLL"],
    "bang": ["YYYY", "YYYY", "YYYY", "YYYY", ".YY.", ".YY.", "....", ".YY.", ".YY."],
    "what": [".YYY.", "Y...Y", "...Y.", "..Y..", ".....", "..Y.."],
    "star": ["...Y...", "...Y...", "YYYYYYY", ".YYYYY.", "..YYY..", ".YY.YY.", "Y.....Y"],
    "dash": ["LLLLL"],
    "one": [".L.", "LL.", ".L.", "LLL"],
    "zero": ["LLL", "L.L", "L.L", "LLL"],
    "heartB": [".RRR.RRR.", "RPPRRRRRR", "RPRRRRRRR", "RRRRRRRRR", ".RRRRRRR.", "..RRRRR..", "...RRR...", "....R...."],
    "spark": ["..W..", "..W..", "WWWWW", "..W..", "..W.."],
    "sparkS": [".W.", "WWW", ".W."],
    "drop": [".c.", "ccc", "cWc", ".c."],
    "vein": ["R..R", ".RR.", ".RR.", "R..R"],
    "dot": ["LL", "LL"],
    "puff": [".LL.", "LLLL", "LLLL", ".LL."],
    "puffS": ["LL", "LL"],
    "ball": [".WWWW.", "WW##WW", "W####W", "WW##WS", "SWWWSS", ".SSSS."],
    "glass": ["c....c", "cWAAAc", "cWAAAc", "cAAAAc", "cAAAAc", ".cccc."],
    "mint": [".G.G", "GGG.", ".GG."],
    "chip": ["S.S.S", "kkkkk", "kWkkk", "kkkkk", "S.S.S"],
    "led": [".RR.", "RPRR", "RRRR", "RRRR", "S..S", "S..S"],
    "res": [".......", "BBYBRBB", "SBYBRBS", "BBYBRBB"],
    "shades": ["SSSSSSSSSSSSSSSSSSSSSSSSS", "SkLLkkkkCSSSSSSSCkkLLkkkS", "SkLkkkkCCS.....SCkLkkkkCS", "SkkkkkCCCS.....SkkkkkCCCS", ".SkkkCCCS.......SkkkCCCS.", "..SSSSSS.........SSSSSS.."],
}


def sign(name: str, x: float, y: float, edge: bool = True):
    """A particle at canvas position (x, y), with its own ink outline so it reads on any wallpaper."""
    def f(fig, rig):
        lay = blank()
        put(lay, art(ART[name], K), x, y)
        if edge:
            px.outline(lay)
        m = lay != px.CLEAR
        fig[m] = lay[m]
    return f


def at_hand(name: str, which: str, dx: float, dy: float):
    def f(fig, rig):
        h = getattr(rig, which)
        lay = blank()
        put(lay, art(ART[name], K), h[0] + dx, h[1] + dy)
        stamp(fig, lay, "ink")
    return f


def shades(dy: float = 0):
    """Sunglasses, drawn on the head so they tilt with it."""
    def f(layer, fx, fy):
        put(layer, art(ART["shades"], K), fx - 12.5, fy - 3 + dy)
    return f


def laptop(glow: int):
    def f(fig, rig):
        x, y = round(rig.hipc[0]), GROUND
        lay = blank()
        lid = px.rrect(x - 9, y - 11, x + 9, y - 2)
        paint(lay, lid, "steel")
        paint(lay, lid & (px.YY < y - 10), "lav")
        paint(lay, px.rect(x - 1, y - 8, x + 1, y - 5) | px.rect(x - 2, y - 7, x + 2, y - 6), "cyan" if glow else "cobalt")
        paint(lay, px.rect(x - 12, y - 2, x + 12, y), "slate")
        stamp(fig, lay, "ink")
    return f


def board(tilt: float, spin: int):
    def f(fig, rig):
        x, g = round(rig.hipc[0]), GROUND
        lay = blank()
        paint(lay, px.rect(x - 14, g - 5, x + 14, g - 3) | px.rect(x - 16, g - 6, x - 13, g - 4) | px.rect(x + 13, g - 6, x + 16, g - 4), "red")
        paint(lay, px.rect(x - 13, g - 5, x + 13, g - 4), "pink")
        for wx in (x - 9, x + 9):
            paint(lay, px.rrect(wx - 2, g - 3, wx + 2, g), "yellow")
            paint(lay, px.rect(wx - 1 + spin % 2, g - 2 + spin // 2, wx + spin % 2, g - 1 + spin // 2), "goldDark")
        if tilt:
            lay = px.rotate(lay, tilt, (x - 9, g - 1))
        stamp(fig, lay, "ink")
    return f


def bench(lit: bool, puff: int):
    """A small board on a stand, a lit joint and a curl of smoke."""
    def f(fig, rig):
        x, y = round(rig.chestc[0]), GROUND
        lay = blank()
        paint(lay, px.rrect(x - 15, y - 9, x + 15, y - 6), "green")
        paint(lay, px.rect(x - 15, y - 7, x + 15, y - 6), "slate")
        for cx, c in ((-11, "shirt"), (-6, "gold"), (9, "red")):
            paint(lay, px.rect(x + cx, y - 11, x + cx + 3, y - 9), c)
        paint(lay, px.rect(x - 12, y - 6, x - 10, y) | px.rect(x + 10, y - 6, x + 12, y), "slate")
        stamp(fig, lay, "ink")
        if lit:
            paint(fig, px.rect(x + 1, y - 11, x + 4, y - 8), "yellow")
            paint(fig, px.rect(x + 2, y - 10, x + 3, y - 9), "white")
    return f


def iron():
    def f(fig, rig):
        hx, hy = rig.rhand
        lay = blank()
        paint(lay, px.limb([(hx + 3, hy - 3), (hx - 1, hy + 1)], [3, 3]), "red")
        paint(lay, px.line((hx - 2, hy + 1), (hx - 6, hy + 5)), "steel")
        stamp(fig, lay, "ink")
    return f


def tears(phase: int):
    def f(fig, rig):
        x, y = rig.head
        for s in (-1, 1):
            cx = x + s * 7
            for k in range(10):
                yy = y + 5 + k
                m = px.rect(cx - 1, yy, cx + 1, yy + 1)
                paint(fig, m & (fig != px.CLEAR), "white" if (k - phase) % 4 == 0 else "cyan")
    return f


def bubble(r: float):
    """The nose bubble of a deep sleeper (drawn on the head)."""
    def f(layer, fx, fy):
        c = (fx + 3 + r, fy + 7 - r * 0.4)
        m = px.ellipse(c[0], c[1], r, r)
        layer[px.grow(m) & ~m & (layer != px.CLEAR)] = px.ID["ink"]
        paint(layer, m, "cyan")
        if r > 1.6:
            paint(layer, px.ellipse(c[0], c[1], r - 1, r - 1), "lav")
            paint(layer, px.rect(c[0] - r * 0.5 - 0.5, c[1] - r * 0.5 - 0.5, c[0] - r * 0.5 + 0.6, c[1] - r * 0.5 + 0.6), "white")
    return f


def bits(pts):
    """Little flecks (confetti, crumbs, loading dots): (x, y, colour). They stay behind him."""
    def f(fig, rig):
        for x, y, c in pts:
            m = px.rect(round(x), round(y), round(x) + 2, round(y) + 2) & (fig == px.CLEAR)
            paint(fig, m, c)
    return f


def held_heart(big: bool):
    """A heart held against his chest; it beats."""
    def f(fig, rig):
        a = art(ART["heartB" if big else "heart"], K)
        lay = blank()
        put(lay, a, rig.chestc[0] - a.shape[1] / 2, rig.chestc[1] + 6 - a.shape[0] / 2)
        stamp(fig, lay, "ink")
    return f
