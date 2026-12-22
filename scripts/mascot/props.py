"""Things he holds and little signs that float around him. Each returns a painter for Pose.under/over/fx."""
from __future__ import annotations

import math

import numpy as np

import px
from px import GROUND, Pt, art, blank, paint, put, stamp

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


# ----------------------------------------------------------------------------------- basketball

BALL_R = 5.6


def ball(x: float, y: float, spin: float = 0.0, fast: Pt = (0.0, 0.0), flat: float = 0.0, behind: bool = False):
    """A basketball. `spin` turns its seams (degrees), `fast` is its speed (it smears along it), `flat` squashes it on the ground."""
    def f(fig, rig):
        lay = blank()
        bx, by = float(round(x)), float(round(y))
        v = math.hypot(*fast)
        k = min(1.0, v / 9)
        ang = math.atan2(fast[1], fast[0]) if v else 0.0
        dx, dy = px.XX - bx, px.YY - by - flat * 0.6
        a, b = dx * math.cos(ang) + dy * math.sin(ang), -dx * math.sin(ang) + dy * math.cos(ang)
        m = (a / (BALL_R + 1.8 * k)) ** 2 + (b / (BALL_R - 0.9 * k)) ** 2 <= 1 if v else (dx / (BALL_R + flat)) ** 2 + (dy / (BALL_R - flat)) ** 2 <= 1
        paint(lay, m, "amber")
        t = math.radians(spin)
        u, w = dx * math.cos(t) + dy * math.sin(t), -dx * math.sin(t) + dy * math.cos(t)
        seam = (np.abs(w) < 0.55) | (np.abs(np.abs(u) - 2.2 - w * w * 0.12) < 0.5)
        paint(lay, m & (dx + dy < -4.4), "amberLight")
        paint(lay, m & (dx + dy > 4.4), "amberDark")
        paint(lay, m & seam, "mouth")
        paint(lay, m & px.rect(bx - 3, by - 4, bx - 1, by - 3), "cream")
        stamp(fig, lay, "ink")
    return f


def trail(pts, colour: str = "amberLight", width: float = 6.0):
    """The smear behind something fast: a wedge that narrows toward where it came from. Only over empty pixels."""
    def f(fig, rig):
        if len(pts) < 2:
            return
        n = len(pts)
        m = px.limb(list(pts), [max(1.0, width * (1 - i / (n - 0.2))) for i in range(n)])
        paint(fig, m & (fig == px.CLEAR), colour)
    return f


HOOP = (96.0, 5.0)  # the middle of the ring
POLE_X = 109


def hoop(up: float, swish: float = 0.0, shake: int = 0):
    """A hoop on a telescopic pole that rises out of the ground (`up` 0..1). `swish` 0..1 lifts the net."""
    def f(fig, rig):
        if up <= 0:
            return
        h = 72 * up
        top = GROUND - h
        x = POLE_X + shake
        lay = blank()
        paint(lay, px.rect(x - 1, top + 6, x + 1, GROUND), "slate")
        paint(lay, px.rect(x - 2, max(top + 6, GROUND - 30 * up), x + 2, GROUND), "steel")
        paint(lay, px.rect(x + 1, max(top + 6, GROUND - 30 * up), x + 2, GROUND), "slate")
        paint(lay, px.rrect(x - 5, GROUND - 3, x + 5, GROUND), "slate")
        paint(lay, px.rect(x - 4, GROUND - 3, x + 4, GROUND - 2), "steel")
        stamp(fig, lay, "ink")
        if up < 0.3:
            return
        ry = top + (HOOP[1] - (GROUND - 72))
        lay = blank()
        board_ = px.rect(x - 5, ry - 14, x - 1, ry + 3)
        paint(lay, board_, "white")
        paint(lay, board_ & (px.XX > x - 2), "lav")
        paint(lay, px.rect(x - 5, ry - 8, x - 4, ry - 1), "red")
        stamp(fig, lay, "ink")
        cx = HOOP[0] + shake
        net = blank()
        depth = 9 - 5 * swish
        for k in range(-3, 4):
            a, b = (cx + k * 2.3, ry + 1), (cx + k * 1.4 + (1.6 * swish if k % 2 else -1.6 * swish), ry + 1 + depth)
            mid = ((a[0] + b[0]) / 2 + (1 if k % 2 else -1), (a[1] + b[1]) / 2)
            paint(net, px.line(a, mid) | px.line(mid, b), "white" if k % 2 else "lav")
        fig[(net != px.CLEAR)] = net[net != px.CLEAR]
        ring = blank()
        paint(ring, px.rect(cx - 8, ry - 1, cx + 8, ry + 1), "red")
        paint(ring, px.rect(cx - 8, ry - 1, cx + 8, ry), "pink")
        paint(ring, px.rect(cx + 7, ry - 1, x - 5, ry + 1), "red")
        stamp(fig, ring, "ink")
    return f


def dust(x: float, age: float, colour: str = "lav", y: float = GROUND):
    """Two little clouds rolling away from a landing; age 0..1."""
    def f(fig, rig):
        r = 2.6 * (1 - age) + 0.6
        for s in (-1, 1):
            for k, d in ((0, 5.0), (1, 9.0)):
                if r - 0.7 * k < 0.9:
                    continue
                cx = x + s * (d + 7 * age)
                m = px.ellipse(cx, y - 1.4 - 3 * age * (k + 0.4), r - 0.7 * k, r - 0.7 * k) & (px.YY < y + 1)
                paint(fig, m & (fig == px.CLEAR), colour)
    return f


def equaliser(t: float, level: float = 1.0):
    """Sound bars behind him, bouncing on the beat (t counts beats)."""
    def f(fig, rig):
        for k in range(-7, 8):
            if abs(k) < 1:
                continue
            x = 48 + k * 5
            kick = max(0.0, 1 - (t % 1.0) * 1.6)
            v = 0.35 + 0.35 * math.sin(k * 2.3 + t * 3.1) + 0.55 * kick * (0.5 + 0.5 * math.cos(k * 0.9))
            h = 2 * round(level * (3 + 22 * max(0.05, min(1.0, v))) / 2)
            m = px.rect(x - 2, GROUND - h, x + 2, GROUND)
            empty = fig == px.CLEAR
            rows = (np.floor(GROUND - px.YY) % 4) < 3  # lit segments
            paint(fig, m & rows & empty, "web")
            paint(fig, m & rows & empty & (px.YY < GROUND - h + 3), "lav")
    return f


# ------------------------------------------------------------------- light, arcs, coming and going


def behind(painter):
    """The same prop, but only where nothing is drawn yet."""
    def f(fig, rig):
        lay = blank()
        painter(lay, rig)
        m = (lay != px.CLEAR) & (fig == px.CLEAR)
        fig[m] = lay[m]
    return f


def rising(painter, u: float, deep: int = 16):
    """A prop on its way out of the ground: 0 = still under it, 1 = up."""
    def f(fig, rig):
        d = round((1 - max(0.0, min(1.0, u))) * deep)
        lay = blank()
        painter(lay, rig)
        moved = blank()
        moved[d:] = lay[: px.H - d]
        m = (moved != px.CLEAR) & (px.YY < GROUND + 1)
        fig[m] = moved[m]
    return f


def glow(colour: str, x0: float, y0: float, x1: float, y1: float, dx: int = 0, dy: int = 1):
    """Light from a prop: the edges of him that face it, inside this box, take its colour."""
    def f(fig, rig):
        px.rim(fig, dx, dy, colour, px.rect(x0, y0, x1, y1))
    return f


def arc(cx: float, cy: float, r: float, a0: float, a1: float, colour: str = "lav", thick: float = 1.6, flat: float = 1.0):
    """The path of something quick: a curved streak that thins out toward a0. Degrees, 0 = right, 90 = down. Behind him."""
    def f(fig, rig):
        d = np.hypot(px.XX - cx, (px.YY - cy) / flat)
        a = np.degrees(np.arctan2((px.YY - cy) / flat, px.XX - cx))
        u = ((a - a0) if a1 > a0 else (a0 - a)) % 360 / max(1e-6, abs(a1 - a0))
        m = (u <= 1) & (np.abs(d - r) < 0.5 + (thick - 0.5) * u)
        paint(fig, m & (fig == px.CLEAR), colour)
    return f
