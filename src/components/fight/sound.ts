// The sound of Fight.exe as the rest of the game sees it. Everything is synthesized, nothing is loaded.
// Silent while Adam OS is muted; muting stops whatever is sounding at once.

import { soundSynth } from '@/lib/audio/sound-synth';
import type { World } from '@/lib/games/fight';
import { ui, type UiCue } from './sound-cues';
import { Desk } from './sound-desk';

export type { UiCue };

/** Milliseconds between two looks at the desk: the music is planned further ahead than that. */
const TICK = 25;
/** Ticks of silence before the desk is unplugged. */
const IDLE = 40;

let desk: Desk | null = null;
let wanted = false;
let timer: ReturnType<typeof setInterval> | null = null;
let idle = 0;

const hush = () => desk?.hush();

/** The desk, plugged in; null while muted, before the first click or key, or without WebAudio. */
function open(): Desk | null {
  if (soundSynth.getMuted()) return null;
  if (!desk) {
    // A context made before the visitor touched the page only earns a warning.
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
    const ctx = soundSynth.output(hush);
    if (!ctx) return null;
    desk = new Desk(ctx);
  } else if (desk.kit.ctx.state !== 'running') soundSynth.output(hush);
  desk.kit.wake();
  idle = 0;
  timer ??= setInterval(tick, TICK);
  return desk;
}

function tick() {
  if (!desk) return;
  if (wanted && !soundSynth.getMuted()) desk.music.play();
  desk.tend();
  idle = desk.kit.voices.length || desk.music.playing ? 0 : idle + 1;
  if (idle > IDLE && timer) {
    clearInterval(timer);
    timer = null;
    desk.kit.sleep();
  }
}

/** Plays what happened in the last step (`w.events`). Call once per step. */
export function playEvents(w: World): void {
  const d = open();
  // A context that is still waking up would play everything late, in one heap.
  if (d && d.kit.ctx.state === 'running') d.step(w);
}

/** Menus, and the end of a match. 'start' also puts the music back to its first bar. */
export function playUi(cue: UiCue): void {
  const d = open();
  if (!d) return;
  if (cue === 'start') d.music.rewind();
  if (cue === 'won' || cue === 'lost') d.music.duck(0.2, 2.2);
  ui(d.kit, cue);
}

/** Music for the fight: quiet, looping, original. Mute stops it, turning the sound on brings it back. */
export function startMusic(): void {
  wanted = true;
  open()?.music.play();
}

/** Call it when the game pauses or closes; startMusic goes on from the same bar. */
export function stopMusic(): void {
  wanted = false;
  desk?.music.stop();
  desk?.dropHums();
}
