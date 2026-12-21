#!/usr/bin/env python3
"""Part tags and accessories for the Pixel Spider base sprite.

tag_parts() gives every part of the character its own palette entries (see the T_* colours in
build_frames_v2.py). The accessory functions draw on the tagged base, so every animation, which
is built from that base by integer pixel moves, carries the accessory along with the head.
"""
from __future__ import annotations

import math
from typing import Callable, Dict

import numpy as np

import build_frames_v2 as k

# Accessory colours, tagged as well so a skin can recolour them.
ACC = k.C("212cf5")
ACC_D = k.C("161d9a")
ACC_L = k.C("c3c6ee")
GOLD = k.C("ffe55d")
GOLD_D = k.C("c9a227")

# Lower edge of the hair across the forehead: (x, y) points, linear in between.
_HAIRLINE = [(0, 90), (70, 86), (81, 70), (100, 55), (115, 51), (131, 50), (157, 52), (175, 62), (187, 82), (256, 90)]


def _components(m: np.ndarray):
    """4-connected components of a mask, as boolean masks."""
    todo = m.copy()
    while todo.any():
        y, x = np.argwhere(todo)[0]
        comp = np.zeros_like(m)
        stack = [(int(y), int(x))]
        todo[y, x] = False
        while stack:
            cy, cx = stack.pop()
            comp[cy, cx] = True
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < k.SIZE and 0 <= nx < k.SIZE and todo[ny, nx]:
                    todo[ny, nx] = False
                    stack.append((ny, nx))
        yield comp


def tag_parts(base: np.ndarray) -> np.ndarray:
    a = base.copy()
    yy, xx = np.mgrid[0 : k.SIZE, 0 : k.SIZE]
    line = np.interp(np.arange(k.SIZE), [p[0] for p in _HAIRLINE], [p[1] for p in _HAIRLINE])
    above = yy < line[xx]
    is_ = lambda c: k.is_color(base, c)

    # Hair or mask: the ink outlines separate them, so each filled area belongs to one side;
    # an area that leaks across is split at the hairline.
    fill = (is_(k.MASKC) | is_(k.NAVY) | is_(k.HAIR) | is_(k.HAIR2)) & (yy < 142)
    hair = np.zeros_like(fill)
    for comp in _components(fill):
        share = (comp & above).sum() / comp.sum()
        hair |= comp if share > 0.8 and comp.sum() < 1500 else comp & above if share > 0.2 else np.zeros_like(comp)
    head = yy < 142
    for src, tag in ((k.MASKC, k.T_HAIR0), (k.NAVY, k.T_HAIR_NAVY), (k.HAIR, k.T_HAIR), (k.HAIR2, k.T_HAIR2)):
        a[is_(src) & hair] = tag
    a[is_(k.MASKC) & head & ~hair] = k.T_MASK
    a[is_(k.NAVY) & head & ~hair] = k.T_MASK_NAVY

    a[is_(k.MASKC) & (yy >= 142) & (yy < 204)] = k.T_SHIRT
    a[is_(k.MASKC) & (yy >= 204)] = k.T_PANTS

    # The jacket's stitching shares the skin colours; the hands and the neck keep them.
    hands = (yy >= 178) & (yy < 199) & (xx >= 116) & (xx < 144)
    neck = (yy >= 146) & (yy < 156) & (xx >= 122) & (xx < 138)
    cloth = (yy >= 146) & ~hands & ~neck
    a[is_(k.SKIN) & cloth] = k.T_SEAM
    a[is_(k.SKIND) & cloth] = k.T_SEAM2

    a[is_(k.WHITE) & k.EYES] = k.T_EYE
    return a


def _paint(a: np.ndarray, layers) -> np.ndarray:
    out = a.copy()
    for m, c in layers:
        out[m] = c
    return out


def headphones(a: np.ndarray) -> np.ndarray:
    yy, _ = np.mgrid[0 : k.SIZE, 0 : k.SIZE]
    band = k.ellipse(128, 86, 70, 78) & ~k.ellipse(128, 86, 62, 69) & (yy < 80)
    a = _paint(a, [(k.outline_of(band), k.INK), (band, ACC), (band & ~k.mshift(band, 0, 3), ACC_L)])
    for side in (-1, 1):
        cx = 128 + side * 66
        cup = k.rrect(cx - 11, 72, cx + 11, 112, 6)
        pad = k.rrect(cx - side * 12 - 4, 76, cx - side * 12 + 4, 108, 3)
        a = _paint(a, [(k.outline_of(cup | pad), k.INK), (pad, ACC_D), (cup, ACC),
                       (cup & ~k.mshift(cup, 0, -4), ACC_D), (k.disc(cx, 91, 5), ACC_L), (k.disc(cx, 91, 2.4), ACC)])
    return a


def grad_cap(a: np.ndarray) -> np.ndarray:
    yy, xx = np.mgrid[0 : k.SIZE, 0 : k.SIZE]
    skull = k.rrect(90, 26, 166, 50, 5)
    board = np.abs(xx - 128) / 68.0 + np.abs(yy - 22) / 17.0 <= 1.0
    thick = (k.mshift(board, 0, 4) | board) & ~board
    cap = skull | board | thick
    a = _paint(a, [(k.outline_of(cap), k.INK), (skull, ACC_D), (skull & (yy >= 45), ACC), (thick, ACC_D), (board, ACC),
                   (board & ~k.mshift(board, 0, 2), ACC_L)])
    cord = k.capsule((128, 21), (178, 30), 1.6) | k.capsule((178, 30), (180, 54), 1.6)
    knot = k.rrect(175, 52, 186, 57, 1)
    tassel = k.rrect(174, 57, 187, 72, 2)
    button = k.disc(128, 21, 4)
    a = _paint(a, [(k.outline_of(cord | knot | tassel | button), k.INK), (cord, GOLD), (tassel, GOLD), (knot, GOLD_D), (button, GOLD)])
    for x in (178, 182):
        a[60:72, x] = GOLD_D
    return a


def goggles(a: np.ndarray) -> np.ndarray:
    yy, xx = np.mgrid[0 : k.SIZE, 0 : k.SIZE]
    # The strap follows the hair's curve; it only shows where there is hair.
    strap = (np.abs(yy - (44 + ((xx - 128) / 62.0) ** 2 * 16)) <= 4.5) & k.opaque(a)
    a = _paint(a, [(k.outline_of(strap) & k.opaque(a), k.INK), (strap, ACC_D)])
    for cx in (106, 150):
        frame = k.disc(cx, 42, 19)
        lens = k.disc(cx, 42, 13)
        glint = (np.abs((xx - cx) + (yy - 42) + 3) <= 2) & k.disc(cx, 42, 11)
        a = _paint(a, [(k.outline_of(frame), k.INK), (frame, ACC), (frame & ~k.mshift(frame, 0, 3), ACC_L),
                       (k.outline_of(lens, 1), k.INK), (lens, GOLD), (lens & ~k.mshift(lens, 0, -5), GOLD_D), (glint, k.WHITE)])
    bridge = k.rrect(124, 39, 133, 46, 1)
    return _paint(a, [(k.outline_of(bridge), k.INK), (bridge, ACC)])


def crown(a: np.ndarray) -> np.ndarray:
    yy, xx = np.mgrid[0 : k.SIZE, 0 : k.SIZE]
    rim = k.rrect(92, 26, 165, 40, 2)
    spikes = np.zeros_like(rim)
    for cx in (98, 113, 128, 143, 158):
        tall = 26 if cx == 128 else 20
        spikes |= (np.abs(xx - cx) <= (yy - (28 - tall)) * 0.36) & (yy >= 28 - tall) & (yy < 28)
    m = rim | spikes
    a = _paint(a, [(k.outline_of(m), k.INK), (m, GOLD), (m & ~k.mshift(m, -3, 0), GOLD_D), (rim & (yy >= 36), GOLD_D)])
    for i, cx in enumerate((104, 128, 152)):
        gem = k.disc(cx, 32, 3.4)
        a = _paint(a, [(k.outline_of(gem, 1), k.INK), (gem, ACC if i == 1 else k.RED)])
    return a


# Name of the folder under public/mascot/v2 -> what is drawn on the base ("" = the plain base).
OUTFITS: Dict[str, Callable[[np.ndarray], np.ndarray]] = {
    "": lambda a: a,
    "headphones": headphones,
    "gradcap": grad_cap,
    "goggles": goggles,
    "crown": crown,
}
