// Everything the players hold down, from keys and thumbs alike, turned into one pad per side for each step.

import { emptyPad, type Button, type Pad, type Side } from '@/lib/games/fight';

type Pulse = { side: Side; button: Button; left: number };

export class Hands {
  /** Where it comes from ("KeyJ", "finger 3") and what it does. */
  private down = new Map<string, [Side, Button]>();
  /** Held for a number of steps by themselves. */
  private pulses: Pulse[] = [];
  /** Pressed while something else already held it: let go for one step, so that it counts as a press of its own. */
  private again: Array<[Side, Button]> = [];

  press(from: string, side: Side, button: Button) {
    if (this.down.has(from)) return;
    if (Array.from(this.down.values()).some(([s, b]) => s === side && b === button)) this.again.push([side, button]);
    this.down.set(from, [side, button]);
    // A tap can be over before the next step looks: it still counts for one.
    this.tap(side, button, 1);
  }
  release(from: string) {
    this.down.delete(from);
  }
  tap(side: Side, button: Button, steps: number) {
    this.pulses.push({ side, button, left: steps });
  }
  clear() {
    this.down.clear();
    this.pulses = [];
    this.again = [];
  }
  /** The two pads of this step. Call once per step. */
  read(): [Pad, Pad] {
    const pads: [Pad, Pad] = [emptyPad(), emptyPad()];
    this.down.forEach(([side, button]) => (pads[side][button] = true));
    this.pulses = this.pulses.filter((p) => {
      pads[p.side][p.button] = true;
      return --p.left > 0;
    });
    for (const [side, button] of this.again) {
      pads[side][button] = false;
      this.tap(side, button, 1);
    }
    this.again = [];
    return pads;
  }
}
