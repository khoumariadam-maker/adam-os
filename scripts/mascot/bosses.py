"""The bosses of Threadline.exe, drawn with the same kit as the spider, one file each.

A boss is a list of painted frames for each thing it does. The game moves it around, draws what it throws
or shoots, and lays the webbing over it, so the body stays in the middle of its frame.

    python3 scripts/mascot/bosses.py                       # writes public/mascot/bosses/
    python3 scripts/mascot/bosses.py --boss wasp --sheet a.png
"""
from __future__ import annotations

import argparse
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from typing import Callable, Dict, List, Tuple

sys.dont_write_bytecode = True

import numpy as np

import boss_bug
import boss_kraken
import boss_surge
import boss_turbine
import boss_wasp
import px
from boss_kit import H, W
from px import Layer

BOSSES: Dict[str, Dict[str, Tuple[Callable[[], List[Layer]], int, bool]]] = {"kraken": boss_kraken.MOVES, "wasp": boss_wasp.MOVES, "turbine": boss_turbine.MOVES, "surge": boss_surge.MOVES, "bug": boss_bug.MOVES}


def frames(boss: str, name: str) -> List[Layer]:
    px.canvas(W, H)
    return BOSSES[boss][name][0]()


def main() -> None:
    import build

    ap = argparse.ArgumentParser()
    ap.add_argument("--boss")
    ap.add_argument("--only")
    ap.add_argument("--sheet")
    args = ap.parse_args()
    jobs = [(b, m) for b, moves in BOSSES.items() if not args.boss or b in args.boss.split(",") for m in moves if not args.only or m in args.only.split(",")]
    with ProcessPoolExecutor() as pool:
        rows = list(pool.map(frames, *zip(*jobs)))
    if args.sheet:
        build.sheet(rows, args.sheet, 2)
        return
    out = os.path.join(build.MASCOT, "bosses")
    os.makedirs(out, exist_ok=True)
    total = sum(build.save(np.concatenate(fs, axis=1), os.path.join(out, f"{b}-{m}.png")) for (b, m), fs in zip(jobs, rows))
    print(f"{len(rows)} strips, {total / 1024:.0f} KB")


if __name__ == "__main__":
    main()
