// What the game says, plays and shakes for each thing that happens.

import type { GameCue } from '@/lib/audio/sound-synth';
import type { GameEvent, World } from '@/lib/games/threadline';
import type { Text } from './text';

export type Tone = 'gold' | 'white' | 'red' | 'green' | 'blue';
export interface Toast {
  text: string;
  tone: Tone;
  /** A stronger message replaces a weaker one, never the other way round. */
  rank: number;
  id: number;
  at: number;
}

const SOUND: Partial<Record<GameEvent, GameCue>> = {
  attach: 'thread', release: 'release', perfect: 'perfect', bit: 'bit', close: 'good', ring: 'good', bounce: 'bounce', shoot: 'shoot', wrap: 'wrap', bossWrap: 'wrap',
  block: 'block', hurt: 'hurt', shield: 'shield', save: 'bounce', smash: 'smash', gift: 'gift', charged: 'charged', overclock: 'overclock', cooldown: 'cooldown',
  boss: 'roar', warn: 'warn', gust: 'gust', strike: 'strike', level: 'gift', open: 'open', bound: 'charged', pull: 'pull', slip: 'slip', round: 'smash', bossDown: 'roar', dead: 'hurt', won: 'gift',
};
export const cue = (e: GameEvent, w: World): [GameCue, number] | null => {
  const electric = w.boss?.kind === 'surge' || (w.boss?.kind === 'bug' && w.boss.jabs.length > 0);
  const sound = e === 'strike' && electric ? 'zap' : SOUND[e];
  return sound ? [sound, e === 'pull' ? w.boss?.ring.pulls ?? 0 : e === 'bit' ? Math.min(6, w.combo) : w.combo] : null;
};

/** Milliseconds the phone shakes, where it can. */
export const BUZZ: Partial<Record<GameEvent, number | number[]>> = { hurt: 60, shield: 30, smash: 25, overclock: [30, 40, 90], pull: 35, round: 80, bossDown: [80, 60, 160], dead: 120, bounce: 12, gust: [20, 30, 20, 30, 20] };

export function words(e: GameEvent, w: World, t: Text['say']): Pick<Toast, 'text' | 'tone' | 'rank'> | null {
  const combo = w.combo > 1 ? ` ${t.combo(w.combo)}` : '';
  switch (e) {
    case 'perfect': return { text: t.perfect + combo, tone: 'gold', rank: 2 };
    case 'close': return { text: t.close + combo, tone: 'white', rank: 1 };
    case 'hurt': return { text: t.hurt(w.hearts), tone: 'red', rank: 5 };
    case 'save': return w.over > 0 ? { text: t.saved, tone: 'white', rank: 3 } : null;
    case 'shield': return { text: t.shield, tone: 'blue', rank: 5 };
    case 'smash': return { text: t.smash, tone: 'gold', rank: 1 };
    case 'charged': return { text: t.charged, tone: 'gold', rank: 4 };
    case 'overclock': return { text: t.overclock, tone: 'gold', rank: 6 };
    case 'gift': {
      const g = w.gifts.filter((x) => x.taken).sort((a, b) => Math.abs(a.x - w.x) - Math.abs(b.x - w.x))[0];
      return g && { text: g.kind === 'shield' ? t.shieldGift : t[g.kind], tone: g.kind === 'heart' ? 'red' : 'blue', rank: 3 };
    }
    // In a fight, only the first few warnings need words; the lane on screen says the rest.
    case 'warn': return w.boss && w.boss.round === 0 ? { text: t.dodge, tone: 'red', rank: 3 } : null;
    case 'gust': return { text: t.gust, tone: 'blue', rank: 3 };
    case 'open': return { text: t.open, tone: 'green', rank: 4 };
    case 'bound': return { text: t.bound, tone: 'white', rank: 6 };
    case 'pull': return { text: t.pull[Math.min(2, (w.boss?.ring.pulls || 3) - 1)], tone: 'gold', rank: 6 };
    case 'slip': return { text: t.slip, tone: 'red', rank: 6 };
    case 'round': return { text: t.round, tone: 'gold', rank: 7 };
    case 'bossDown': return { text: w.boss?.kind === 'bug' ? t.caught : t.down, tone: 'gold', rank: 8 };
    default: return null;
  }
}
