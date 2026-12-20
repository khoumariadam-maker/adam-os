'use client';

// Car.exe instruments: an arc gauge (speed, RPM), a bar gauge (coolant, battery) and the tile that
// shows each reading with the raw ELM327 request and reply it was decoded from.

import React from 'react';

const CV = (name: string, alpha?: number) =>
  alpha === undefined ? `rgb(var(--c-${name}))` : `rgb(var(--c-${name}) / ${alpha})`;
const NEEDLE = 'color-mix(in srgb, rgb(var(--c-spidey)) 55%, rgb(var(--c-text)))';
const font = { fontFamily: 'var(--font-mono), monospace' };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const START = 150; // degrees, SVG coordinates (clockwise from +x)
const SWEEP = 240;
const CX = 60;
const CY = 58;
const R = 44;

const polar = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const;
};
const arc = (from: number, to: number, r: number) => {
  const [x1, y1] = polar(START + SWEEP * from, r);
  const [x2, y2] = polar(START + SWEEP * to, r);
  const large = SWEEP * (to - from) > 180 ? 1 : 0;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

export const ArcGauge: React.FC<{
  value: number | null;
  max: number;
  step: number;
  /** Tick labels are value / labelDiv (RPM shows ×1000). */
  labelDiv?: number;
  redFrom?: number;
  animate: boolean;
}> = ({ value, max, step, labelDiv = 1, redFrom, animate }) => {
  const f = value === null ? 0 : clamp01(value / max);
  const ticks: number[] = [];
  for (let v = 0; v <= max + 1e-9; v += step) ticks.push(v);
  return (
    <svg viewBox="0 0 120 86" className="w-full max-w-[132px] mx-auto h-auto block" aria-hidden="true" style={font}>
      <path d={arc(0, 1, R)} style={{ fill: 'none', stroke: CV('slate', 0.35) }} strokeWidth={6} />
      {redFrom !== undefined && (
        <path d={arc(redFrom / max, 1, R)} style={{ fill: 'none', stroke: CV('red') }} strokeWidth={6} />
      )}
      {value !== null && <path d={arc(0, Math.max(f, 0.001), R)} style={{ fill: 'none', stroke: NEEDLE, opacity: 0.45 }} strokeWidth={6} />}
      {ticks.map((v) => {
        const deg = START + SWEEP * (v / max);
        const [x1, y1] = polar(deg, R - 6);
        const [x2, y2] = polar(deg, R - 11);
        const [tx, ty] = polar(deg, R - 19);
        return (
          <g key={v}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} style={{ stroke: CV('text', 0.8) }} strokeWidth={1.5} />
            <text x={tx} y={ty + 3} fontSize={8} textAnchor="middle" style={{ fill: CV('lavender') }}>
              {Math.round(v / labelDiv)}
            </text>
          </g>
        );
      })}
      <g
        style={{
          transform: `rotate(${START + SWEEP * f}deg)`,
          transformOrigin: `${CX}px ${CY}px`,
          transition: animate ? 'transform 120ms linear' : 'none',
          opacity: value === null ? 0.3 : 1,
        }}
      >
        <line x1={CX} y1={CY} x2={CX + R - 4} y2={CY} style={{ stroke: CV('red') }} strokeWidth={2.5} strokeLinecap="round" />
      </g>
      <circle cx={CX} cy={CY} r={4} style={{ fill: CV('panel2'), stroke: CV('text') }} strokeWidth={1.5} />
    </svg>
  );
};

export const BarGauge: React.FC<{
  value: number | null;
  min: number;
  max: number;
  /** The normal band, drawn green. */
  okFrom: number;
  okTo: number;
  marks: number[];
  animate: boolean;
}> = ({ value, min, max, okFrom, okTo, marks, animate }) => {
  const pos = (v: number) => clamp01((v - min) / (max - min)) * 100;
  return (
    <div className="flex flex-col gap-1 py-2" aria-hidden="true" dir="ltr">
      <div className="relative h-4 bg-panel border border-slate/60">
        <div className="absolute inset-y-0 bg-green/25" style={{ left: `${pos(okFrom)}%`, width: `${pos(okTo) - pos(okFrom)}%` }} />
        {value !== null && (
          <div
            className="absolute inset-y-0 start-0 bg-spidey/50 border-e-2 border-red"
            style={{ width: `${pos(value)}%`, transition: animate ? 'width 120ms linear' : 'none' }}
          />
        )}
      </div>
      <div className="relative h-3 font-mono text-[10px] text-lavender">
        {marks.map((v, i) => (
          <span
            key={v}
            className={`absolute ${i === 0 ? '' : i === marks.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: `${pos(v)}%` }}
          >
            {v}
          </span>
        ))}
      </div>
    </div>
  );
};

export const PidTile: React.FC<{
  label: string;
  value: string;
  unit: string;
  request: string;
  reply: string | null;
  formula: string;
  replyLabel: string;
  requestLabel: string;
  extra?: React.ReactNode;
  children: React.ReactNode;
}> = ({ label, value, unit, request, reply, formula, replyLabel, requestLabel, extra, children }) => (
  <section className="win9x-box-recessed bg-panel2 border border-slate/40 p-2 flex flex-col gap-0.5 min-w-0" aria-label={`${label}: ${value} ${unit}`}>
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-xs text-lavender font-bold">{label}</h3>
      <span className="font-mono text-[10px] text-lavender" dir="ltr">
        {request}
      </span>
    </div>
    {children}
    <div className="flex items-baseline justify-center gap-1 font-mono leading-none" dir="ltr">
      <span className="text-2xl font-bold text-text tabular-nums">{value}</span>
      <span className="text-xs text-lavender">{unit}</span>
      {extra}
    </div>
    <div className="mt-0.5 font-mono text-[10px] leading-snug text-lavender" dir="ltr">
      <p className="truncate">
        <span className="sr-only">{requestLabel}: </span>
        <span aria-hidden>&gt; </span>
        {request.replace(/ /g, '')}
      </p>
      <p className="truncate text-green">
        <span className="sr-only">{replyLabel}: </span>
        <span aria-hidden>&lt; </span>
        {reply ?? '…'}
      </p>
      <p className="truncate text-textDim">{formula}</p>
    </div>
  </section>
);
