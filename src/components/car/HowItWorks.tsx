'use client';

// Block diagram of the real project: car → OBD-II port → ELM327 ~BLE~ ESP32-S3 ← GPS, IMU → screen, voice.

import React from 'react';
import type { CarStrings } from './strings';

const CV = (name: string, alpha?: number) =>
  alpha === undefined ? `rgb(var(--c-${name}))` : `rgb(var(--c-${name}) / ${alpha})`;

type Box = { key: keyof CarStrings['blocks']; x: number; y: number; w: number; accent?: boolean };
const H = 34;
const BOXES: Box[] = [
  { key: 'car', x: 6, y: 83, w: 96 },
  { key: 'obd', x: 118, y: 83, w: 90 },
  { key: 'elm', x: 224, y: 83, w: 74 },
  { key: 'esp', x: 360, y: 76, w: 90, accent: true },
  { key: 'gps', x: 360, y: 10, w: 90 },
  { key: 'imu', x: 360, y: 156, w: 90 },
  { key: 'screen', x: 484, y: 44, w: 80 },
  { key: 'voice', x: 484, y: 122, w: 80 },
];

export const HowItWorks: React.FC<{ s: CarStrings }> = ({ s }) => {
  const b = Object.fromEntries(BOXES.map((x) => [x.key, x])) as Record<Box['key'], Box>;
  const midY = (x: Box) => x.y + (x.key === 'esp' ? 24 : H / 2);
  const line = { style: { fill: 'none', stroke: CV('text', 0.8) }, strokeWidth: 2 };
  const arrow = (x1: number, y1: number, x2: number, y2: number) => (
    <path d={`M${x1} ${y1} L${x2} ${y2}`} {...line} markerEnd="url(#car-arrow)" />
  );
  return (
    <div className="flex flex-col gap-3">
      <div className="win9x-box-recessed bg-panel p-2 border border-slate/40" dir="ltr">
        <svg viewBox="0 0 570 200" className="w-full h-auto max-h-[44vh]" role="img" aria-label={s.diagram}>
          <defs>
            <marker id="car-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
              <path d="M0 0 L8 4 L0 8 Z" style={{ fill: CV('text', 0.8) }} />
            </marker>
          </defs>
          {/* Wired links */}
          <path d={`M${b.car.x + b.car.w} ${midY(b.car)} H${b.obd.x}`} {...line} />
          <path d={`M${b.obd.x + b.obd.w} ${midY(b.obd)} H${b.elm.x}`} {...line} />
          {/* BLE: dashed, both ways */}
          <path
            d={`M${b.elm.x + b.elm.w + 2} ${midY(b.elm)} H${b.esp.x - 2}`}
            style={{ fill: 'none', stroke: CV('spidey') }}
            strokeWidth={2.5}
            strokeDasharray="5 4"
            markerEnd="url(#car-arrow)"
            markerStart="url(#car-arrow)"
          />
          <text x={(b.elm.x + b.elm.w + b.esp.x) / 2} y={midY(b.elm) - 8} fontSize={11} textAnchor="middle" style={{ fill: CV('text'), fontFamily: 'var(--font-mono), monospace' }}>
            BLE
          </text>
          {arrow(b.gps.x + b.gps.w / 2, b.gps.y + H, b.esp.x + b.esp.w / 2, b.esp.y - 2)}
          {arrow(b.imu.x + b.imu.w / 2, b.imu.y, b.esp.x + b.esp.w / 2, b.esp.y + 50)}
          {arrow(b.esp.x + b.esp.w, b.esp.y + 14, b.screen.x - 2, midY(b.screen))}
          {arrow(b.esp.x + b.esp.w, b.esp.y + 36, b.voice.x - 2, midY(b.voice))}
          {BOXES.map((x) => (
            <g key={x.key}>
              <rect
                x={x.x}
                y={x.y}
                width={x.w}
                height={x.key === 'esp' ? 48 : H}
                style={{ fill: x.accent ? CV('spidey', 0.25) : CV('panel2'), stroke: x.accent ? CV('spidey') : CV('slate') }}
                strokeWidth={2}
              />
              <text
                x={x.x + x.w / 2}
                y={x.y + (x.key === 'esp' ? 28 : 21)}
                fontSize={12}
                fontWeight={700}
                textAnchor="middle"
                style={{ fill: CV('text') }}
              >
                {s.blocks[x.key]}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <ol className="flex flex-col gap-1.5 text-xs text-textDim leading-relaxed list-decimal ps-5">
        {s.steps.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ol>
      <p className="text-[11px] text-lavender">{s.simNote}</p>
    </div>
  );
};
