// The way through the computer: which zone is where, and the gates between them.

import { cooling } from './cooling';
import { copperForest } from './copper';
import { processorCore } from './core';
import { serverHall } from './hall';
import { powerSupply } from './power';
import type { Zone } from './zone';

export const ZONES = [
  { paint: serverHall, en: 'Server hall', ar: 'قاعة الخوادم' },
  { paint: copperForest, en: 'Copper forest', ar: 'غابة النحاس' },
  { paint: cooling, en: 'Cooling', ar: 'التبريد' },
  { paint: powerSupply, en: 'Power supply', ar: 'مزوّد الطاقة' },
  { paint: processorCore, en: 'Processor core', ar: 'قلب المعالج' },
] as const;

/** The painted zones. They are made one picture at a time (`more`), or at once if one is needed right now. */
export class Scenery {
  private done: Array<Zone | undefined> = [];
  private work = ZONES.map((z) => z.paint());

  /** Paints one more picture. False when there is nothing left to do. */
  more(): boolean {
    const i = this.work.findIndex((_, k) => !this.done[k]);
    if (i < 0) return false;
    this.advance(i);
    return true;
  }

  get(i: number): Zone {
    while (!this.done[i]) this.advance(i);
    return this.done[i] as Zone;
  }

  private advance(i: number) {
    const r = this.work[i].next();
    if (r.done) this.done[i] = r.value;
  }
}
