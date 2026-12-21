// The ESP32 board in Breadboard.exe. It runs one of a few small programs that drive a GPIO pin.
// mcuLevel() says how "high" the pin is at a moment (a PWM duty for the fade), and sketchFor()
// shows the Arduino code that would do the same on a real board.

import type { Part } from './parts';

export type McuProgram = 'on' | 'blink' | 'fade' | 'heartbeat' | 'sos';
export const MCU_PROGRAMS: McuProgram[] = ['blink', 'fade', 'heartbeat', 'sos', 'on'];

// A GPIO pin is not a perfect source: it sags as the current rises (roughly 40 Ω at full drive
// strength) and is rated for about 40 mA at most.
export const MCU = { volts: 3.3, rOut: 40, maxCurrent: 0.04 };

export const MCU_DELAYS = [250, 500, 1000, 2000]; // ms; slow enough never to flash more than 3× a second
export const DEFAULT_DELAY = 500;
/** Programs whose delay can be changed. */
export const hasDelay = (p: McuProgram) => p === 'blink' || p === 'fade';

const SOS_UNIT = 200; // ms
// 1 = pin high for one unit, 0 = low. Letters are three units apart, repeats seven.
const SOS = '101010001110111011100010101' + '0000000';

const fadeStep = (ms: number) => Math.max(1, Math.round(ms / 255));

/** Pin level, 0..1, at `t` seconds. */
export const mcuLevel = (part: Part, t: number): number => {
  const ms = part.delay ?? DEFAULT_DELAY;
  const now = t * 1000;
  switch (part.program ?? 'blink') {
    case 'on':
      return 1;
    case 'blink':
      return now % (2 * ms) < ms ? 1 : 0;
    case 'fade': {
      const ramp = 256 * fadeStep(ms);
      const x = (now % (2 * ramp)) / ramp;
      return Math.round((x < 1 ? x : 2 - x) * 255) / 255;
    }
    case 'heartbeat': {
      const x = now % 1200;
      return x < 100 || (x >= 350 && x < 450) ? 1 : 0;
    }
    case 'sos':
      return SOS[Math.floor(now / SOS_UNIT) % SOS.length] === '1' ? 1 : 0;
  }
};

const body: Record<McuProgram, (ms: number) => string> = {
  on: () => `  digitalWrite(PIN, HIGH);\n  delay(1000);`,
  blink: (ms) => `  digitalWrite(PIN, HIGH);\n  delay(${ms});\n  digitalWrite(PIN, LOW);\n  delay(${ms});`,
  fade: (ms) =>
    `  for (int d = 0; d < 256; d++) {\n    analogWrite(PIN, d);\n    delay(${fadeStep(ms)});\n  }\n  for (int d = 255; d >= 0; d--) {\n    analogWrite(PIN, d);\n    delay(${fadeStep(ms)});\n  }`,
  heartbeat: () => `  beat();\n  delay(250);\n  beat();\n  delay(750);`,
  sos: () => `  flash(1); flash(1); flash(1); delay(400);\n  flash(3); flash(3); flash(3); delay(400);\n  flash(1); flash(1); flash(1); delay(1200);`,
};
const helper: Partial<Record<McuProgram, string>> = {
  heartbeat: `void beat() {\n  digitalWrite(PIN, HIGH);\n  delay(100);\n  digitalWrite(PIN, LOW);\n}\n\n`,
  sos: `void flash(int units) {\n  digitalWrite(PIN, HIGH);\n  delay(units * ${SOS_UNIT});\n  digitalWrite(PIN, LOW);\n  delay(${SOS_UNIT});\n}\n\n`,
};

export const sketchFor = (program: McuProgram, ms = DEFAULT_DELAY): string =>
  `const int PIN = 4;\n\nvoid setup() {\n  pinMode(PIN, OUTPUT);\n}\n\n${helper[program] ?? ''}void loop() {\n${body[program](ms)}\n}`;
