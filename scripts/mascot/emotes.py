#!/usr/bin/env python3
"""Emotes and motions added after the first 31 animations (same kit, same rules:
integer pixel moves, crisp binary shapes, 2px ink outline, exact palette).

Every function reads k.BASE when it runs, so build.py can swap the base for one that wears an
accessory and get the whole set again with it.
"""
from __future__ import annotations

import math
from typing import Callable, Dict, List, Sequence, Tuple

import numpy as np

import build_frames_v2 as k
from build_frames_v2 import (CX, FEET, HOOD2, INK, LAV, NAVY, RED, SH_L, SH_R, SIZE, T_EYE, WEB, WEBD, WHITE, YELLOW, C, Frames, RGBA,
                             EYE_L, EYE_R, EYES, body_squash, body_stretch, bounce_f, breathe, capsule, disc, draw_limb, ellipse,
                             eye_arch, eye_centres, eye_cut, eyes_closed, head_tilt, hide_hands, lean, lift_leg, lift_leg2, mgrow,
                             mouth, mshift, opaque, outline_of, paint_eyes, pick_rows, rock, rrect, shear, squash, stamp, stamp_c,
                             swing, translate, widen_body)

GREEN = C("72ffb4")
GREEN_D = C("1f8f5c")
STEEL = C("b0b3bc")
STEEL_D = C("4a4a5a")
AMBER = C("c98a3a")
AMBER_L = C("f0b860")
COPPER = C("d98c4a")
TEAR = C("8fb4ff")
WOOD = C("8a5a3c")
WOOD_D = C("5e3b28")


def paint(a: RGBA, layers: Sequence[Tuple[np.ndarray, np.ndarray]]) -> RGBA:
    out = a.copy()
    for m, c in layers:
        out[m] = c
    return out


def boxed(a: RGBA, m: np.ndarray, layers: Sequence[Tuple[np.ndarray, np.ndarray]]) -> RGBA:
    """A shape with the 2px ink outline, then its coloured layers."""
    return paint(a, [(outline_of(m, 2), INK), *layers])


def head_mask(a: RGBA, y: int = 150) -> np.ndarray:
    m = np.zeros((SIZE, SIZE), bool)
    m[:y] = opaque(a)[:y]
    return m


def happy(a: RGBA) -> RGBA:
    return paint_eyes(a, eye_arch(EYE_L, 7) | eye_arch(EYE_R, 7))


def rotate(a: RGBA, deg: float, px: int = 128, py: int = 128) -> RGBA:
    """Exact rotation: quarter turns by np.rot90, the rest by three integer shears."""
    q = int(round(deg / 90.0))
    rest = deg - 90 * q
    out = np.rot90(a, -q % 4).copy()  # the frame is square, so it stays centred
    return k.paeth_rotate(out, math.radians(rest), px, py) if abs(rest) > 0.5 else out


# ---------------------------------------------------------------- acrobatics ---

def anim_backflip() -> Frames:
    crouch = widen_body(body_squash(k.BASE, 14, legs=5), 4)
    tuck = lift_leg2(lift_leg2(body_squash(happy(k.BASE), 10), "L", 13), "R", 13)
    # centre the tucked body so it turns about its own middle
    ys = np.where(opaque(tuck).any(axis=1))[0]
    ball = translate(tuck, 0, 128 - int((ys[0] + ys[-1]) / 2))
    out = [crouch, body_stretch(k.BASE, 10, legs=3)]
    out += [rotate(ball, -d) for d in (50, 110, 180, 250, 310)]
    out += [widen_body(body_squash(k.BASE, 13, legs=4), 6), body_squash(k.BASE, 3)]
    return out


def back_view() -> RGBA:
    """The same figure from behind: hair down to the collar, a plain jacket back."""
    a = hide_hands(k.BASE, True, True).copy()
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    face = np.zeros((SIZE, SIZE), bool)
    for c in (k.T_MASK, k.T_MASK_NAVY, WEB, WEBD, T_EYE, k.SKIN, k.SKIND, k.HOOD, k.HOOD2, k.HOOD3, INK, k.WHITE):
        face |= k.is_color(a, c)
    solid = opaque(a) & (yy >= 50) & (yy < 143)
    edge = solid & ~(mshift(solid, 2, 0) & mshift(solid, -2, 0) & mshift(opaque(a), 0, -2))
    fill = solid & face & ~edge
    a[fill] = k.T_HAIR0
    # curls: short arcs in the hair's highlight colours, on a staggered grid
    for j, cy in enumerate(range(68, 140, 17)):
        for i in range(-3, 4):
            cx = CX + i * 24 + (12 if j % 2 else 0)
            arc = disc(cx, cy, 8.5) & ~disc(cx + 1, cy + 3, 7.6) & fill
            low = disc(cx, cy + 1, 9) & ~disc(cx, cy - 1, 8.4) & (yy > cy + 4) & fill
            a[low] = INK
            a[arc] = k.T_HAIR2 if (i + j) % 2 == 0 else k.T_HAIR_NAVY
    # jacket back: one yoke seam instead of the buttons, pocket and collar points
    torso = (yy >= 150) & (yy < 206) & (xx > 98) & (xx < 158) & opaque(a)
    a[torso & ~k.is_color(a, k.HOOD) & (yy < 200)] = k.HOOD
    a[(yy == 163) & (xx > 98) & (xx < 158)] = k.HOOD3
    a[(yy == 164) & (xx > 98) & (xx < 158)] = k.HOOD2
    return a


def narrow(a: RGBA, f: float) -> RGBA:
    """Keep a fraction of the columns around the centre (a turn seen from the front)."""
    w = int(round(SIZE * f))
    src = np.linspace(0, SIZE - 1, w).round().astype(int)
    out = np.zeros_like(a)
    x0 = CX - w // 2
    out[:, x0 : x0 + w] = a[:, src]
    return out


def anim_spin() -> Frames:
    front, back = k.BASE, back_view()
    flip = lambda a: a[:, ::-1].copy()
    seq = [front, narrow(front, 0.62), narrow(back, 0.62), back, narrow(flip(back), 0.62), narrow(flip(front), 0.62)]
    out = []
    for i, f in enumerate(seq):
        occ = opaque(f)
        for side in (-1, 1):
            x = CX + side * (74 if i % 3 == 0 else 58)
            f = stamp(f, ["x", "x", "x"], x, 150 + (i % 2) * 16, {"x": LAV}, outline=0, behind=occ)
        out.append(f)
    return out


def anim_hang() -> Frames:
    """Upside down on a thread, arms folded, swaying."""
    out = []
    for i, (sw, br) in enumerate([(9, 0), (3, 1), (-9, 0), (-3, 1)]):
        f = breathe(k.BASE if i != 1 else paint_eyes(k.BASE, eyes_closed(5)), br)
        f = f[::-1].copy()
        f = swing(f, sw, pivot=20)
        top = int(np.where(f[:, 104:152, 3].max(axis=1) == 255)[0].min())
        thread = np.zeros((SIZE, SIZE), bool)
        thread[0 : top + 10, CX - 1 : CX + 1] = True
        # a loop of web around both ankles
        wrap = rrect(CX - 34, top + 10, CX + 34, top + 16, 2)
        f = boxed(f, wrap, [(wrap, LAV), (wrap & ~mshift(wrap, 0, 2), WHITE)])
        f[thread] = LAV
        for s in (-1, 1):
            cord = capsule((CX, top + 1), (CX + s * 26, top + 11), 1.0)
            f[cord] = LAV
        out.append(f)
    return out


# --------------------------------------------------------------------- moods ---

def shades(a: RGBA, dy: int, glint: int = -1) -> RGBA:
    """Pixel sunglasses, dy px above (negative) their place on the eyes."""
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    y0 = 80 + dy
    bar = (yy >= y0) & (yy < y0 + 7) & (xx >= 74) & (xx < 188)
    lens = np.zeros((SIZE, SIZE), bool)
    for x0, x1 in ((82, 126), (140, 184)):
        for step, inset in enumerate((0, 0, 0, 0, 2, 4, 8)):
            y = y0 + 4 + step * 4
            lens[max(0, y) : max(0, y + 4), x0 + inset : x1 - inset] = True
    m = bar | lens
    a = boxed(a, m, [(m, INK), (bar & (yy < y0 + 2), STEEL_D)])
    for x0 in (90, 148):  # two steps of reflection
        hi = np.zeros_like(m)
        for s in range(4):
            hi[max(0, y0 + 10 + s * 4) : max(0, y0 + 14 + s * 4), x0 + 12 - s * 4 : x0 + 18 - s * 4] = True
        a[hi & lens] = WHITE if glint >= 0 else LAV
    return a


def anim_cool() -> Frames:
    body = hide_hands(k.BASE, True, False)
    arm = [SH_R, (CX + 64, 186), (CX + 70, 158)]
    dark = lambda a: paint_eyes(a, np.zeros_like(EYES))  # nothing shows past the lenses
    body = dark(body)
    f0 = shades(k.BASE, -76)
    f1 = shades(k.BASE, -34)
    f2 = shades(body_squash(dark(k.BASE), 2), 1)
    f3 = draw_limb(shades(body, 0), [SH_R, (CX + 58, 188), (CX + 64, 190)], "fist", 1)
    f4 = draw_limb(shades(head_tilt(body, -2), 0, 0), arm, "thumb", 1)
    f5 = stamp_c(f4, k.SPARK, 184, 78, {"x": YELLOW, "o": WHITE})
    f6 = stamp_c(f4, k.STAR_S, 184, 78, {"x": WHITE})
    return [f0, f1, f2, f3, f5, f6, f5, f4]


def anim_cry() -> Frames:
    # sad lids: the outer corners drop
    lids = eye_cut(EYE_L, 0.36, -0.38) | eye_cut(EYE_R, 0.36, 0.38)
    base = paint_eyes(k.BASE, lids)
    (lx, ly), (rx, ry) = eye_centres()
    out = []
    for i in range(4):
        f = mouth(base, 11, 5 + (i % 2) * 2, cy=138)
        f = bounce_f(f, [0, 2, 0, 2][i])
        for cx, side in ((lx - 6, -1), (rx + 6, 1)):
            stream = rrect(cx - 5, ly + 14, cx + 5, 132, 2)
            f = boxed(f, stream, [(stream, TEAR)])
            for y in range(ly + 16 + i * 4, 130, 16):
                f[y : y + 6, cx - 3 : cx - 1] = WHITE
            # drops flying off, each on a small arc
            for n in range(2):
                t = (i + n * 2) % 4
                f = stamp_c(f, [".x.", "xxx", ".x."] if t < 2 else ["x"], cx + side * (16 + t * 9), 128 - int(18 * math.sin(math.pi * (t + 1) / 5)) + t * 7,
                            {"x": TEAR})
        puddle = ellipse(CX, 243, 44 + i % 2 * 3, 6) & ~opaque(f)
        f = paint(f, [(outline_of(puddle, 2) & ~opaque(f), INK), (puddle, TEAR)])
        out.append(f)
    return out


def anim_facepalm() -> Frames:
    body = hide_hands(k.BASE, True, False)
    shut = paint_eyes(body, eyes_closed(5))
    f0 = draw_limb(body, [SH_R, (CX + 60, 184), (CX + 58, 160)], "open", 1)
    f1 = draw_limb(shut, [SH_R, (CX + 74, 158), (CX + 34, 112)], "mouth", 1)
    low = head_tilt(squash(shut, pick_rows(140, 156, 5)), 3)
    f2 = draw_limb(low, [SH_R, (CX + 72, 156), (CX + 16, 104)], "mouth", 1)
    f3 = stamp(f2, ["xx", "xx"], 200, 60, {"x": LAV})
    f3 = stamp(f3, ["xx", "xx"], 214, 60, {"x": LAV})
    f3 = stamp(f3, ["xx", "xx"], 228, 60, {"x": LAV})
    f4 = draw_limb(head_tilt(squash(shut, pick_rows(140, 156, 5)), 1), [SH_R, (CX + 72, 156), (CX + 14, 104)], "mouth", 1)
    for n in range(3):
        f4 = stamp(f4, ["xx", "xx"], 200 + n * 14, 60, {"x": LAV})
    return [f0, f1, f2, f3, f4, f3]


def anim_flex() -> Frames:
    proud = paint_eyes(hide_hands(k.BASE, True, True), eye_cut(EYE_L, 0.3, 0.2) | eye_cut(EYE_R, 0.3, -0.2))
    out = []
    for i in range(4):
        up = i % 2 == 0
        f = body_stretch(proud, 2) if up else body_squash(proud, 2)
        dy = -2 if up else 3
        for side in (-1, 1):
            elbow = (CX + side * 82, 166 + dy)
            hand = (CX + side * (74 if up else 80), 128 + dy + (0 if up else 6))
            f = draw_limb(f, [(CX + side * 38, 167 + dy), elbow, hand], "fist", side, r=11.5)
            bump = ellipse(CX + side * 62, 152 + dy, 13, 8 if up else 4)
            vis = bump & ~opaque(f)
            f = paint(f, [(outline_of(bump, 2) & ~opaque(f), INK), (vis, k.HOOD)])
        if up:
            f = stamp_c(f, k.SPARK if i == 0 else k.STAR_S, 28 if i == 0 else 230, 92, {"x": YELLOW, "o": WHITE})
        out.append(f)
    return out


# --------------------------------------------------------------- at the bench ---

def pcb(a: RGBA, x0: int, y0: int, x1: int, y1: int) -> RGBA:
    m = rrect(x0, y0, x1, y1, 2)
    a = boxed(a, m, [(m, GREEN_D), (m & ~mshift(m, 0, 2), GREEN)])
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    a[(yy == y0 + 7) & (xx > x0 + 4) & (xx < x1 - 16)] = COPPER
    a[(xx == x1 - 16) & (yy >= y0 + 7) & (yy < y1 - 4)] = COPPER
    chip = rrect(x0 + 10, y0 + 11, x0 + 26, y1 - 3, 1)
    a[chip] = INK
    a[(yy == y0 + 13) & (xx > x0 + 12) & (xx < x0 + 16)] = STEEL
    return a


def anim_solder() -> Frames:
    down = paint_eyes(hide_hands(k.BASE, True, True), mshift(eye_cut(EYE_L, 0.18, 0.0) | eye_cut(EYE_R, 0.18, 0.0), 0, 3))
    out = []
    for i in range(6):
        f = breathe(down, [0, 1, 1, 0, 1, 1][i])
        f = pcb(f, 84, 184, 142, 210)
        f = draw_limb(f, [SH_L, (CX - 56, 188), (CX - 44, 198)], "fist", -1)
        jig = [0, 1, 0, 2, 1, 0][i]
        tip = (136 - jig, 186)
        hand = (170 - jig, 166)
        f = draw_limb(f, [SH_R, (CX + 62, 188), hand], "fist", 1)
        # the iron: blue grip, steel shaft, hot tip
        grip = capsule((hand[0] + 14, hand[1] - 11), (hand[0] - 8, hand[1] + 6), 4.5)
        shaft = capsule((hand[0] - 10, hand[1] + 8), tip, 1.8)
        f = boxed(f, grip | shaft, [(shaft, STEEL), (grip, WEB)])
        f[disc(*tip, 2.6)] = YELLOW
        fist = rrect(hand[0] - 7, hand[1] - 6, hand[0] + 7, hand[1] + 7, 4)
        f = boxed(f, fist, [(fist, k.SKIN), (fist & ~mshift(fist, -3, -3), k.SKIND)])
        if i in (1, 3, 4):
            f = stamp_c(f, k.SPARK if i == 3 else k.STAR_S, tip[0], tip[1], {"x": YELLOW, "o": WHITE}, scale=3)
        # a curl of flux smoke
        for n in range(3):
            t = (i + n * 2) % 6
            f = stamp_c(f, k.PUFF_S if t < 4 else ["x"], 206 + int(6 * math.sin(t * 1.3 + n)), 148 - t * 20, {"x": LAV if t > 1 else WHITE})
        out.append(f)
    return out


def tea_glass(a: RGBA, cx: int, cy: int, level: int = 16) -> RGBA:
    """A small mint-tea glass, amber with a sprig."""
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    m = rrect(cx - 10, cy - 14, cx + 10, cy + 14, 3)
    tea = m & (yy >= cy + 14 - level - 4)
    a = boxed(a, m, [(m, LAV), (tea, AMBER), (tea & (xx < cx - 5), AMBER_L), (m & (yy >= cy + 9), YELLOW)])
    leaf = capsule((cx + 2, cy - 14), (cx + 8, cy - 22), 3) | capsule((cx, cy - 14), (cx - 4, cy - 21), 2.5)
    return boxed(a, leaf & ~m, [(leaf & ~m, GREEN_D), (leaf & ~m & ~mshift(leaf, 1, 2), GREEN)])


def anim_tea() -> Frames:
    body = hide_hands(k.BASE, True, False)
    out = []
    lows = [(CX + 58, 168), (CX + 58, 168), (CX + 40, 150), (CX + 26, 142), (CX + 26, 141), (CX + 40, 150)]
    for i, (hx, hy) in enumerate(lows):
        sip = i in (3, 4)
        f = happy(body) if sip else body
        f = breathe(f, 1 if i in (1, 4) else 0)
        f = draw_limb(f, [SH_R, (CX + 64, 188), (hx, hy)], "fist", 1)
        f = tea_glass(f, hx - 4, hy - 18, 16 if i < 3 else 11)
        fingers = rrect(hx - 8, hy - 10, hx + 9, hy + 5, 4)
        f = boxed(f, fingers, [(fingers, k.SKIN), (fingers & ~mshift(fingers, -3, -3), k.SKIND)])
        if not sip:
            for n in range(2):
                t = (i + n * 3) % 6
                f = stamp_c(f, ["x", ".x"] if t % 2 else [".x", "x"], hx - 8 + n * 9, hy - 50 - t * 9, {"x": WHITE}, outline=1)
        else:
            f = stamp_c(f, k.HEART_S, 214, 66 - (i - 3) * 8, {"x": RED})
        out.append(f)
    return out


# --------------------------------------------------------------------- shows ---

LED_P = [".xx.", "xwxx", "xxxx", "xxxx", "s..s", "s..s"]
RES_P = ["..xxxx..", "ssxrxyss", "..xxxx.."]
CHIP_P = ["s.s.s", "xxxxx", "xwxxx", "xxxxx", "s.s.s"]


def anim_juggle() -> Frames:
    items = [
        (LED_P, {"x": RED, "w": WHITE, "s": STEEL}),
        (RES_P, {"x": COPPER, "r": RED, "y": YELLOW, "s": STEEL}),
        (CHIP_P, {"x": STEEL_D, "w": WHITE, "s": STEEL}),
    ]
    out = []
    n_frames = 9
    for i in range(n_frames):
        t0 = i / n_frames
        # eyes follow the highest part
        phases = [(t0 + n / 3) % 1 for n in range(3)]
        high = min(phases, key=lambda p: abs(p - 0.36))
        f = paint_eyes(hide_hands(k.BASE, True, True), mshift(EYES, int(round(6 * math.cos(math.pi * high / 0.72))) if high < 0.72 else 0, -4))
        f = bounce_f(f, [0, 1, 2][i % 3])
        for side in (1, -1):
            beat = (t0 * 3 + (0 if side > 0 else 0.5)) % 1
            hy = 168 + int(round(6 * math.sin(2 * math.pi * beat)))
            f = draw_limb(f, [(CX + side * 38, 167), (CX + side * 62, 190), (CX + side * 78, hy)], "palm", side)
        occ = opaque(f)
        for (pat, cols), p in zip(items, phases):
            if p < 0.72:  # up and over, right hand to left hand
                u = p / 0.72
                x = CX + 78 - 156 * u
                y = 158 - 140 * 4 * u * (1 - u)
                f = stamp_c(f, pat, int(x), int(y), cols)
            else:  # handed back low, behind the body
                u = (p - 0.72) / 0.28
                f = stamp_c(f, pat, int(CX - 78 + 156 * u), 164, cols, behind=occ)
        out.append(f)
    return out


def anim_robot() -> Frames:
    """The robot: square arm poses, a hard stop on every beat, slit LED eyes."""
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    slit = np.zeros_like(EYES)
    for cx, cy in eye_centres():
        slit |= rrect(cx - 15, cy - 5, cx + 15, cy + 5, 1)
    body = paint_eyes(hide_hands(k.BASE, True, True), slit, color=GREEN, rim=False)
    U, D, S = "up", "down", "side"
    poses = [(U, D, 0), (U, D, 4), (S, S, 0), (D, U, 0), (D, U, -4), (S, S, 0), (U, U, 0), (D, D, 0)]
    out = []
    for i, (rp, lp, tilt) in enumerate(poses):
        f = head_tilt(body, tilt)
        f = bounce_f(f, 3 if i in (2, 5, 7) else 0)
        # scan line running across the eyes
        scan = slit & (np.abs(((xx - 80) - i * 13) % 104) < 5)
        g = f
        for side, pose in ((1, rp), (-1, lp)):
            sh = (CX + side * 38, 167)
            elbow = (CX + side * 68, 168)
            hand = {U: (CX + side * 70, 130), D: (CX + side * 70, 206), S: (CX + side * 94, 168)}[pose]
            if pose == S:
                elbow = (CX + side * 60, 168)
            g = draw_limb(g, [sh, elbow, hand], "fist", side)
        shown = shear(np.dstack([scan] * 4).astype(np.uint8), lambda y, d=tilt: d if y < 138 else 0, 0, 150)[:, :, 0].astype(bool)
        g[shown & k.is_color(g, GREEN)] = WHITE
        if i in (0, 3, 6):
            g = stamp_c(g, k.NOTE, 34 if i != 3 else 224, 60, {"x": LAV})
        out.append(g)
    return out


def anim_meditate() -> Frames:
    """Cross-legged, floating above its shadow, with slow rings of signal."""
    calm = paint_eyes(hide_hands(k.BASE, True, True), eye_arch(EYE_L, 5) | eye_arch(EYE_R, 5))
    legs_cut = calm.copy()
    legs_cut[208:] = 0
    fold = ellipse(CX, 212, 50, 13)
    knees = fold | disc(CX - 44, 213, 11) | disc(CX + 44, 213, 11)
    out = []
    for i, up in enumerate((0, 2, 5, 7, 5, 2)):
        f = legs_cut.copy()
        under = knees & ~(opaque(f) & (np.mgrid[0:SIZE, 0:SIZE][0] < 206))
        f = paint(f, [(outline_of(knees, 2) & (np.mgrid[0:SIZE, 0:SIZE][0] >= 200) & ~opaque(legs_cut), INK), (under, k.T_PANTS)])
        cross = capsule((CX - 30, 219), (CX + 18, 209), 1.0) & knees
        f[cross] = INK
        for side in (-1, 1):
            f = draw_limb(f, [(CX + side * 38, 167), (CX + side * 58, 186), (CX + side * 48, 204)], "palm", side)
        f = translate(f, 0, -up)
        occ = opaque(f)
        sh = ellipse(CX, 243, 40 - up * 2, 4)
        f[sh & ~occ] = NAVY
        for n in range(2):
            t = (i + n * 3) % 6
            r = 104 + t * 5
            ring = ellipse(CX, 120, r, r) & ~ellipse(CX, 120, r - 2, r - 2)
            ring &= (np.mgrid[0:SIZE, 0:SIZE][0] < 120 - t * 6)
            f[ring & ~occ] = LAV if t < 4 else WEBD
        out.append(f)
    return out


def board(a: RGBA, phase: int) -> RGBA:
    deck = rrect(56, 236, 200, 243, 3)
    nose = capsule((58, 238), (48, 232), 3.2) | capsule((198, 238), (208, 232), 3.2)
    m = deck | nose
    a = boxed(a, m, [(m, RED), (m & ~mshift(m, 0, 2), YELLOW)])
    for cx in (80, 176):
        w = disc(cx, 248, 5.5)
        a = boxed(a, w, [(w, LAV), (disc(cx, 248, 2), INK)])
        ang = phase * math.pi / 4
        a[disc(cx + 3.4 * math.cos(ang), 248 + 3.4 * math.sin(ang), 1.3)] = WEB
    return a


def anim_skate() -> Frames:
    """Riding a skateboard to the right: a low crouch, arms out for balance, jacket leaning back."""
    body = paint_eyes(hide_hands(k.BASE, True, True), mshift(EYES, 4, 0))
    out = []
    for i in range(6):
        crouch = [9, 11, 12, 11, 9, 8][i]
        f = body_squash(body, crouch, legs=4)
        wob = [0, 2, 4, 2, 0, -2][i]
        f = draw_limb(f, [(CX + 38, 167 + crouch // 2), (CX + 62, 166 + wob), (CX + 90, 156 + wob)], "open", 1)
        f = draw_limb(f, [(CX - 38, 167 + crouch // 2), (CX - 62, 172 - wob), (CX - 90, 166 - wob)], "open", -1)
        f = lean(f, 8, pivot=FEET)
        f = translate(f, 0, -2)
        f = board(f, i)
        for n, y in enumerate((120, 176, 222)):
            x = 2 + ((i * 9 + n * 17) % 26)
            f = stamp(f, ["xxxx"], x, y, {"x": LAV}, outline=0, behind=opaque(f))
        out.append(f)
    return out


ANIMS: Dict[str, Tuple[Callable[[], Frames], int, bool]] = {
    "backflip": (anim_backflip, 16, False),
    "spin": (anim_spin, 14, True),
    "hang": (anim_hang, 5, True),
    "cool": (anim_cool, 9, False),
    "cry": (anim_cry, 8, True),
    "facepalm": (anim_facepalm, 7, False),
    "flex": (anim_flex, 5, True),
    "solder": (anim_solder, 8, True),
    "tea": (anim_tea, 4, True),
    "juggle": (anim_juggle, 12, True),
    "robot": (anim_robot, 5, True),
    "meditate": (anim_meditate, 5, True),
    "skate": (anim_skate, 12, True),
}
