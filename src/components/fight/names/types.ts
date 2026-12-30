import type { MoveId } from '@/lib/games/fight';

/** Keeps a Latin name or number in order inside an Arabic sentence. */
export const ltr = (s: string | number) => `\u2066${s}\u2069`;

export interface Names {
  name: string;
  /** One or two short sentences for the select screen. */
  about: string;
  /** What he is called after the Overclock. */
  form: string;
  moves: Partial<Record<MoveId, string>>;
}
