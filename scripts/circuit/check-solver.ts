// Checks Breadboard.exe's circuit solver against hand calculations.
// Tolerances allow for the solver's tiny leak to ground (1 nS per node) that keeps floating nets defined.
// Run: npm run test:circuit
import { solveCircuit } from '../../src/lib/circuit/solver';
import type { Part } from '../../src/lib/circuit/parts';
import { CHALLENGES } from '../../src/lib/circuit/challenges';
import { PRESETS } from '../../src/lib/circuit/presets';
import { cleanParts, decodeCircuit, encodeCircuit } from '../../src/lib/circuit/share';
import { MCU_PROGRAMS, mcuLevel } from '../../src/lib/circuit/mcu';
import { getHole, holeDistance } from '../../src/lib/circuit/board';
import { MAX_SPAN } from '../../src/lib/circuit/parts';

let failures = 0;
const near = (name: string, got: number, want: number, tol: number) => {
  const ok = Math.abs(got - want) <= tol;
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: got ${got.toFixed(5)}, want ${want.toFixed(5)} ±${tol}`);
};
const is = (name: string, got: boolean, want: boolean) => {
  if (got !== want) failures++;
  console.log(`${got === want ? 'ok  ' : 'FAIL'} ${name}: ${got}`);
};

const bat = (battery: Part['battery'] = '9v', on = true): Part => ({ id: 'bat', kind: 'battery', pins: ['tp1', 'tn1'], battery, on });
const wire = (id: string, a: string, b: string): Part => ({ id, kind: 'wire', pins: [a, b] });
const res = (id: string, a: string, b: string, ohms: number): Part => ({ id, kind: 'resistor', pins: [a, b], ohms });
const led = (id: string, a: string, b: string, color: Part['color'] = 'red'): Part => ({ id, kind: 'led', pins: [a, b], color });
const R_INT_9V = 1.5;
const R_WIRE = 0.02;

// 9 V, 330 Ω, red LED (Vf 1.8 V, Rs 12 Ω): I = (9 − 1.8) / (330 + 12 + 1.5 + 2 wires)
{
  const r = solveCircuit([bat(), wire('w1', 'tp3', 'a3'), res('r1', 'b3', 'b7', 330), led('l1', 'd7', 'd8'), wire('w2', 'a8', 'tn8')]);
  near('series LED current', r.parts.l1.current, 7.2 / (330 + 12 + R_INT_9V + 2 * R_WIRE), 1e-6);
  near('battery current equals loop current', r.batteryCurrent, r.parts.l1.current, 1e-7);
  is('LED is lit', r.parts.l1.on, true);
}
// Reversed LED blocks current.
{
  const r = solveCircuit([bat(), wire('w1', 'tp3', 'a3'), res('r1', 'b3', 'b7', 330), led('l1', 'd8', 'd7'), wire('w2', 'a8', 'tn8')]);
  near('reversed LED current', r.parts.l1.current, 0, 1e-7);
  is('reversed LED is dark', r.parts.l1.on, false);
}
// Two green LEDs in series (Vf 2.1 V, Rs 14 Ω each) with 220 Ω.
{
  const r = solveCircuit([bat(), wire('w1', 'tp3', 'a3'), res('r1', 'b3', 'b7', 220), led('l1', 'd7', 'd8', 'green'), led('l2', 'b8', 'b9', 'green'), wire('w2', 'a9', 'tn9')]);
  near('series pair current', r.parts.l1.current, 4.8 / (220 + 28 + R_INT_9V + 2 * R_WIRE), 1e-6);
  near('same current through both', r.parts.l2.current, r.parts.l1.current, 1e-7);
}
// Blue LED (Vf 3.0 V) can't light from 3 V through a resistor.
{
  const r = solveCircuit([bat('aa2'), wire('w1', 'tp3', 'a3'), res('r1', 'b3', 'b7', 100), led('l1', 'd7', 'd8', 'blue'), wire('w2', 'a8', 'tn8')]);
  is('blue LED stays dark on 3 V', r.parts.l1.on, false);
}
// Voltage divider: two 1 kΩ across 9 V (with 1.5 Ω internal resistance).
{
  const r = solveCircuit([bat(), res('r1', 'tp5', 'a5', 1000), res('r2', 'b5', 'tn5', 1000)]);
  near('divider midpoint', r.net.U5, (9 * 1000) / (2000 + R_INT_9V), 1e-5);
}
// Parallel resistors: 1 kΩ ∥ 1 kΩ = 500 Ω.
{
  const r = solveCircuit([bat(), res('r1', 'tp5', 'tn5', 1000), res('r2', 'tp7', 'tn7', 1000)]);
  near('parallel total current', r.batteryCurrent, 9 / (500 + R_INT_9V), 1e-6);
}
// Button: open means no current; pressed closes the loop.
{
  const parts = [bat(), wire('w1', 'tp10', 'a10'), { id: 'b1', kind: 'button', pins: ['b10', 'b12'] } as Part, res('r1', 'c12', 'c16', 1000), wire('w2', 'a16', 'tn16')];
  near('button released', solveCircuit(parts).batteryCurrent, 0, 1e-7);
  near('button pressed', solveCircuit(parts, new Set(['b1'])).batteryCurrent, 9 / (1000 + R_INT_9V + 2 * R_WIRE + 0.05), 1e-6);
}
// Short circuit is flagged; switched-off battery delivers nothing.
{
  is('short detected', solveCircuit([bat(), wire('w1', 'tp3', 'tn3')]).short, true);
  near('battery off', solveCircuit([bat('9v', false), res('r1', 'tp5', 'tn5', 100)]).batteryCurrent, 0, 1e-7);
}
// Floating parts don't break the solve.
{
  const r = solveCircuit([bat(), res('r1', 'a20', 'b25', 220), led('l1', 'f3', 'f4')]);
  near('floating parts carry no current', Math.abs(r.parts.r1.current) + Math.abs(r.parts.l1.current), 0, 1e-7);
}

// Potentiometer at 25 % of 10 kΩ is a 2.5 kΩ resistor.
{
  const r = solveCircuit([bat(), { id: 'p1', kind: 'pot', pins: ['tp5', 'tn5'], ohms: 10000, pos: 0.25 }]);
  near('potentiometer current', r.batteryCurrent, 9 / (2500 + R_INT_9V), 1e-7);
}
// RC charging: after one time constant a capacitor reaches 63.2 % of the supply.
{
  const parts: Part[] = [bat(), res('r1', 'tp5', 'a5', 1000), { id: 'c1', kind: 'cap', pins: ['b5', 'tn5'], uf: 1000 }];
  const tau = (1000 + R_INT_9V) * 1000e-6;
  let capV: Record<string, number> = {};
  const dt = 0.0005;
  for (let t = 0; t < tau - dt / 2; t += dt) capV = solveCircuit(parts, new Set(), { capV, dt }).capV;
  near('RC charge after one tau', capV.c1, 9 * (1 - Math.exp(-1)), 0.01);
  // ...and it discharges back through a resistor once the battery is switched off.
  const off: Part[] = [bat('9v', false), res('r1', 'tp5', 'a5', 1000), { id: 'c1', kind: 'cap', pins: ['b5', 'tn5'], uf: 1000 }, res('r2', 'c5', 'tn7', 1000)];
  const v0 = capV.c1;
  for (let t = 0; t < 1 - dt / 2; t += dt) capV = solveCircuit(off, new Set(), { capV, dt }).capV;
  near('RC discharge after one tau', capV.c1, v0 * Math.exp(-1), 0.01);
}
// Capacitor is an open circuit once fully charged (no DC current).
{
  const parts: Part[] = [bat(), res('r1', 'tp5', 'a5', 100), { id: 'c1', kind: 'cap', pins: ['b5', 'tn5'], uf: 10 }];
  let capV: Record<string, number> = {};
  let last = solveCircuit(parts, new Set(), { capV, dt: 0.001 });
  for (let i = 0; i < 200; i++) {
    last = solveCircuit(parts, new Set(), { capV, dt: 0.001 });
    capV = last.capV;
  }
  near('charged capacitor blocks DC', last.batteryCurrent, 0, 1e-6);
}
// A multimeter draws no current and reads the voltage between its probes.
{
  const r = solveCircuit([bat(), res('r1', 'tp5', 'a5', 1000), res('r2', 'b5', 'b9', 1000), wire('w1', 'a9', 'tn9'), { id: 'm', kind: 'meter', pins: ['d5', 'tn14'] }]);
  near('meter reads the midpoint', r.parts.m.drop, (9 * 1000) / (2000 + R_INT_9V + R_WIRE), 1e-4);
}

// Diode: 0.7 V and 0.5 Ω one way, nothing the other way.
{
  const make = (a: string, b: string): Part[] => [bat(), { id: 'd', kind: 'diode', pins: [a, b] }, res('r1', 'b5', 'tn5', 1000)];
  near('diode forward', solveCircuit(make('tp5', 'a5')).parts.r1.current, (9 - 0.7) / (1000 + 0.5 + R_INT_9V), 1e-6);
  near('diode reverse', solveCircuit(make('a5', 'tp5')).parts.r1.current, 0, 1e-7);
}
// Slide switch, motor, light sensor and fuse.
{
  const fan = (on: boolean): Part[] => [bat(), { id: 's', kind: 'switch', pins: ['tp5', 'a5'], on }, { id: 'm', kind: 'motor', pins: ['b5', 'tn5'] }];
  near('motor current', solveCircuit(fan(true)).parts.m.current, 9 / (36 + 0.05 + R_INT_9V), 1e-6);
  is('motor turns', solveCircuit(fan(true)).parts.m.on, true);
  is('motor stops with the switch open', solveCircuit(fan(false)).parts.m.on, false);
  const ldr = (light: number) => solveCircuit([bat(), { id: 's', kind: 'ldr', pins: ['tp5', 'tn5'], light }]).batteryCurrent;
  near('light sensor in bright light (200 Ω)', ldr(1), 9 / (200 + R_INT_9V), 1e-5);
  near('light sensor in the dark (1 MΩ)', ldr(0), 9e-6, 1e-7);
  const fused = (burnt: boolean): Part[] => [bat(), { id: 'f', kind: 'fuse', pins: ['tp5', 'a5'], burnt }, res('r1', 'b5', 'tn5', 100)];
  near('good fuse conducts', solveCircuit(fused(false)).batteryCurrent, 9 / (100.1 + R_INT_9V), 1e-6);
  near('blown fuse is open', solveCircuit(fused(true)).batteryCurrent, 0, 1e-7);
}
// ESP32 pin: 3.3 V behind 40 Ω, with the battery switched off (it has its own power).
{
  const parts: Part[] = [bat('9v', false), { id: 'e', kind: 'mcu', pins: ['a5', 'tn5'] }, res('r1', 'b5', 'b9', 47), led('l1', 'c9', 'c10'), wire('w1', 'a10', 'tn10')];
  const high = solveCircuit(parts, new Set(), undefined, 1);
  const want = (3.3 - 1.8) / (40 + 47 + 12 + R_WIRE);
  near('GPIO high lights the LED', high.parts.l1.current, want, 1e-6);
  near('GPIO source current matches', -high.parts.e.current, want, 1e-6);
  near('GPIO low is dark', solveCircuit(parts, new Set(), undefined, 0).parts.l1.current, 0, 1e-6);
  near('PWM at 25 % gives a quarter of the light', solveCircuit(parts, new Set(), undefined, 0.25).parts.l1.current, want / 4, 1e-6);
}
// Programs never flash faster than three times a second (WCAG 2.3.1).
for (const program of MCU_PROGRAMS)
  for (const delay of [250, 500, 1000, 2000]) {
    const m = { id: 'e', kind: 'mcu', pins: ['a5', 'tn5'], program, delay } as Part;
    let worst = 0;
    for (let from = 0; from < 8; from += 0.25) {
      let rises = 0;
      for (let t = from; t < from + 1; t += 0.01) if (mcuLevel(m, t) >= 0.5 && mcuLevel(m, t - 0.01) < 0.5) rises++;
      worst = Math.max(worst, rises);
    }
    is(`${program} ${delay} ms: ${worst} flashes a second at most`, worst <= 3, true);
  }

// Challenges: the reference answer passes, the starting board doesn't, and neither does a dead one.
for (const c of CHALLENGES) {
  const b = bat(c.battery);
  is(`challenge ${c.id}: solution passes`, c.check([b, ...c.solution]), true);
  is(`challenge ${c.id}: start does not pass`, c.check([b, ...c.start]), false);
  if (c.id !== 'hello') is(`challenge ${c.id}: needs the battery on`, c.check([{ ...b, on: false }, ...c.solution]), false);
}
// ...and common wrong answers are refused.
{
  const by = (id: string) => CHALLENGES.find((c) => c.id === id)!;
  is('no resistor is refused', by('light').check([bat(), wire('w1', 'tp3', 'a3'), led('l', 'c3', 'c4'), wire('w', 'a4', 'tn4')]), false);
  is('series LEDs are not independent', by('independent').check([bat(), res('r', 'tp3', 'a3', 330), led('l1', 'c3', 'c4'), led('l2', 'd4', 'd5'), wire('w', 'a5', 'tn5')]), false);
  is('OR answer fails the AND test', by('both').check([bat(), ...by('either').solution]), false);
  is('AND answer fails the OR test', by('either').check([bat(), ...by('both').solution]), false);
  is('a lonely pot is refused (no protection at 0 Ω)', by('dimmer').check([bat(), { id: 'p', kind: 'pot', pins: ['tp3', 'a3'], ohms: 10000, pos: 1 }, led('l', 'c3', 'c4'), wire('w', 'a4', 'tn4')]), false);
}

// Presets and solutions fit the board: legs reach, and no hole is used twice.
for (const { id, parts } of [...PRESETS, ...CHALLENGES.map((c) => ({ id: c.id, parts: c.solution }))]) {
  const all: Part[] = [bat(), ...parts];
  const holes = all.filter((p) => p.kind !== 'meter').flatMap((p) => p.pins);
  is(`${id}: legal placement`, holes.every(getHole) && new Set(holes).size === holes.length && all.every((p) => holeDistance(p.pins[0], p.pins[1]) <= MAX_SPAN[p.kind]), true);
  // The same circuit comes back from a link.
  const back = decodeCircuit(encodeCircuit(all));
  const strip = (list: Part[] | null) => JSON.stringify(cleanParts((list ?? []).map((p, i) => ({ ...p, id: `x${i}` }))));
  is(`${id}: survives a share link`, strip(back) === strip(all), true);
}
// Links can contain anything: junk must not get through.
{
  const junk = (v: unknown) => decodeCircuit(btoa(JSON.stringify(v)));
  is('junk link: not base64', decodeCircuit('%%%') === null, true);
  is('junk link: wrong shapes', junk([1, null, 'x', [99, 'a1', 'b1'], [1, 'zz9', 'a1']]) === null, true);
  const p = junk([[0, 'tp1', 'tn1'], [2, 'a1', 'a5', { r: -5 }], [3, 'b1', 'b2', { c: '<script>' }]]);
  is('junk link: values are replaced', p?.[1].ohms === 330 && p?.[2].color === 'red', true);
}

if (failures) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log('\nAll circuit checks passed.');
