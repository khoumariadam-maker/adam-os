#!/usr/bin/env python3
"""Build every Pixel Spider strip.

  python3 scripts/mascot/build.py                      # all outfits, all animations
  python3 scripts/mascot/build.py --only skate,tea     # some animations
  python3 scripts/mascot/build.py --outfit headphones  # one outfit ("plain" = no accessory)
  python3 scripts/mascot/build.py --only tea --preview sheet.png --dry

Writes public/mascot/v2/<anim>.png for the plain character, public/mascot/v2/<outfit>/<anim>.png
for the ones with an accessory, and public/mascot/v2/anims.json. Deterministic.
"""
from __future__ import annotations

import argparse
import json
import os
import sys

sys.dont_write_bytecode = True

import numpy as np

import build_frames_v2 as kit
import emotes
import outfits

ANIMS = {**kit.ANIMS, **emotes.ANIMS}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="comma-separated animation names")
    ap.add_argument("--outfit", help="one outfit name, or 'plain'")
    ap.add_argument("--preview", help="write a contact sheet of what was built")
    ap.add_argument("--dry", action="store_true", help="draw but do not write the strips")
    args = ap.parse_args()

    names = [n for n in ANIMS if not args.only or n in args.only.split(",")]
    wanted = {"plain": ""}.get(args.outfit, args.outfit)
    tagged = outfits.tag_parts(kit.BASE)
    built = []
    for outfit, dress in outfits.OUTFITS.items():
        if args.outfit is not None and outfit != wanted:
            continue
        kit.BASE = dress(tagged)
        folder = os.path.join(kit.OUTDIR, outfit)
        os.makedirs(folder, exist_ok=True)
        total = 0
        for name in names:
            frames = ANIMS[name][0]()
            kit.check(name, frames)
            built.append((f"{outfit}/{name}", frames))
            if args.dry:
                continue
            img = kit.to_palette(np.concatenate(frames, axis=1))
            path = os.path.join(folder, f"{name}.png")
            img.save(path, optimize=True, transparency=img.info["transparency"])
            total += os.path.getsize(path)
        print(f"{outfit or 'plain':11s} {len(names)} strips  {total / 1024:6.1f} KB")

    if not args.only and not args.dry:
        manifest = {n: {"frames": len(fn()), "fps": fps, "loop": loop} for n, (fn, fps, loop) in ANIMS.items()}
        with open(os.path.join(kit.OUTDIR, "anims.json"), "w") as fh:
            json.dump(manifest, fh, indent=2)
            fh.write("\n")
    if args.preview:
        kit.contact_sheet(built, args.preview)


if __name__ == "__main__":
    main()
