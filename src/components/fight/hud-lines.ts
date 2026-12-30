// The words that pop up over a fight, written straight into the page: the game never waits for React.
// They live in the fight's own time, so they stand still during a pause.

/** Pops in at 1.6 times its size and settles on whole steps, like a sprite would. */
const POP: Keyframe[] = [
  { transform: 'scale(1.6)', opacity: 0.4 },
  { transform: 'scale(0.92)', opacity: 1, offset: 0.55 },
  { transform: 'scale(1)', opacity: 1 },
];

export const TONE = { white: '#ffffff', gold: '#ffe55c', red: '#ff3a66', green: '#72ffb4', lavender: '#c3c6ed' };

/** One line of text that appears, stays for some steps, and goes. */
export class Line {
  left = 0;
  rank = 0;
  constructor(readonly el: HTMLElement) {}
  say(text: string, steps: number, tone: string, calm: boolean, rank = 0) {
    if (this.left > 0 && this.rank > rank) return;
    this.show(text, steps, tone, calm, rank);
  }
  protected show(text: string, steps: number, tone: string, calm: boolean, rank: number) {
    this.left = steps;
    this.rank = rank;
    this.el.textContent = text;
    this.el.style.color = tone;
    this.el.style.visibility = 'visible';
    if (!calm) this.el.animate?.(POP, { duration: 200, easing: 'steps(6, end)' });
  }
  hush() {
    if (this.left <= 0) return;
    this.left = 0;
    this.el.style.visibility = 'hidden';
  }
  step(n: number) {
    if (this.left <= 0) return;
    this.left -= n;
    if (this.left > 0) return;
    this.left = 1;
    this.hush();
  }
}

/** So long every call can be read, whatever comes after it: 0.7 seconds. */
const READ = 42;
/** A call that has waited longer than this is old news. */
const STALE = 50;
type Said = { text: string; steps: number; tone: string; calm: boolean; rank: number; age: number };

/** The small calls of one side: one at a time. Something more important cuts in, anything else waits until the last one has been read. */
export class Calls extends Line {
  private shown = 0;
  private waiting: Said | null = null;
  say(text: string, steps: number, tone: string, calm: boolean, rank = 0) {
    // The same again, or the next hit of the same move: it stays a little longer.
    if (this.left > 0 && this.el.textContent === text) return void (this.left = Math.max(this.left, steps));
    if (this.left > 0 && this.shown < READ && rank <= this.rank) {
      if (!this.waiting || rank >= this.waiting.rank) this.waiting = { text, steps, tone, calm, rank, age: 0 };
      return;
    }
    this.shown = 0;
    this.show(text, Math.max(READ, steps), tone, calm, rank);
  }
  hush() {
    this.waiting = null;
    super.hush();
  }
  step(n: number) {
    this.shown += n;
    const next = this.waiting;
    if (next && (next.age += n) > STALE) this.waiting = null;
    else if (next && this.shown >= READ) {
      this.waiting = null;
      this.shown = 0;
      return this.show(next.text, Math.max(READ, next.steps), next.tone, next.calm, next.rank);
    }
    if (this.left <= 0) return;
    this.left -= n;
    if (this.left > 0) return;
    this.left = 1;
    super.hush();
  }
}

/** Writes to the page only when a number really changed: this runs with every picture. */
export const memo = () => {
  const last = new Map<string, string | number>();
  return (key: string, value: string | number, write: () => void) => {
    if (last.get(key) === value) return;
    last.set(key, value);
    write();
  };
};
