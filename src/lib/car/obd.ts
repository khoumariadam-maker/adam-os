// OBD-II over an ELM327 adapter, as used by Car.exe (a simulation of Adam's driver-assistant project).
// Encoding and decoding follow SAE J1979 (mode 01 PIDs, mode 03/04) and the ELM327 data sheet
// (ATRV battery voltage). Pure functions only, so scripts/car/check-obd.ts can test them.

export type PidKey = 'speed' | 'rpm' | 'coolant' | 'battery';

export interface PidSpec {
  key: PidKey;
  /** What the ESP32-S3 sends to the ELM327. */
  request: string;
  /** How the reply's data bytes become the value. */
  formula: string;
  unit: string;
}

export const PIDS: Record<PidKey, PidSpec> = {
  speed: { key: 'speed', request: '01 0D', formula: 'A', unit: 'km/h' },
  rpm: { key: 'rpm', request: '01 0C', formula: '(256·A + B) / 4', unit: 'rpm' },
  coolant: { key: 'coolant', request: '01 05', formula: 'A − 40', unit: '°C' },
  // Not a PID: an ELM327 command that reads the voltage on pin 16 of the OBD-II port.
  battery: { key: 'battery', request: 'AT RV', formula: 'ELM327 reads pin 16', unit: 'V' },
};

const byte = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
export const hex = (n: number) => byte(n).toString(16).toUpperCase().padStart(2, '0');

/** The reply an ECU would give for `value` (ELM327 format, spaces on, headers off). */
export function encodeReply(key: PidKey, value: number): string {
  switch (key) {
    case 'speed':
      return `41 0D ${hex(value)}`;
    case 'rpm': {
      const raw = Math.max(0, Math.min(0xffff, Math.round(value * 4)));
      return `41 0C ${hex(raw >> 8)} ${hex(raw & 0xff)}`;
    }
    case 'coolant':
      return `41 05 ${hex(value + 40)}`;
    case 'battery':
      return `${value.toFixed(1)}V`;
  }
}

/** Parses "41 0C 1A F8" into bytes. Returns null on anything that isn't hex pairs. */
export function parseBytes(reply: string): number[] | null {
  const parts = reply.trim().split(/\s+/);
  if (!parts.length || parts.some((p) => !/^[0-9A-Fa-f]{2}$/.test(p))) return null;
  return parts.map((p) => parseInt(p, 16));
}

/** Decodes a reply back into a value, or null if it doesn't answer `key`. */
export function decodeReply(key: PidKey, reply: string): number | null {
  if (key === 'battery') {
    const m = /^(\d{1,2}\.\d)V$/.exec(reply.trim());
    return m ? Number(m[1]) : null;
  }
  const b = parseBytes(reply);
  const pid = { speed: 0x0d, rpm: 0x0c, coolant: 0x05 }[key];
  if (!b || b[0] !== 0x41 || b[1] !== pid) return null;
  if (key === 'speed') return b.length >= 3 ? b[2] : null;
  if (key === 'coolant') return b.length >= 3 ? b[2] - 40 : null;
  return b.length >= 4 ? (256 * b[2] + b[3]) / 4 : null;
}

// ------------------------------------------------------------------ trouble codes (mode 03 / 04)

const SYSTEM = ['P', 'C', 'B', 'U'] as const;

/** Two DTC bytes → "P0133". The top two bits pick the system, the rest are four hex digits. */
export function decodeDtc(a: number, b: number): string {
  const system = SYSTEM[(a >> 6) & 0b11];
  const d1 = (a >> 4) & 0b11;
  const d2 = a & 0x0f;
  return `${system}${d1}${d2.toString(16).toUpperCase()}${hex(b)}`;
}

/** "P0133" → its two bytes. Inverse of decodeDtc. */
export function encodeDtc(code: string): [number, number] {
  const m = /^([PCBU])([0-3])([0-9A-F])([0-9A-F]{2})$/.exec(code);
  if (!m) throw new Error(`bad DTC ${code}`);
  const a = (SYSTEM.indexOf(m[1] as (typeof SYSTEM)[number]) << 6) | (Number(m[2]) << 4) | parseInt(m[3], 16);
  return [a, parseInt(m[4], 16)];
}

/**
 * Mode 03 reply lines in the ISO 9141-2 / KWP2000 layout: each line is "43" plus three codes,
 * padded with 00 00. (On CAN the first byte after 43 is a count, and long replies span frames.)
 */
export function mode03Reply(codes: string[]): string[] {
  const bytes = codes.flatMap(encodeDtc);
  const lines: string[] = [];
  for (let i = 0; i === 0 || i < bytes.length; i += 6) {
    const chunk = bytes.slice(i, i + 6);
    while (chunk.length < 6) chunk.push(0);
    lines.push(['43', ...chunk.map(hex)].join(' '));
  }
  return lines;
}

/** Decodes mode 03 reply lines back into codes, skipping the 00 00 padding. */
export function decodeMode03(lines: string[]): string[] {
  const codes: string[] = [];
  for (const line of lines) {
    const b = parseBytes(line);
    if (!b || b[0] !== 0x43) continue;
    for (let i = 1; i + 1 < b.length; i += 2) {
      if (b[i] === 0 && b[i + 1] === 0) continue;
      codes.push(decodeDtc(b[i], b[i + 1]));
    }
  }
  return codes;
}

export interface DtcInfo {
  code: string;
  en: string;
  ar: string;
}

// Sample stored codes for the demo, with their generic SAE J2012 meanings.
export const SAMPLE_DTCS: DtcInfo[] = [
  { code: 'P0133', en: 'O2 sensor circuit slow response (bank 1, sensor 1)', ar: 'استجابة بطيئة لدارة حساس الأكسجين (البنك 1، الحساس 1)' },
  { code: 'P0171', en: 'System too lean (bank 1)', ar: 'خليط الوقود فقير جدًا (البنك 1)' },
  { code: 'P0300', en: 'Random or multiple cylinder misfire detected', ar: 'اكتشاف خلل احتراق عشوائي أو في عدة أسطوانات' },
  { code: 'P0420', en: 'Catalyst system efficiency below threshold (bank 1)', ar: 'كفاءة المحفّز أقل من الحد (البنك 1)' },
  { code: 'U0100', en: 'Lost communication with ECM/PCM "A"', ar: 'انقطاع الاتصال مع وحدة التحكم بالمحرك ECM/PCM "A"' },
];

export const SYSTEM_NAMES: Record<(typeof SYSTEM)[number], { en: string; ar: string }> = {
  P: { en: 'Powertrain', ar: 'مجموعة الحركة' },
  C: { en: 'Chassis', ar: 'الهيكل' },
  B: { en: 'Body', ar: 'الجسم' },
  U: { en: 'Network', ar: 'الشبكة' },
};

// ------------------------------------------------------------------ connection

/** The reply to "01 00": a bitmap of the PIDs 01–20 this (simulated) car supports. */
export const SUPPORTED_0100 = '41 00 BE 3F A8 11';

/** True if PID `pid` (0x01–0x20) is set in a "41 00 …" bitmap reply. */
export function supportsPid(reply: string, pid: number): boolean {
  const b = parseBytes(reply);
  if (!b || b[0] !== 0x41 || b[1] !== 0x00 || b.length < 6 || pid < 1 || pid > 0x20) return false;
  const bits = ((b[2] << 24) | (b[3] << 16) | (b[4] << 8) | b[5]) >>> 0;
  return ((bits >>> (32 - pid)) & 1) === 1;
}

/** What the ESP32-S3 sends after the BLE link comes up, with the adapter's replies. */
export const INIT_SEQUENCE: Array<[string, string]> = [
  ['ATZ', 'ELM327 v1.5'], // reset
  ['ATE0', 'OK'], // echo off
  ['ATH0', 'OK'], // headers off
  ['ATSP0', 'OK'], // pick the protocol automatically
  ['0100', `SEARCHING... ${SUPPORTED_0100}`],
];
