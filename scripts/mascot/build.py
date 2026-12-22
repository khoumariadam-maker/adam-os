#!/usr/bin/env python3
"""Pixel Spider: draw every animation strip.

  python3 scripts/mascot/build.py                        # everything
  python3 scripts/mascot/build.py --only walk,tea --dry --sheet sheet.png   # look before writing
  python3 scripts/mascot/build.py --only walk --dry --gif walk.gif
  python3 scripts/mascot/build.py --squeeze              # last step: the same pixels in 15% smaller files

After changing a frame count or speed, copy it from anims.json to src/components/mascot/anims.ts.

He is a jointed puppet drawn on a 64px grid, not a picture that gets stretched:
  px.py       whole-pixel drawing kit: limbs, two-bone reach, RotSprite rotation, the palette
  body.py     the character: a Pose says where the head, hands and feet are, and the parts follow
  moves.py    the animations; scenes.py the long ones (a start, a part that repeats, an end)
  timing.py   key poses to frames: easing, tweening, springy hair and jacket
  props.py    laptop, skateboard, hoop...        cat.py      the cat        outfits.py  hats and headphones
  review.py   checks every frame and builds the page to look at them one by one

Writes public/mascot/v3/<anim>.png (frames side by side, usually 96x96: the 64px character box plus 16px
of room around it; moves.SIZES lists the bigger ones), the same per outfit folder, anims.json, and the stills idle-01.png and face.png.
"""
from __future__ import annotations

import argparse
import glob
import io
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

sys.dont_write_bytecode = True

import numpy as np
from PIL import Image

import flight
import moves
import outfits
import px
from body import draw

MASCOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "public", "mascot"))
OUT = os.path.join(MASCOT, "v3")


def save(layer: np.ndarray, path: str) -> int:
    """An exact palette PNG (entry 0 is transparent): the site recolours skins through the palette."""
    used = [int(i) for i in np.unique(layer) if i != px.CLEAR]
    lut = np.zeros(len(px.NAMES) + 1, dtype=np.uint8)
    for n, i in enumerate(used):
        lut[i + 1] = n + 1
    im = Image.fromarray(lut[layer + 1])
    im.putpalette([0, 0, 0] + [int(v) for i in used for v in px.RGB[i]])
    im.save(path, optimize=True, transparency=0)
    return os.path.getsize(path)


def squeeze(path: str) -> int:
    """Packs a strip tighter without touching a pixel or its palette (needs `pip install zopfli`, only here)."""
    from zopfli.png import optimize

    with open(path, "rb") as fh:
        old = fh.read()
    new = optimize(old, num_iterations=5)
    same = Image.open(io.BytesIO(new))
    was = Image.open(io.BytesIO(old))
    if len(new) >= len(old) or same.mode != "P" or was.convert("RGBA").tobytes() != same.convert("RGBA").tobytes():
        return len(old)
    with open(path, "wb") as fh:
        fh.write(new)
    return len(new)


def sheet(rows, path: str, scale: int = 3) -> None:
    w, h = max(f.shape[1] for r in rows for f in r), max(f.shape[0] for r in rows for f in r)
    out = Image.new("RGB", (max(map(len, rows)) * w, len(rows) * h), (78, 80, 116))
    for y, r in enumerate(rows):
        for x, f in enumerate(r):
            im = Image.fromarray(px.to_rgba(f))
            out.paste(im, (x * w, y * h + h - f.shape[0]), im)
    out.resize((out.width * scale, out.height * scale), 0).save(path)


def gif(frames, fps: int, path: str, scale: int = 4) -> None:
    ims = []
    for f in frames:
        a = Image.fromarray(px.to_rgba(f))
        im = Image.new("RGB", a.size, (78, 80, 116))
        im.paste(a, (0, 0), a)
        ims.append(im.resize((im.width * scale, im.height * scale), 0))
    ims[0].save(path, save_all=True, append_images=ims[1:], duration=round(1000 / fps), loop=0)


def frames_of(job):
    name, outfit = job
    px.canvas(*moves.SIZES.get(name, (px.SIZE, px.SIZE)))
    return [draw(p, outfits.OUTFITS[outfit]) for p in moves.ANIMS[name][0]()]


def gold_of(job):
    """What changes on him while he is overclocked, as a layer to lay over the plain strip."""
    name, outfit = job
    px.canvas(*moves.SIZES.get(name, (px.SIZE, px.SIZE)))
    wear = outfits.OUTFITS[outfit]
    out = []
    for p, q in zip(moves.ANIMS[name][0](), flight.golden(name)):
        plain, gold = draw(p, wear), draw(q, wear)
        out.append(np.where(plain != gold, gold, px.CLEAR).astype(np.int16))
    return out


def meta(name: str) -> dict:
    """What the player needs to know about a strip (mirrored in src/components/mascot/anims.ts)."""
    fn, fps, loop = moves.ANIMS[name]
    m = {"frames": len(fn()), "fps": fps, "loop": loop}
    if name in moves.SIZES:
        m["w"], m["h"] = moves.SIZES[name]
    if name in moves.LOOPS:
        m["from"], m["to"] = moves.LOOPS[name]
    return m


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="comma-separated animation names")
    ap.add_argument("--outfit", help="one outfit name, or 'plain'")
    ap.add_argument("--sheet", help="write a contact sheet of what was drawn")
    ap.add_argument("--gif", help="write the first animation as a GIF")
    ap.add_argument("--dry", action="store_true", help="draw but do not write the site's files")
    ap.add_argument("--squeeze", action="store_true", help="only make the files that are there smaller")
    args = ap.parse_args()
    if args.squeeze:
        files = [f for d in (OUT, os.path.join(OUT, "..", "bosses")) for f in glob.glob(os.path.join(d, "**", "*.png"), recursive=True)]
        with ProcessPoolExecutor() as pool:
            print(f"{len(files)} strips, {sum(pool.map(squeeze, files)) / 1024:.0f} KB")
        return

    names = [n for n in moves.ANIMS if not args.only or n in args.only.split(",")]
    wanted = "" if args.outfit == "plain" else args.outfit
    chosen = [o for o in outfits.OUTFITS if args.outfit is None or o == wanted]
    jobs = [(n, o) for o in chosen for n in names]
    with ProcessPoolExecutor() as pool:
        rows = list(pool.map(frames_of, jobs))
    total = 0
    gold = [(n, o) for n, o in jobs if n in flight.GOLDEN]
    with ProcessPoolExecutor() as pool:
        layers = list(pool.map(gold_of, gold))
    for (name, outfit), frames in zip(jobs + [(f"gold-{n}", o) for n, o in gold], rows + layers):
        if not args.dry:
            os.makedirs(os.path.join(OUT, outfit), exist_ok=True)
            total += save(np.concatenate(frames, axis=1), os.path.join(OUT, outfit, f"{name}.png"))
    print(f"{len(names)} moves x {len(chosen)} outfits: {len(jobs)} strips, {total / 1024:.0f} KB")

    if args.sheet:
        sheet(rows, args.sheet)
    if args.gif:
        gif(rows[0], moves.ANIMS[names[0]][1], args.gif)
    if args.dry or args.only:
        return
    manifest = {n: meta(n) for n in moves.ANIMS}
    with open(os.path.join(OUT, "anims.json"), "w") as fh:
        json.dump(manifest, fh, separators=(",", ":"))
        fh.write("\n")
    px.canvas()
    box = draw(moves.idle()[0])[px.PAD : px.PAD + 64, px.PAD : px.PAD + 64]
    save(np.kron(box, np.ones((4, 4), dtype=np.int16)), os.path.join(MASCOT, "idle-01.png"))
    top = int(np.argmax((box != px.CLEAR).any(1)))
    save(np.kron(box[top : top + 36, 14:50], np.ones((2, 2), dtype=np.int16)), os.path.join(MASCOT, "face.png"))
    print("hair starts at row", top, "of 64; soles end at", 64 - int(np.argmax((box != px.CLEAR).any(1)[::-1])))


if __name__ == "__main__":
    main()
