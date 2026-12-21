// Circuits as links: /?open=breadboard#circuit=<code>. The whole board travels inside the link,
// so nothing is stored anywhere. Everything read back is checked field by field, because a link
// (or an old save) can contain anything.

import { getHole } from './board';
import { MCU_DELAYS, MCU_PROGRAMS } from './mcu';
import { BATTERIES, CAP_VALUES, LED_SPECS, POT_VALUES, RESISTOR_VALUES, SINGLE, WIRE_HEX, type Part, type PartKind } from './parts';
import { BATTERY_PART } from './presets';

// Links store a part's position in this list: only ever add to the end.
const KINDS: PartKind[] = [
  'battery', 'wire', 'resistor', 'led', 'button', 'buzzer', 'pot', 'cap', 'meter', 'diode', 'switch', 'ldr', 'motor', 'fuse', 'mcu',
];
const MAX_PARTS = 150;

const pick = <T,>(value: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(value as T) ? (value as T) : fallback);
const unit = (value: unknown, fallback: number) => (typeof value === 'number' && value >= 0 && value <= 1 ? Math.round(value * 1000) / 1000 : fallback);

/** A valid part made from untrusted data, or null. */
const cleanPart = (raw: unknown, id: string): Part | null => {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const kind = r.kind as PartKind;
  const pins = r.pins;
  if (!KINDS.includes(kind) || !Array.isArray(pins) || pins.length !== 2) return null;
  if (!pins.every((h) => typeof h === 'string' && !!getHole(h))) return null;
  const p: Part = { id, kind, pins: [pins[0], pins[1]] };
  if (kind === 'resistor') p.ohms = pick(r.ohms, RESISTOR_VALUES, 330);
  if (kind === 'pot') {
    p.ohms = pick(r.ohms, POT_VALUES, 10000);
    p.pos = unit(r.pos, 0.5);
  }
  if (kind === 'cap') p.uf = pick(r.uf, CAP_VALUES, 1000);
  if (kind === 'led') p.color = pick(r.color, Object.keys(LED_SPECS) as Part['color'][], 'red');
  if (kind === 'wire') p.color = pick(r.color, Object.keys(WIRE_HEX) as Part['color'][], 'red');
  if (kind === 'ldr') p.light = unit(r.light, 0.5);
  if (kind === 'battery') {
    p.battery = pick(r.battery, Object.keys(BATTERIES) as NonNullable<Part['battery']>[], '9v');
    p.on = r.on !== false;
  }
  if (kind === 'switch') p.on = r.on === true;
  if (kind === 'mcu') {
    p.program = pick(r.program, MCU_PROGRAMS, 'blink');
    p.delay = pick(r.delay, MCU_DELAYS, 500);
  }
  if (r.burnt === true && (kind === 'led' || kind === 'cap' || kind === 'fuse')) p.burnt = true;
  return p;
};

/** Checks a saved or shared board. Null when it isn't one. */
export const cleanParts = (raw: unknown): Part[] | null => {
  if (!Array.isArray(raw)) return null;
  const seen = new Set<string>();
  const out: Part[] = [];
  raw.slice(0, MAX_PARTS).forEach((r, i) => {
    const given = (r as { id?: unknown } | null)?.id;
    const id = typeof given === 'string' && given && !seen.has(given) ? given : `p${i}-${out.length}`;
    const p = cleanPart(r, id);
    if (!p || (SINGLE.includes(p.kind) && out.some((q) => q.kind === p.kind))) return;
    seen.add(id);
    out.push(p);
  });
  if (!out.some((p) => p.kind === 'battery')) out.unshift({ ...BATTERY_PART });
  return out;
};

// Short field names keep the links short.
const SHORT: [keyof Part, string][] = [
  ['ohms', 'r'],
  ['pos', 'k'],
  ['uf', 'u'],
  ['color', 'c'],
  ['battery', 'v'],
  ['on', 'n'],
  ['light', 'l'],
  ['program', 'g'],
  ['delay', 'd'],
];

const toBase64Url = (s: string) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = (s: string) => atob(s.replace(/-/g, '+').replace(/_/g, '/'));

export const encodeCircuit = (parts: Part[]): string =>
  toBase64Url(
    JSON.stringify(
      parts.map((p) => {
        const extra: Record<string, unknown> = {};
        for (const [key, short] of SHORT) if (p[key] !== undefined) extra[short] = p[key];
        return [KINDS.indexOf(p.kind), ...p.pins, ...(Object.keys(extra).length ? [extra] : [])];
      })
    )
  );

export const decodeCircuit = (code: string): Part[] | null => {
  if (!code || code.length > 12000) return null;
  try {
    const rows: unknown = JSON.parse(fromBase64Url(code));
    if (!Array.isArray(rows)) return null;
    const parts = cleanParts(
      rows.map((row, i) => {
        if (!Array.isArray(row)) return null;
        const extra = (row[3] ?? {}) as Record<string, unknown>;
        const part: Record<string, unknown> = { id: `s${i}`, kind: KINDS[row[0]], pins: [row[1], row[2]] };
        for (const [key, short] of SHORT) if (extra[short] !== undefined) part[key] = extra[short];
        return part;
      })
    );
    return parts && parts.length > 1 ? parts : null;
  } catch {
    return null;
  }
};

const HASH = '#circuit=';
/** The circuit in the address bar, if any. It is removed, so a reload brings back your own board. */
export const takeSharedCircuit = (): Part[] | 'broken' | null => {
  const { hash, pathname, search } = window.location;
  if (!hash.startsWith(HASH)) return null;
  window.history.replaceState(window.history.state, '', pathname + search);
  return decodeCircuit(hash.slice(HASH.length)) ?? 'broken';
};

export const circuitUrl = (base: string, parts: Part[]) => `${base}${HASH}${encodeCircuit(parts)}`;
