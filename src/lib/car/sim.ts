// A made-up drive cycle that feeds Car.exe's gauges and IMU. Every number here is demo data.
// One step = DT seconds. Pure (the caller passes the random source), so it can be tested.

export const DT = 0.1;
const G = 9.81;

// Demo alert thresholds in g. The real firmware's values are Adam's to fill in (TODO in docs).
export const HARSH_BRAKE_G = 0.4;
export const SHARP_TURN_G = 0.4;

type Leg = { target: number; hold: number; lat?: number };

// Target speed (km/h), seconds to hold it once reached, and the lateral load of a gentle curve (m/s²).
const CYCLE: Leg[] = [
  { target: 0, hold: 3 },
  { target: 50, hold: 6 },
  { target: 35, hold: 4, lat: 2.2 },
  { target: 0, hold: 3 },
  { target: 70, hold: 8 },
  { target: 80, hold: 5, lat: 1.4 },
  { target: 40, hold: 4, lat: 2.6 },
];

export type CarEvent = 'brake' | 'turn';
export type AlertKind = 'harsh-brake' | 'sharp-turn';

export interface CarSim {
  t: number;
  speed: number; // km/h
  rpm: number;
  gear: number;
  coolant: number; // °C
  battery: number; // V
  ax: number; // longitudinal, m/s² (negative = braking)
  ay: number; // lateral, m/s²
  leg: number;
  held: number;
  // A demo event the visitor asked for; waits until the car is fast enough.
  pending: CarEvent | null;
  event: { kind: CarEvent; left: number } | null;
  inAlert: { brake: boolean; turn: boolean };
}

export const initialCar = (): CarSim => ({
  t: 0,
  speed: 0,
  rpm: 800,
  gear: 0,
  coolant: 62,
  battery: 14.1,
  ax: 0,
  ay: 0,
  leg: 0,
  held: 0,
  pending: null,
  event: null,
  inAlert: { brake: false, turn: false },
});

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const EVENT_SPEED = 35; // km/h a demo event waits for
const RATIO = [0, 110, 70, 48, 37, 31]; // rpm per km/h in gears 1–5
const SHIFT_UP = [0, 20, 35, 55, 75, Infinity];

export const gearFor = (kmh: number, gear: number): number => {
  if (kmh < 3) return 0;
  let g = Math.max(1, gear);
  while (kmh > SHIFT_UP[g]) g++;
  while (g > 1 && kmh < SHIFT_UP[g - 1] - 5) g--;
  return g;
};

/** Advances the car by DT. Returns any alert that just started. */
export function stepCar(s: CarSim, rand: () => number = Math.random): AlertKind[] {
  s.t += DT;
  const leg = CYCLE[s.leg];
  let target = leg.target;
  let ax: number;
  let ay = 0;

  if (s.pending && !s.event) {
    if (s.speed >= EVENT_SPEED) {
      s.event = { kind: s.pending, left: s.pending === 'brake' ? 1.6 : 1.4 };
      s.pending = null;
    } else {
      target = 60; // speed up first, then do it
    }
  }

  if (s.event?.kind === 'brake') {
    ax = -6.5;
  } else {
    const dv = (target - s.speed) / 3.6; // m/s
    ax = clamp(dv / 2.5, -2.6, 2.2);
  }
  if (s.event?.kind === 'turn') ay = 5.6;
  else if (leg.lat && Math.abs(target - s.speed) < 4) ay = leg.lat;

  // Sensor noise on the simulated IMU.
  s.ax = ax + (rand() - 0.5) * 0.25;
  s.ay = ay + (rand() - 0.5) * 0.25;
  s.speed = clamp(s.speed + ax * 3.6 * DT, 0, 200);
  if (s.event) {
    s.event.left -= DT;
    if (s.event.left <= 0 || (s.event.kind === 'brake' && s.speed <= 0)) s.event = null;
  }

  // Next leg once this one's target has been held long enough.
  if (!s.event && !s.pending && Math.abs(s.speed - leg.target) < 1) {
    s.held += DT;
    if (s.held >= leg.hold) {
      s.leg = (s.leg + 1) % CYCLE.length;
      s.held = 0;
    }
  }

  s.gear = gearFor(s.speed, s.gear);
  const want = s.gear === 0 ? 800 : s.speed * RATIO[s.gear] + (ax > 0.5 ? 300 : 0);
  s.rpm = clamp(s.rpm + (want - s.rpm) * 0.35 + (rand() - 0.5) * 20, 700, 6500);
  // Warms up to the thermostat, then holds around 90 °C.
  s.coolant =
    s.coolant < 88 ? s.coolant + 1.3 * DT : clamp(s.coolant + (rand() - 0.5) * 0.2 + (90 - s.coolant) * 0.02, 86, 94);
  s.battery = clamp(14.15 + (rand() - 0.5) * 0.12 - (s.gear === 0 ? 0.15 : 0), 13.6, 14.6);

  const alerts: AlertKind[] = [];
  const brake = s.ax <= -HARSH_BRAKE_G * G;
  const turn = Math.abs(s.ay) >= SHARP_TURN_G * G;
  if (brake && !s.inAlert.brake) alerts.push('harsh-brake');
  if (turn && !s.inAlert.turn) alerts.push('sharp-turn');
  s.inAlert = { brake, turn };
  return alerts;
}

/** Order the ESP32-S3 polls in: RPM most often, battery least. */
export const POLL_ORDER = ['rpm', 'speed', 'rpm', 'coolant', 'rpm', 'speed', 'rpm', 'battery'] as const;
