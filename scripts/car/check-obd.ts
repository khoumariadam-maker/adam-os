// Checks Car.exe's OBD-II encoding/decoding against SAE J1979 / the ELM327 data sheet,
// and that the demo drive cycle behaves. Run: npm run test:car
import {
  decodeDtc,
  decodeMode03,
  decodeReply,
  encodeDtc,
  encodeReply,
  mode03Reply,
  SAMPLE_DTCS,
  SUPPORTED_0100,
  supportsPid,
} from '../../src/lib/car/obd';
import { DT, HARSH_BRAKE_G, initialCar, SHARP_TURN_G, stepCar, type AlertKind } from '../../src/lib/car/sim';

let failures = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: got ${JSON.stringify(got)}${ok ? '' : `, want ${JSON.stringify(want)}`}`);
};
const is = (name: string, cond: boolean) => {
  if (!cond) failures++;
  console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}`);
};

// Mode 01 replies (examples from the ELM327 data sheet and SAE J1979).
eq('speed 50 km/h', encodeReply('speed', 50), '41 0D 32');
eq('rpm 1726 (0x1AF8 / 4)', encodeReply('rpm', 1726), '41 0C 1A F8');
eq('coolant 83 °C (0x7B − 40)', encodeReply('coolant', 83), '41 05 7B');
eq('battery 14.1 V', encodeReply('battery', 14.14), '14.1V');
eq('decode rpm', decodeReply('rpm', '41 0C 1A F8'), 1726);
eq('decode coolant below zero', decodeReply('coolant', '41 05 1E'), -10);
eq('decode wrong PID is null', decodeReply('speed', '41 0C 1A F8'), null);
eq('decode NO DATA is null', decodeReply('speed', 'NO DATA'), null);
for (const v of [0, 37, 255]) eq(`speed round trip ${v}`, decodeReply('speed', encodeReply('speed', v)), v);
for (const v of [800, 2412.25, 6500]) eq(`rpm round trip ${v}`, decodeReply('rpm', encodeReply('rpm', v)), v);

// The 01 00 bitmap says the car supports the PIDs the dashboard polls.
for (const pid of [0x05, 0x0c, 0x0d]) is(`0100 bitmap supports PID ${pid.toString(16)}`, supportsPid(SUPPORTED_0100, pid));
is('0100 bitmap: PID 02 not supported', !supportsPid(SUPPORTED_0100, 0x02));

// Trouble codes: the two-bit system letter and the 4 digits.
eq('43 01 33 → P0133', decodeDtc(0x01, 0x33), 'P0133');
eq('C1 00 → U0100', decodeDtc(0xc1, 0x00), 'U0100');
eq('4A 12 → C0A12', decodeDtc(0x4a, 0x12), 'C0A12');
eq('92 34 → B1234', decodeDtc(0x92, 0x34), 'B1234');
for (const { code } of SAMPLE_DTCS) eq(`DTC round trip ${code}`, decodeDtc(...encodeDtc(code)), code);
const lines = mode03Reply(SAMPLE_DTCS.map((d) => d.code));
eq('mode 03 lines (3 codes each, padded)', lines, ['43 01 33 01 71 03 00', '43 04 20 C1 00 00 00']);
eq('mode 03 decodes back', decodeMode03(lines), SAMPLE_DTCS.map((d) => d.code));
eq('no codes stored', mode03Reply([]), ['43 00 00 00 00 00 00']);
eq('no codes decodes to none', decodeMode03(['43 00 00 00 00 00 00']), []);

// Drive cycle: stays in range for 10 simulated minutes and the demo events raise their alerts.
{
  const s = initialCar();
  let rand = 1;
  const r = () => ((rand = (rand * 16807) % 2147483647) / 2147483647);
  let ok = true;
  const alerts: AlertKind[] = [];
  for (let i = 0; i < 600 / DT; i++) {
    alerts.push(...stepCar(s, r));
    if (s.speed < 0 || s.speed > 130 || s.rpm < 700 || s.rpm > 6500 || s.battery < 13 || s.coolant > 95) ok = false;
  }
  is('values stay in range over 10 minutes', ok);
  is('coolant warms up to the thermostat', s.coolant > 85);
  is('the normal cycle raises no alerts', alerts.length === 0);

  const fire = (kind: 'brake' | 'turn') => {
    s.pending = kind;
    const got: AlertKind[] = [];
    for (let i = 0; i < 30 / DT; i++) got.push(...stepCar(s, r));
    return got;
  };
  eq(`brake event → one harsh-brake alert (>${HARSH_BRAKE_G} g)`, fire('brake'), ['harsh-brake']);
  eq(`turn event → one sharp-turn alert (>${SHARP_TURN_G} g)`, fire('turn'), ['sharp-turn']);
}

if (failures) {
  console.error(`\n${failures} car check(s) failed`);
  process.exit(1);
}
console.log('\nAll car checks passed');
