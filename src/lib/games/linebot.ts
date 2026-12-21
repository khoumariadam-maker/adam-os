// A differential-drive robot that follows a taped line with five reflectance sensors and a PID
// controller. Pure functions with a fixed time step, so a lap is exactly repeatable.
// Units: 1 = 1 mm on a 1000 × 600 mm table.

export const TABLE = { w: 1000, h: 600 };
export const DT = 1 / 120;
export const TAPE = 18; // width of the line
export const ROBOT = { wheelbase: 64, sensorAhead: 46, sensorGap: 13, sensors: 5, motorLag: 0.16, maxWheel: 1100, sensorDelay: 3 };

export interface Pt {
  x: number;
  y: number;
}
export interface Gains {
  kp: number;
  ki: number;
  kd: number;
  speed: number; // mm/s
}
export interface Track {
  id: string;
  name: { en: string; ar: string };
  /** Dense closed polyline; `at[i]` is the distance along it. */
  line: Pt[];
  at: number[];
  length: number;
  /** Lap times (s) for the three stars, easiest first. */
  stars: readonly [number, number, number];
}

const closedCurve = (pts: Array<[number, number]>, step = 6): Pt[] => {
  const n = pts.length;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    const k = Math.max(4, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      out.push({ x: f(p0[0], p1[0], p2[0], p3[0]), y: f(p0[1], p1[1], p2[1], p3[1]) });
    }
  }
  return out;
};

const track = (id: string, name: Track['name'], pts: Array<[number, number]>, stars: Track['stars']): Track => {
  const line = closedCurve(pts);
  const at = [0];
  for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y));
  const last = line[line.length - 1];
  return { id, name, line, at, length: at[at.length - 1] + Math.hypot(line[0].x - last.x, line[0].y - last.y), stars };
};

export const TRACKS: Track[] = [
  track(
    'warm-up',
    { en: 'Warm-up', ar: 'الإحماء' },
    [[300, 500], [520, 510], [740, 490], [880, 380], [860, 210], [700, 110], [480, 130], [280, 100], [130, 210], [140, 390]],
    [9, 6, 4.5]
  ),
  track(
    's-bends',
    { en: 'S-bends', ar: 'المنعطفات' },
    [[200, 520], [420, 525], [520, 440], [640, 410], [730, 500], [870, 490], [915, 370], [820, 280], [860, 150], [740, 80], [620, 150], [560, 270], [440, 290], [390, 170], [270, 85], [130, 130], [150, 270], [90, 400]],
    [12, 8.5, 6.5]
  ),
  track(
    'crossroads',
    { en: 'Crossroads', ar: 'التقاطع' },
    [[170, 500], [330, 480], [480, 330], [620, 170], [760, 90], [900, 140], [915, 280], [820, 350], [850, 460], [760, 520], [650, 460], [520, 330], [380, 190], [240, 90], [110, 140], [140, 270], [230, 310], [180, 390], [90, 430]],
    [13, 9.5, 7.5]
  ),
];

/** Distance from every point of a coarse grid to the line: what the sensors look up. */
const CELL = 4;
const fields: Record<string, Float32Array> = {};
const COLS = TABLE.w / CELL + 1;
const ROWS = TABLE.h / CELL + 1;
const fieldOf = (t: Track): Float32Array => {
  if (fields[t.id]) return fields[t.id];
  const f = new Float32Array(COLS * ROWS).fill(200);
  const R = 48; // only near the line matters
  t.line.forEach((p) => {
    const x0 = Math.max(0, Math.floor((p.x - R) / CELL));
    const x1 = Math.min(COLS - 1, Math.ceil((p.x + R) / CELL));
    const y0 = Math.max(0, Math.floor((p.y - R) / CELL));
    const y1 = Math.min(ROWS - 1, Math.ceil((p.y + R) / CELL));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x * CELL - p.x, y * CELL - p.y);
        if (d < f[y * COLS + x]) f[y * COLS + x] = d;
      }
  });
  return (fields[t.id] = f);
};

/** 0 = bare table, 1 = on the tape, with a soft edge like a real reflectance sensor. */
const reflect = (f: Float32Array, x: number, y: number): number => {
  const gx = x / CELL;
  const gy = y / CELL;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  if (x0 < 0 || y0 < 0 || x0 >= COLS - 1 || y0 >= ROWS - 1) return 0;
  const fx = gx - x0;
  const fy = gy - y0;
  const i = y0 * COLS + x0;
  const d = (f[i] * (1 - fx) + f[i + 1] * fx) * (1 - fy) + (f[i + COLS] * (1 - fx) + f[i + COLS + 1] * fx) * fy;
  return Math.max(0, Math.min(1, (TAPE / 2 + 5 - d) / 9));
};

export type RunState = 'running' | 'finished' | 'lost';

export interface Bot {
  x: number;
  y: number;
  heading: number;
  left: number; // wheel speeds, mm/s
  right: number;
  integral: number;
  lastError: number;
  error: number;
  deriv: number;
  sensors: number[];
  index: number; // nearest line sample
  travelled: number;
  time: number;
  offFor: number;
  errorSum: number;
  /** Readings on their way to the controller (a real sensor loop is always a little late). */
  queue: number[];
  state: RunState;
}

export function startBot(t: Track): Bot {
  const a = t.line[0];
  const b = t.line[3];
  const heading = Math.atan2(b.y - a.y, b.x - a.x);
  return {
    // The sensor bar starts on the line.
    x: a.x - Math.cos(heading) * ROBOT.sensorAhead,
    y: a.y - Math.sin(heading) * ROBOT.sensorAhead,
    heading, left: 0, right: 0, integral: 0, lastError: 0, error: 0, deriv: 0,
    sensors: Array.from({ length: ROBOT.sensors }, () => 0),
    index: 0, travelled: 0, time: 0, offFor: 0, errorSum: 0, queue: [], state: 'running',
  };
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** One control + physics step. Mutates and returns `b`. */
export function stepBot(b: Bot, t: Track, g: Gains): Bot {
  if (b.state !== 'running') return b;
  const f = fieldOf(t);
  const cos = Math.cos(b.heading);
  const sin = Math.sin(b.heading);
  const nose = { x: b.x + cos * ROBOT.sensorAhead, y: b.y + sin * ROBOT.sensorAhead };

  // Sense: positive error = the line is to the robot's right (screen y grows downward).
  let sum = 0;
  let weighted = 0;
  for (let i = 0; i < ROBOT.sensors; i++) {
    const off = (i - (ROBOT.sensors - 1) / 2) * ROBOT.sensorGap;
    const v = reflect(f, nose.x - sin * off, nose.y + cos * off);
    b.sensors[i] = v;
    sum += v;
    weighted += v * (i - (ROBOT.sensors - 1) / 2);
  }
  // Line out of view: remember which side it left on and steer hard that way.
  b.queue.push(sum > 0.15 ? weighted / sum : Math.sign(b.queue[b.queue.length - 1] ?? 0) * 2.6);
  const error = b.queue.length > ROBOT.sensorDelay ? b.queue.shift()! : 0;

  // Decide.
  b.integral = clamp(b.integral + error * DT, -1.5, 1.5); // clamped, so it can't wind up
  const raw = (error - b.lastError) / DT;
  b.deriv += (raw - b.deriv) * 0.25; // light filter: sensor steps make the raw derivative spiky
  b.lastError = error;
  b.error = error;
  const turn = 60 * (g.kp * error + g.ki * b.integral + g.kd * 0.05 * b.deriv);

  // Move: the motors follow their commands with a small lag.
  const k = DT / ROBOT.motorLag;
  b.left += (clamp(g.speed + turn, -ROBOT.maxWheel * 0.5, ROBOT.maxWheel) - b.left) * k;
  b.right += (clamp(g.speed - turn, -ROBOT.maxWheel * 0.5, ROBOT.maxWheel) - b.right) * k;
  const v = (b.left + b.right) / 2;
  const w = (b.left - b.right) / ROBOT.wheelbase;
  b.heading += w * DT;
  b.x += Math.cos(b.heading) * v * DT;
  b.y += Math.sin(b.heading) * v * DT;
  b.time += DT;
  b.errorSum += Math.abs(error) * DT;

  // Progress: nearest sample, searched only just ahead so a crossing can't be used as a short cut.
  const n = t.line.length;
  let best = Infinity;
  let bi = b.index;
  for (let d = -4; d <= 14; d++) {
    const i = (b.index + d + n) % n;
    const dist = Math.hypot(t.line[i].x - nose.x, t.line[i].y - nose.y);
    if (dist < best) {
      best = dist;
      bi = i;
    }
  }
  let moved = t.at[bi] - t.at[b.index];
  if (moved < -t.length / 2) moved += t.length;
  if (moved > t.length / 2) moved -= t.length;
  b.travelled += moved;
  b.index = bi;
  b.offFor = best > 60 ? b.offFor + DT : 0;
  if (b.travelled >= t.length - 4) b.state = 'finished';
  else if (b.offFor > 0.35 || b.time > 60) b.state = 'lost';
  return b;
}

/** Runs a whole lap at once (tests, and the reference times). */
export function runLap(t: Track, g: Gains): Bot {
  const b = startBot(t);
  while (b.state === 'running') stepBot(b, t, g);
  return b;
}

export const starsFor = (t: Track, time: number) => t.stars.filter((s) => time <= s).length;

export const LIMITS = {
  kp: { min: 0, max: 10, step: 0.1 },
  ki: { min: 0, max: 5, step: 0.1 },
  kd: { min: 0, max: 10, step: 0.1 },
  speed: { min: 100, max: 900, step: 10 },
} as const;
