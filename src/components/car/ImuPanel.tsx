'use client';

// Simulated IMU: a g-meter (lateral across, braking/acceleration up and down) with the demo alert
// thresholds drawn as a ring, buttons that trigger each event, and the list of alerts so far.

import React from 'react';
import { HARSH_BRAKE_G, SHARP_TURN_G, type AlertKind, type CarEvent } from '@/lib/car/sim';
import type { CarStrings } from './strings';

const CV = (name: string, alpha?: number) =>
  alpha === undefined ? `rgb(var(--c-${name}))` : `rgb(var(--c-${name}) / ${alpha})`;
const G = 9.81;
const SCALE = 0.8; // g at the edge of the meter
const RM = 40;

export interface AlertEntry {
  id: number;
  kind: AlertKind;
  at: string;
  g: number;
}

export const ImuPanel: React.FC<{
  s: CarStrings;
  ax: number;
  ay: number;
  pending: CarEvent | null;
  disabled: boolean;
  alerts: AlertEntry[];
  onEvent: (e: CarEvent) => void;
  animate: boolean;
  px: string;
}> = ({ s, ax, ay, pending, disabled, alerts, onEvent, animate, px }) => {
  const gx = ay / G;
  const gy = ax / G;
  // Screen y grows down; braking (negative ax) pushes the dot forward, i.e. up.
  const dx = (Math.max(-SCALE, Math.min(SCALE, gx)) / SCALE) * RM;
  const dy = (Math.max(-SCALE, Math.min(SCALE, gy)) / SCALE) * RM;
  const hot = gy <= -HARSH_BRAKE_G || Math.abs(gx) >= SHARP_TURN_G;
  return (
    <section className="win9x-box-recessed bg-panel2 border border-slate/40 p-2 flex flex-col gap-2 min-w-0" aria-label={s.imu}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs text-lavender font-bold">{s.imu}</h3>
        <span className="font-mono text-[10px] text-lavender tabular-nums" dir="ltr">
          {gx >= 0 ? '+' : ''}
          {gx.toFixed(2)} / {gy >= 0 ? '+' : ''}
          {gy.toFixed(2)} g
        </span>
      </div>
      <div className="flex gap-3 items-center">
        <svg viewBox="0 0 100 100" className="w-24 h-24 shrink-0" aria-hidden="true">
          <circle cx={50} cy={50} r={RM} style={{ fill: CV('panel'), stroke: CV('slate', 0.6) }} strokeWidth={1.5} />
          <circle cx={50} cy={50} r={(SHARP_TURN_G / SCALE) * RM} style={{ fill: 'none', stroke: CV('yellow') }} strokeDasharray="3 2" strokeWidth={1.2} />
          <line x1={10} x2={90} y1={50} y2={50} style={{ stroke: CV('slate', 0.35) }} strokeWidth={1} />
          <line x1={50} x2={50} y1={10} y2={90} style={{ stroke: CV('slate', 0.35) }} strokeWidth={1} />
          <circle
            cx={50}
            cy={50}
            r={5}
            style={{
              fill: hot ? CV('red') : CV('green'),
              stroke: CV('panel'),
              transform: `translate(${dx}px, ${dy}px)`,
              transition: animate ? 'transform 100ms linear' : 'none',
            }}
            strokeWidth={1.5}
          />
        </svg>
        <div className="flex flex-col gap-1.5 min-w-0 flex-1">
          <div className="flex flex-wrap gap-1.5">
            {(['brake', 'turn'] as const).map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => onEvent(e)}
                disabled={disabled || pending !== null}
                className={`win9x-button tap px-2 py-1 text-[10px] ${px} disabled:opacity-60`}
              >
                {e === 'brake' ? s.brake : s.turn}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-lavender leading-snug" role="status">
            {pending ? s.waiting : s.thresholds}
          </p>
        </div>
      </div>
      <div>
        <h4 className="text-[11px] text-lavender font-bold">{s.alertsTitle}</h4>
        <ul className="font-mono text-[11px] leading-snug min-h-[3.2em]" aria-live="polite" aria-relevant="additions">
          {alerts.length === 0 ? (
            <li className="text-lavender font-body">{s.noAlerts}</li>
          ) : (
            alerts.slice(-3).map((a) => (
              <li key={a.id} className="flex gap-2 text-yellow">
                <span className="text-lavender" dir="ltr">
                  {a.at}
                </span>
                <span className="font-body">{s.alert[a.kind]}</span>
                <span dir="ltr" className="tabular-nums">
                  {a.g.toFixed(2)} g
                </span>
              </li>
            ))
          )}
        </ul>
      </div>
    </section>
  );
};
