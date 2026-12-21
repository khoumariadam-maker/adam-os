// Breadboard.exe challenges: a goal, a hint and a test. A test never compares the board with a
// fixed answer: it runs the visitor's own circuit through the solver under the conditions that
// matter (button held, room dark, knob at both ends), so any circuit that works is accepted.

import { mcuLevel } from './mcu';
import type { BatteryType, Part } from './parts';
import { solveCircuit, type SolveResult } from './solver';

interface Text {
  en: string;
  ar: string;
}

export interface Challenge {
  id: string;
  title: Text;
  goal: Text;
  hint: Text;
  battery: BatteryType;
  /** Parts already on the board when the challenge starts. */
  start: Part[];
  check: (parts: Part[]) => boolean;
  /** One circuit that passes (used by the checks in scripts/circuit). */
  solution: Part[];
}

const SAFE = 0.025; // A: a comfortable limit for an LED
const LIT = 0.003;
const DARK = 0.0005;

const of = (parts: Part[], kind: Part['kind']) => parts.filter((p) => p.kind === kind);
const amps = (r: SolveResult, p: Part) => r.parts[p.id]?.current ?? 0;
const solve = (parts: Part[], held: Part[] = [], level = 1) => solveCircuit(parts, new Set(held.map((p) => p.id)), undefined, level);
/** Nothing is burnt, shorted or running too hot. */
const safe = (parts: Part[], r: SolveResult) => !r.short && !parts.some((p) => p.burnt) && of(parts, 'led').every((p) => amps(r, p) <= SAFE);
const litLeds = (parts: Part[], r: SolveResult) => of(parts, 'led').filter((p) => amps(r, p) >= LIT);
const dark = (parts: Part[], r: SolveResult) => of(parts, 'led').every((p) => amps(r, p) < DARK);
const withLight = (parts: Part[], light: number) => parts.map((p) => (p.kind === 'ldr' ? { ...p, light } : p));
const withKnob = (parts: Part[], pos: number) => parts.map((p) => (p.kind === 'pot' ? { ...p, pos } : p));
const withSwitch = (parts: Part[], on: boolean) => parts.map((p) => (p.kind === 'switch' ? { ...p, on } : p));

const res = (id: string, a: string, b: string, ohms: number): Part => ({ id, kind: 'resistor', pins: [a, b], ohms });
const led = (id: string, a: string, b: string, color: Part['color'] = 'red'): Part => ({ id, kind: 'led', pins: [a, b], color });
const plus = (id: string, a: string, b: string): Part => ({ id, kind: 'wire', pins: [a, b], color: 'red' });
const minus = (id: string, a: string, b: string): Part => ({ id, kind: 'wire', pins: [a, b], color: 'black' });
const btn = (id: string, a: string, b: string): Part => ({ id, kind: 'button', pins: [a, b] });

export const CHALLENGES: Challenge[] = [
  {
    id: 'light',
    title: { en: 'Let there be light', ar: 'ليكن نور' },
    goal: { en: 'Light an LED from the 9 V battery with 3 to 25 mA, so it does not burn out.', ar: 'أضئ LED من بطارية 9 V بتيار بين 3 و25 mA كي لا يحترق.' },
    hint: { en: '+ rail → resistor (330 Ω works) → long leg of the LED → short leg → − rail.', ar: 'سكة + ← مقاومة (330 Ω مناسبة) ← الساق الطويلة للـLED ← الساق القصيرة ← سكة −.' },
    battery: '9v',
    start: [],
    check: (p) => {
      const r = solve(p);
      return safe(p, r) && litLeds(p, r).length > 0;
    },
    solution: [res('r', 'tp3', 'a3', 330), led('l', 'c3', 'c4'), minus('w', 'a4', 'tn4')],
  },
  {
    id: 'ring',
    title: { en: 'Ring the bell', ar: 'اقرع الجرس' },
    goal: { en: 'The buzzer must sound only while a button is held.', ar: 'يجب أن يرنّ الطنّان فقط ما دام الزر مضغوطًا.' },
    hint: { en: 'Put the button in the same loop as the buzzer. The buzzer’s + leg faces the battery’s +.', ar: 'ضع الزر في حلقة الطنّان نفسها. الساق + للطنّان تواجه قطب + البطارية.' },
    battery: '9v',
    start: [{ id: 'z', kind: 'buzzer', pins: ['d12', 'd14'] }],
    check: (p) => {
      const bz = of(p, 'buzzer');
      const off = solve(p);
      const on = solve(p, of(p, 'button'));
      return bz.length > 0 && of(p, 'button').length > 0 && safe(p, on) && bz.every((z) => !off.parts[z.id].on && on.parts[z.id].on);
    },
    solution: [{ id: 'z', kind: 'buzzer', pins: ['d12', 'd14'] }, plus('w1', 'tp10', 'a10'), btn('b', 'b10', 'b12'), minus('w2', 'a14', 'tn14')],
  },
  {
    id: 'independent',
    title: { en: 'Independent lights', ar: 'أضواء مستقلة' },
    goal: { en: 'Light two LEDs so that if either one is pulled out, the other stays lit.', ar: 'أضئ مصباحي LED بحيث إذا نُزع أحدهما بقي الآخر مضيئًا.' },
    hint: { en: 'Give each LED its own resistor and its own path from + to −.', ar: 'أعطِ كل LED مقاومته الخاصة ومساره الخاص من + إلى −.' },
    battery: '9v',
    start: [],
    check: (p) => {
      const r = solve(p);
      const lit = litLeds(p, r);
      return (
        lit.length >= 2 &&
        safe(p, r) &&
        lit.every((out) => {
          const rest = p.filter((q) => q !== out);
          const after = solve(rest);
          return safe(rest, after) && litLeds(rest, after).length >= lit.length - 1;
        })
      );
    },
    solution: [res('r1', 'tp3', 'a3', 470), led('l1', 'c3', 'c4'), minus('w1', 'a4', 'tn4'), res('r2', 'tp8', 'a8', 470), led('l2', 'c8', 'c9', 'green'), minus('w2', 'a9', 'tn9')],
  },
  {
    id: 'both',
    title: { en: 'Two keys', ar: 'مفتاحان' },
    goal: { en: 'Use two buttons. The LED lights only when both are held (an AND gate).', ar: 'استعمل زرّين. يضيء الـLED فقط عند ضغطهما معًا (بوابة AND).' },
    hint: { en: 'One after the other: the current has to pass through both buttons.', ar: 'واحد بعد الآخر: يجب أن يمرّ التيار عبر الزرّين.' },
    battery: '9v',
    start: [],
    check: (p) => {
      const b = of(p, 'button');
      if (b.length !== 2) return false;
      const all = solve(p, b);
      return safe(p, all) && litLeds(p, all).length > 0 && [[], [b[0]], [b[1]]].every((held) => dark(p, solve(p, held)));
    },
    solution: [plus('w1', 'tp3', 'a3'), btn('b1', 'b3', 'b5'), btn('b2', 'c5', 'c7'), res('r', 'd7', 'd11', 330), led('l', 'c11', 'c12'), minus('w2', 'a12', 'tn13')],
  },
  {
    id: 'either',
    title: { en: 'Front door, back door', ar: 'الباب الأمامي والخلفي' },
    goal: { en: 'Use two buttons. Either one lights the LED (an OR gate).', ar: 'استعمل زرّين. يكفي أيّ منهما لإضاءة الـLED (بوابة OR).' },
    hint: { en: 'Side by side: both buttons join the same two columns.', ar: 'جنبًا إلى جنب: يصل الزرّان بين العمودين نفسيهما.' },
    battery: '9v',
    start: [],
    check: (p) => {
      const b = of(p, 'button');
      return b.length === 2 && dark(p, solve(p)) && [[b[0]], [b[1]], b].every((held) => ((r) => safe(p, r) && litLeds(p, r).length > 0)(solve(p, held)));
    },
    solution: [plus('w1', 'tp3', 'a3'), btn('b1', 'b3', 'b5'), btn('b2', 'e3', 'e5'), res('r', 'c5', 'c9', 330), led('l', 'd9', 'd10'), minus('w2', 'a10', 'tn10')],
  },
  {
    id: 'third',
    title: { en: 'A third of nine', ar: 'ثلث التسعة' },
    goal: { en: 'Make the meter read 3 V (±0.2 V) from the 9 V battery, using resistors.', ar: 'اجعل المقياس يقرأ 3 V (±0.2 V) من بطارية 9 V باستعمال المقاومات.' },
    hint: { en: 'Three equal resistors in a row share the voltage equally. Measure across the last one.', ar: 'ثلاث مقاومات متساوية على التوالي تتقاسم الجهد بالتساوي. قِس عبر الأخيرة.' },
    battery: '9v',
    start: [],
    check: (p) => {
      const m = of(p, 'meter')[0];
      const r = solve(p);
      return !!m && !r.short && of(p, 'resistor').length >= 2 && Math.abs(Math.abs(r.parts[m.id].drop) - 3) <= 0.2;
    },
    solution: [res('r1', 'tp3', 'a3', 1000), res('r2', 'b3', 'b7', 1000), res('r3', 'c7', 'c11', 1000), minus('w', 'a11', 'tn11'), { id: 'm', kind: 'meter', pins: ['e7', 'tn14'] }],
  },
  {
    id: 'dimmer',
    title: { en: 'Mood lighting', ar: 'إضاءة هادئة' },
    goal: { en: 'Turning the pot must take the LED from under 2 mA to over 10 mA, and never above 25 mA.', ar: 'تدوير المقاومة المتغيرة يجب أن ينقل الـLED من أقل من 2 mA إلى أكثر من 10 mA، دون تجاوز 25 mA.' },
    hint: { en: 'Pot in series, plus a fixed resistor that protects the LED when the pot is at 0 Ω.', ar: 'المتغيرة على التوالي، مع مقاومة ثابتة تحمي الـLED عندما تصل المتغيرة إلى 0 Ω.' },
    battery: '9v',
    start: [],
    check: (p) => {
      if (!of(p, 'pot').length) return false;
      const ends = [withKnob(p, 0), withKnob(p, 1)];
      const r = ends.map((q) => solve(q));
      if (!ends.every((q, i) => safe(q, r[i]))) return false;
      return of(p, 'led').some((l) => {
        const i = r.map((x) => amps(x, l));
        return Math.min(...i) < 0.002 && Math.max(...i) > 0.01;
      });
    },
    solution: [res('r', 'tp3', 'a3', 330), { id: 'p', kind: 'pot', pins: ['c3', 'c6'], ohms: 10000, pos: 0.5 }, led('l', 'd6', 'd7', 'yellow'), minus('w', 'a7', 'tn7')],
  },
  {
    id: 'fuse',
    title: { en: 'Safety first', ar: 'السلامة أولًا' },
    goal: { en: 'Light an LED through a fuse that carries all of the battery’s current.', ar: 'أضئ LED عبر صمام (فيوز) يمرّ فيه تيار البطارية كله.' },
    hint: { en: 'A fuse goes first, right after the battery’s +, before the circuit splits.', ar: 'الفيوز يأتي أولًا، مباشرة بعد قطب + البطارية، قبل أن تتفرّع الدارة.' },
    battery: '9v',
    start: [],
    check: (p) => {
      const r = solve(p);
      return safe(p, r) && litLeds(p, r).length > 0 && of(p, 'fuse').some((f) => Math.abs(Math.abs(amps(r, f)) - r.batteryCurrent) < 1e-5);
    },
    solution: [{ id: 'f', kind: 'fuse', pins: ['tp3', 'a3'] }, res('r', 'b3', 'b7', 330), led('l', 'd7', 'd8'), minus('w', 'a8', 'tn8')],
  },
  {
    id: 'fan',
    title: { en: 'Fan with a light', ar: 'مروحة مع ضوء' },
    goal: { en: 'One slide switch turns on a motor and an LED together. Off means both are off.', ar: 'مفتاح انزلاقي واحد يشغّل محركًا وLED معًا. عند الإطفاء ينطفئ الاثنان.' },
    hint: { en: 'Switch first, then two branches: the motor alone, and an LED with its resistor.', ar: 'المفتاح أولًا ثم فرعان: المحرك وحده، وLED مع مقاومته.' },
    battery: '9v',
    start: [{ id: 'm', kind: 'motor', pins: ['b6', 'b9'] }],
    check: (p) => {
      if (of(p, 'switch').length !== 1 || !of(p, 'motor').length) return false;
      const [onP, offP] = [withSwitch(p, true), withSwitch(p, false)];
      const [on, off] = [solve(onP), solve(offP)];
      const spins = (r: SolveResult) => of(p, 'motor').some((m) => r.parts[m.id].on);
      return safe(onP, on) && litLeds(onP, on).length > 0 && spins(on) && !spins(off) && dark(offP, off);
    },
    solution: [
      { id: 'm', kind: 'motor', pins: ['b6', 'b9'] },
      plus('w1', 'tp4', 'a4'),
      { id: 's', kind: 'switch', pins: ['c4', 'c6'], on: false },
      minus('w2', 'a9', 'tn9'),
      res('r', 'd6', 'd13', 470),
      led('l', 'c13', 'c14', 'green'),
      minus('w3', 'a14', 'tn14'),
    ],
  },
  {
    id: 'night',
    title: { en: 'Afraid of the dark', ar: 'خائف من الظلام' },
    goal: { en: 'The LED lights in the dark and goes out in bright light, without you touching it.', ar: 'يضيء الـLED في الظلام وينطفئ في الضوء الساطع دون أن تلمسه.' },
    hint: { en: 'Put the light sensor next to the LED (same two columns), after a 1 kΩ resistor. In bright light it steals the current.', ar: 'ضع حساس الضوء بجانب الـLED (العمودان نفسهما) بعد مقاومة 1 kΩ. في الضوء الساطع يأخذ التيار منه.' },
    battery: '9v',
    start: [],
    check: (p) => {
      if (!of(p, 'ldr').length) return false;
      const night = withLight(p, 0);
      const day = withLight(p, 1);
      const r = solve(night);
      return safe(night, r) && litLeds(night, r).length > 0 && dark(day, solve(day));
    },
    solution: [res('r', 'tp5', 'a5', 1000), { id: 's', kind: 'ldr', pins: ['c5', 'c7'], light: 0.5 }, led('l', 'e5', 'e7', 'white'), minus('w', 'a7', 'tn7')],
  },
  {
    id: 'afterglow',
    title: { en: 'Afterglow', ar: 'وهج متأخر' },
    goal: { en: 'Hold a button, let go: the LED must still be lit one second later.', ar: 'اضغط زرًا ثم اتركه: يجب أن يبقى الـLED مضيئًا بعد ثانية.' },
    hint: { en: 'After the button, put a big capacitor (2200 µF or more) between the line and −. The LED and its resistor drink from it.', ar: 'بعد الزر، ضع مكثفًا كبيرًا (2200 µF أو أكثر) بين الخط و−. يشرب منه الـLED ومقاومته.' },
    battery: '9v',
    start: [],
    check: (p) => {
      const b = of(p, 'button');
      if (!b.length || !of(p, 'cap').length || p.some((q) => q.burnt)) return false;
      if (!dark(p, solve(p))) return false;
      const held = new Set(b.map((q) => q.id));
      const dt = 0.02;
      let capV: Record<string, number> = {};
      let r = solve(p);
      const run = (keys: ReadonlySet<string>, seconds: number) => {
        for (let t = 0; t < seconds - dt / 2; t += dt) {
          r = solveCircuit(p, keys, { capV, dt });
          capV = r.capV;
        }
      };
      run(held, 3);
      if (!safe(p, r) || Object.values(capV).some((v) => v < -0.5)) return false;
      run(new Set(), 1);
      return of(p, 'led').some((l) => amps(r, l) > 0.001);
    },
    solution: [
      plus('w1', 'tp10', 'a10'),
      btn('b', 'b10', 'b12'),
      { id: 'c', kind: 'cap', pins: ['e12', 'e14'], uf: 2200 },
      minus('w2', 'a14', 'tn14'),
      res('r', 'd12', 'd17', 470),
      led('l', 'c17', 'c18', 'blue'),
      minus('w3', 'a18', 'tn19'),
    ],
  },
  {
    id: 'hello',
    title: { en: 'Hello, world', ar: 'مرحبًا أيها العالم' },
    goal: { en: 'Make the ESP32 board blink an LED, with no more than 25 mA.', ar: 'اجعل لوحة ESP32 تومض LED بتيار لا يتجاوز 25 mA.' },
    hint: { en: 'Board pin → 47 Ω → LED → − rail, and the board’s GND to the − rail too. Pick a program that switches.', ar: 'منفذ اللوحة ← 47 Ω ← LED ← سكة −، وصِل GND اللوحة بسكة − أيضًا. اختر برنامجًا يتغيّر.' },
    battery: '9v',
    start: [],
    check: (p) => {
      const m = of(p, 'mcu')[0];
      if (!m) return false;
      // Does the program really switch? Sample two cycles of the slowest one.
      const levels = Array.from({ length: 160 }, (_, i) => mcuLevel(m, i * 0.05));
      if (Math.max(...levels) < 0.9 || Math.min(...levels) > 0.1) return false;
      const high = solve(p, [], 1);
      const low = solve(p, [], 0);
      return safe(p, high) && of(p, 'led').some((l) => amps(high, l) >= LIT && amps(low, l) < DARK);
    },
    solution: [{ id: 'e', kind: 'mcu', pins: ['a5', 'tn5'], program: 'blink', delay: 500 }, res('r', 'c5', 'c9', 47), led('l', 'd9', 'd10'), minus('w', 'a10', 'tn10')],
  },
];

export const CHALLENGE_KEY = 'adam_os_breadboard_challenges_v1';
