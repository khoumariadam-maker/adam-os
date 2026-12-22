#!/usr/bin/env python3
"""Look at every frame of every move.

  python3 scripts/mascot/review.py --check                  # measure all frames; exit 1 if something is off
  python3 scripts/mascot/review.py review.html              # one page to play, step and compare them
  python3 scripts/mascot/review.py review.html --only dance,cat --before 25dcdaa

The page needs nothing else: strips, skins and the older version to compare with are inside it.
"""
from __future__ import annotations

import argparse
import base64
import io
import json
import os
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from typing import List

sys.dont_write_bytecode = True

import numpy as np
from PIL import Image

import bosses
import build
import flight
import moves
import outfits
import px
from body import draw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MAX_STRIP = 10000  # px: wider strips risk being shrunk by a phone's graphics chip

# Things that look like mistakes to a machine but are meant, with the reason.
MEANT = {
    ("walk", "slide"): "the feet slide back while the page carries him forward",
    ("run", "slide"): "same as walk",
    ("climb", "slide"): "same as walk",
    ("basketball", "volume"): "a deep crouch springs into a jump shot",
    ("power-up", "volume"): "a deep crouch bursts open",
    ("overclock", "volume"): "he folds up small, then everything boots at once",
    ("cat", "end"): "the cat gets up to jump",
    ("swing", "seam"): "not played in a row: the site picks the frame",
    ("swing", "volume"): "not played in a row: the site picks the frame",
}


def lone(m: np.ndarray) -> int:
    """Pixels that touch nothing else."""
    near = np.zeros_like(m, dtype=int)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            if dx or dy:
                near += px.shift(m, dx, dy)
    return int((m & (near == 0)).sum())


def check(name: str) -> List[str]:
    px.canvas(*moves.SIZES.get(name, (px.SIZE, px.SIZE)))
    fn, _, loop = moves.ANIMS[name]
    ps = fn()
    out: List[str] = []

    def say(kind: str, text: str) -> None:
        if (name, kind) not in MEANT:
            out.append(f"{name}: {text}")

    if len(ps) * px.W > MAX_STRIP:
        say("strip", f"strip is {len(ps) * px.W}px wide (limit {MAX_STRIP})")
    frames = [draw(p, outfits.OUTFITS[""]) for p in ps]
    bare = [draw(p.but(under=(), mid=(), over=(), fx=(), face=(), rot=0.0)) for p in ps]
    for i, f in enumerate(frames):
        m = f != px.CLEAR
        if lone(m):
            say("stray", f"frame {i}: {lone(m)} stray pixel(s)")
        if m[0].any() or m[-1].any() or m[:, 0].any() or m[:, -1].any():
            say("edge", f"frame {i}: art touches the edge of the frame")
    for outfit, wear in outfits.OUTFITS.items():
        if wear:
            for i in range(0, len(ps), max(1, len(ps) // 6)):
                m = draw(ps[i], wear) != px.CLEAR
                if m[0].any() or m[:, 0].any() or m[:, -1].any():
                    say("edge", f"frame {i}: {outfit} touches the edge of the frame")
    area = [int((f != px.CLEAR).sum()) for f in bare]
    pairs = [(i, i + 1) for i in range(len(ps) - 1)] + ([(len(ps) - 1, 0)] if loop and name not in moves.LOOPS else [])
    for a, b in pairs:
        p, q = ps[a], ps[b]
        if p.view == q.view and p.legs == q.legs and abs(area[a] - area[b]) > 0.16 * area[a]:
            say("volume", f"frames {a}-{b}: he changes size by {abs(area[a] - area[b]) / area[a]:.0%}")
        if p.view != q.view or p.mirror != q.mirror or p.legs != "stand" or max(p.air, q.air) >= 1 or p.rot or q.rot:
            continue
        for f in ("lf", "rf"):
            (x0, y0), (x1, y1) = getattr(p, f), getattr(q, f)
            if max(y0, y1) < 0.5 and abs((round(p.x) + round(x0)) - (round(q.x) + round(x1))) > 3:
                say("slide", f"frames {a}-{b}: a planted foot slides")
    if loop:
        a, b = moves.LOOPS.get(name, (0, len(ps)))
        diff = lambda i, j: int((frames[i] != frames[j]).sum())
        inside = sorted(diff(i, i + 1) for i in range(a, b - 1))
        if diff(b - 1, a) > max(1.25 * inside[-1], 120):
            say("seam", f"the loop jumps where it restarts ({diff(b - 1, a)} pixels change; at most {inside[-1]} elsewhere)")
        if name in moves.LOOPS and b < len(ps) and diff(b - 1, b) > max(1.25 * inside[-1], 120):
            say("end", f"the ending does not join the loop ({diff(b - 1, b)} pixels change)")
    return out


def strip(name: str, outfit: str) -> bytes:
    path = os.path.join(build.OUT, outfit, f"{name}.png")
    with open(path, "rb") as fh:
        return fh.read()


def old(rev: str, name: str):
    """(png, meta) of a move at an older commit, or None."""
    show = lambda p: subprocess.run(["git", "show", f"{rev}:public/mascot/v3/{p}"], cwd=ROOT, capture_output=True).stdout
    try:
        m = json.loads(show("anims.json"))[name]
    except (KeyError, ValueError):
        return None
    png = show(f"{name}.png")
    return (png, m) if png else None


def skins() -> list:
    """Every skin's colour changes, from the site's own code."""
    js = """import {SKINS} from './src/components/mascot/skins';import {colourMap} from './src/components/mascot/recolour';
    const c = JSON.parse(process.argv[2]);
    console.log(JSON.stringify(SKINS.map(s=>({id:s.id,name:s.name.en,outfit:s.outfit||'',map:Object.fromEntries(c.map((x:string)=>[x,colourMap(s)(x)]).filter((e:string[])=>e[0]!==e[1]))}))))"""
    tmp = os.path.join(ROOT, ".review-skins.ts")
    try:
        with open(tmp, "w") as fh:
            fh.write(js)
        r = subprocess.run(["npx", "tsx", tmp, json.dumps(list(px.PALETTE.values()))], cwd=ROOT, capture_output=True, text=True, check=True)
        return json.loads(r.stdout)
    finally:
        os.remove(tmp)


def page(names: List[str], before: str, path: str) -> None:
    b64 = lambda b: "data:image/png;base64," + base64.b64encode(b).decode()
    data = {"moves": [], "skins": skins()}
    for n in names:
        o = old(before, n) if before else None
        data["moves"].append({"name": n, **{"w": 96, "h": 96}, **build.meta(n), "png": {k: b64(strip(n, k)) for k in outfits.OUTFITS},
                              "old": {"png": b64(o[0]), "w": 96, "h": 96, **o[1]} if o and o[0] != strip(n, "") else None})
    # In the game his golden hair is a second picture on top. Here they are shown together.
    for n in (n for n in names if n in flight.GOLDEN):
        both = Image.open(io.BytesIO(strip(n, ""))).convert("RGBA")
        both.alpha_composite(Image.open(io.BytesIO(strip(f"gold-{n}", ""))).convert("RGBA"))
        out = io.BytesIO()
        both.quantize(64, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(out, "PNG", optimize=True)
        data["moves"].append({"name": f"{n} (Overclock)", **{"w": 96, "h": 96}, **build.meta(n), "png": {"": b64(out.getvalue())}, "old": None})
    if len(names) == len(moves.ANIMS):
        for boss, parts in bosses.BOSSES.items():
            for part, (_, fps, _) in parts.items():
                with open(os.path.join(build.MASCOT, "bosses", f"{boss}-{part}.png"), "rb") as fh:
                    png = fh.read()
                data["moves"].append({"name": f"{boss}: {part}", "w": bosses.W, "h": bosses.H, "frames": Image.open(io.BytesIO(png)).width // bosses.W, "fps": fps,
                                      "png": {"": b64(png)}, "old": None, "own": True})
    with open(os.path.join(os.path.dirname(__file__), "review.html")) as fh:
        html = fh.read()
    with open(path, "w") as fh:
        fh.write(html.replace("/*DATA*/null", json.dumps(data, separators=(",", ":"))))
    print(f"{path}: {len(names)} moves, {os.path.getsize(path) / 1024:.0f} KB")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("page", nargs="?")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--only", help="comma-separated moves")
    ap.add_argument("--before", default="", help="commit to compare with")
    args = ap.parse_args()
    names = [n for n in (args.only.split(",") if args.only else moves.ANIMS)]
    if args.page:
        page(names, args.before, args.page)
    if args.check:
        with ProcessPoolExecutor() as pool:
            found = [t for r in pool.map(check, names) for t in r]
        print("\n".join(found) or f"{len(names)} moves: every frame passes.")
        sys.exit(1 if found else 0)


if __name__ == "__main__":
    main()
