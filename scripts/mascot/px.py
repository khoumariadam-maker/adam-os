"""Drawing kit: a small indexed canvas where every operation is made of whole pixels."""
from __future__ import annotations

import math
from typing import Dict, Iterable, List, Sequence, Tuple

import numpy as np

SIZE = 96  # the usual frame: the 64px character box plus 16px of room on every side for big moves
PAD = 16
CX = 48.0  # body axis (between columns 47 and 48)
GROUND = 74.0  # bottom edge of the soles; the ink outline is the row below

# The first block are "parts": skins recolour them (src/components/mascot/skins.ts mirrors these).
PALETTE: Dict[str, str] = {
    "mask": "131219", "maskNavy": "23264a", "web": "3a45dc", "webDark": "232a86",
    "hair": "3d2a20", "hairMid": "4e372a", "hairLight": "6b5142", "hairDeep": "231412",
    "hood": "eee7d6", "hoodMid": "d5ccbd", "hoodDark": "a89d8d", "seam": "b58e79", "seamDark": "806e67",
    "shirt": "1a1922", "pants": "262a48", "pantsLight": "39406a", "pantsDark": "191b30", "eye": "fefefe", "eyeShade": "c9cdee",
    "shoe": "f4f1ea", "shoeDark": "a9a6b8",
    "acc": "212cf5", "accDark": "161d9a", "accLight": "c3c6ee", "gold": "ffe55d", "goldDark": "c9a227",
    # fixed colours
    "ink": "03020a", "skin": "c79a80", "skinDark": "8d6b5e", "skinLight": "ddb399", "mouth": "5a2230",
    "white": "ffffff", "red": "ff3a66", "pink": "ff8fb1", "yellow": "ffe55c", "lav": "c3c6ed", "cobalt": "212cf4",
    "slate": "5c6080", "charcoal": "2d2d38", "steel": "9aa0bb", "green": "2faa6c", "amber": "e08a2c", "wood": "a5683a", "cyan": "8fd8ff",
    "amberLight": "ffb765", "amberDark": "a3541f", "cream": "fff3dc", "rose": "d9727f",
    "volt": "fff6b8", "voltDark": "d8a32a", "voltDeep": "8a5a12",  # overclocked hair; its middle tone is "yellow"
    "crimson": "a01c40", "crimsonDark": "5a1028", "plug": "b8e8ff",  # bosses
}
NAMES = list(PALETTE)
ID = {n: i for i, n in enumerate(NAMES)}
RGB = np.array([[int(h[i : i + 2], 16) for i in (0, 2, 4)] for h in PALETTE.values()], dtype=np.uint8)
CLEAR = -1

Layer = np.ndarray
Pt = Tuple[float, float]

# The frame being drawn. A scene with a hoop or a cat needs more room: `canvas(144, 128)` adds it left,
# right and above, and every coordinate keeps its meaning (x = 48 is still his middle).
W = H = SIZE
X0 = Y0 = 0  # coordinates of the frame's top left pixel
YY, XX = np.mgrid[0:H, 0:W] + 0.5


def canvas(w: int = SIZE, h: int = SIZE) -> None:
    global W, H, X0, Y0, XX, YY
    W, H, X0, Y0 = w, h, (SIZE - w) // 2, SIZE - h
    YY, XX = np.mgrid[Y0 : Y0 + H, X0 : X0 + W] + 0.5


def blank() -> Layer:
    return np.full((H, W), CLEAR, dtype=np.int16)


def shift(a: np.ndarray, dx: int, dy: int, fill=None) -> np.ndarray:
    fill = (False if a.dtype == bool else CLEAR) if fill is None else fill
    out = np.full_like(a, fill)
    h, w = a.shape
    x0, x1, y0, y1 = max(0, dx), min(w, w + dx), max(0, dy), min(h, h + dy)
    if x0 < x1 and y0 < y1:
        out[y0:y1, x0:x1] = a[y0 - dy : y1 - dy, x0 - dx : x1 - dx]
    return out


def grow(m: np.ndarray) -> np.ndarray:
    return m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)


def ellipse(cx: float, cy: float, rx: float, ry: float) -> np.ndarray:
    return ((XX - cx) / rx) ** 2 + ((YY - cy) / ry) ** 2 <= 1.0


def rect(x0: float, y0: float, x1: float, y1: float) -> np.ndarray:
    return (XX > x0) & (XX < x1) & (YY > y0) & (YY < y1)


def rrect(x0: float, y0: float, x1: float, y1: float) -> np.ndarray:
    """A box with its four corner pixels knocked off."""
    m = rect(x0, y0, x1, y1)
    c = rect(x0 + 1, y0, x1 - 1, y1) | rect(x0, y0 + 1, x1, y1 - 1)
    return m & c


def poly(pts: Sequence[Pt]) -> np.ndarray:
    inside = np.zeros((H, W), dtype=bool)
    n = len(pts)
    for i in range(n):
        (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
        if y0 == y1:
            continue
        cross = ((y0 > YY) != (y1 > YY)) & (XX < (x1 - x0) * (YY - y0) / (y1 - y0) + x0)
        inside ^= cross
    return inside


def limb(pts: Sequence[Pt], widths: Sequence[float]) -> np.ndarray:
    """A tapering tube through the points."""
    m = np.zeros((H, W), dtype=bool)
    for (a, b), (wa, wb) in zip(zip(pts, pts[1:]), zip(widths, widths[1:])):
        dx, dy = b[0] - a[0], b[1] - a[1]
        L2 = dx * dx + dy * dy or 1e-6
        t = np.clip(((XX - a[0]) * dx + (YY - a[1]) * dy) / L2, 0, 1)
        d = np.hypot(XX - a[0] - t * dx, YY - a[1] - t * dy)
        m |= d <= (wa + (wb - wa) * t) / 2
    return m


def line(a: Pt, b: Pt) -> np.ndarray:
    """1px line (Bresenham) between two points."""
    m = np.zeros((H, W), dtype=bool)
    x0, y0, x1, y1 = (int(math.floor(v)) for v in (*a, *b))
    dx, dy = abs(x1 - x0), -abs(y1 - y0)
    sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
    e = dx + dy
    while True:
        if 0 <= x0 - X0 < W and 0 <= y0 - Y0 < H:
            m[y0 - Y0, x0 - X0] = True
        if (x0, y0) == (x1, y1):
            return m
        e2 = 2 * e
        if e2 >= dy:
            e += dy
            x0 += sx
        if e2 <= dx:
            e += dx
            y0 += sy


def art(rows: Iterable[str], key: Dict[str, str]) -> Layer:
    """ASCII art -> small layer. '.' and ' ' are clear."""
    rows = list(rows)
    w = max(len(r) for r in rows)
    out = np.full((len(rows), w), CLEAR, dtype=np.int16)
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch not in ". ":
                out[y, x] = ID[key[ch]]
    return out


def put(dst: Layer, small: Layer, x: float, y: float, mask: np.ndarray | None = None) -> None:
    """Paste small art with its top-left corner at (x, y)."""
    x, y = int(round(x)) - X0, int(round(y)) - Y0
    h, w = small.shape
    x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if x0 >= x1 or y0 >= y1:
        return
    src = small[y0 - y : y1 - y, x0 - x : x1 - x]
    m = src != CLEAR
    if mask is not None:
        m = m & mask[y0:y1, x0:x1]
    dst[y0:y1, x0:x1][m] = src[m]


def paint(dst: Layer, m: np.ndarray, colour: str) -> None:
    dst[m] = ID[colour]


def stamp(dst: Layer, part: Layer, edge: str | None = "ink") -> None:
    """Put a part on the figure. Where it covers something already drawn it gets its own 1px edge,
    so an arm reads against the jacket; the outside edge is added once, around the whole figure."""
    m = part != CLEAR
    if edge:
        ring = grow(m) & ~m & (dst != CLEAR)
        dst[ring] = ID[edge]
    dst[m] = part[m]


def outline(dst: Layer, colour: str = "ink") -> None:
    m = dst != CLEAR
    dst[grow(m) & ~m] = ID[colour]


def _epx(a: np.ndarray) -> np.ndarray:
    """Scale2x: doubles pixel art without inventing colours, rounding its diagonals."""
    p = np.pad(a, 1, mode="edge")
    c, u, d, l, r = p[1:-1, 1:-1], p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    ok = (u != d) & (l != r)
    out = np.repeat(np.repeat(a, 2, 0), 2, 1)
    out[0::2, 0::2] = np.where(ok & (l == u), l, c)
    out[0::2, 1::2] = np.where(ok & (u == r), r, c)
    out[1::2, 0::2] = np.where(ok & (l == d), l, c)
    out[1::2, 1::2] = np.where(ok & (d == r), r, c)
    return out


def rotate(a: Layer, deg: float, pivot: Pt) -> Layer:
    """RotSprite: enlarge 8x with Scale2x, rotate, then keep one sample per pixel. Edges stay hard."""
    if abs(deg) < 0.5:
        return a
    big = _epx(_epx(_epx(a)))
    t = math.radians(deg)
    c, s = math.cos(t), math.sin(t)
    dx, dy = XX - pivot[0], YY - pivot[1]
    sx = np.floor((pivot[0] - X0 + dx * c + dy * s) * 8).astype(int)
    sy = np.floor((pivot[1] - Y0 - dx * s + dy * c) * 8).astype(int)
    ok = (sx >= 0) & (sy >= 0) & (sx < W * 8) & (sy < H * 8)
    out = blank()
    out[ok] = big[sy[ok], sx[ok]]
    return out


# One step darker, for shadows that fall on something already painted.
DARKER = {"hood": "hoodMid", "hoodMid": "hoodDark", "seam": "seamDark", "pantsLight": "pants", "pants": "pantsDark", "shoe": "shoeDark", "skin": "skinDark", "skinLight": "skin"}
_DARK = np.arange(len(PALETTE) + 1, dtype=np.int16)
for _a, _b in DARKER.items():
    _DARK[ID[_a]] = ID[_b]
_DARK[-1] = CLEAR


def shadow(dst: Layer, m: np.ndarray) -> None:
    dst[m] = _DARK[dst[m]]


def rim(dst: Layer, dx: int, dy: int, colour: str, within: np.ndarray | None = None) -> None:
    """Coloured light from one side: the edge that faces it (just inside the ink) takes its colour."""
    body = (dst != CLEAR) & (dst != ID["ink"])
    solid = dst != CLEAR
    face = body & (~shift(solid, dx * 2, dy * 2) | ~shift(solid, dx, dy))
    if within is not None:
        face &= within
    paint(dst, face, colour)


def ik(a: Pt, b: Pt, l1: float, l2: float, bend: float) -> Tuple[Pt, Pt]:
    """Two-bone reach from a towards b. Returns (joint, end); bend's sign picks the side."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = math.hypot(dx, dy) or 1e-6
    reach = min(d, l1 + l2 - 0.01)
    reach = max(reach, abs(l1 - l2) + 0.01)
    ux, uy = dx / d, dy / d
    end = (a[0] + ux * reach, a[1] + uy * reach)
    k = (l1 * l1 - l2 * l2 + reach * reach) / (2 * reach)
    h = math.sqrt(max(0.0, l1 * l1 - k * k)) * (1 if bend >= 0 else -1)
    return (a[0] + ux * k - uy * h, a[1] + uy * k + ux * h), end


def to_rgba(a: Layer) -> np.ndarray:
    out = np.zeros((*a.shape, 4), dtype=np.uint8)
    m = a != CLEAR
    out[m, :3] = RGB[a[m]]
    out[m, 3] = 255
    return out
