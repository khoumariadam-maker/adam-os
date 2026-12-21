'use client';

// A small oscilloscope for the multimeter: the last few seconds of its reading, on a grid.

import React, { useEffect, useRef } from 'react';
import { fit } from '@/lib/games/canvas';

const W = 260;
const H = 120;
const SECONDS = 5;
const RATE = 40; // samples a second
const SCALES = [1, 2, 5, 10];

export const Scope: React.FC<{ read: () => number; label: string; small: boolean }> = ({ read, label, small }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const readRef = useRef(read);
  readRef.current = read;

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const samples: number[] = [];
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      let due = Math.floor(((now - last) / 1000) * RATE);
      if (due < 1) return;
      last += (due / RATE) * 1000;
      due = Math.min(due, SECONDS * RATE);
      const v = readRef.current();
      while (due--) samples.push(v);
      if (samples.length > SECONDS * RATE) samples.splice(0, samples.length - SECONDS * RATE);

      const g = fit(c, W, H);
      if (!g) return;
      const peak = Math.max(0.5, ...samples.map(Math.abs));
      const top = SCALES.find((s) => s >= peak * 1.02) ?? 10;
      const bottom = samples.some((s) => s < -0.05) ? -top : 0;
      const y = (value: number) => H - 6 - ((value - bottom) / (top - bottom)) * (H - 12);

      g.fillStyle = '#07120c';
      g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(102,255,153,0.16)';
      for (let i = 1; i < SECONDS; i++) g.fillRect(Math.round((i * W) / SECONDS), 0, 1, H);
      for (let i = 0; i <= 4; i++) g.fillRect(0, Math.round(y(bottom + ((top - bottom) * i) / 4)), W, 1);
      g.strokeStyle = '#66ff99';
      g.lineWidth = 2;
      g.lineJoin = 'round';
      g.beginPath();
      const x0 = W - (samples.length * W) / (SECONDS * RATE);
      samples.forEach((s, i) => {
        const x = x0 + (i * W) / (SECONDS * RATE);
        if (i) g.lineTo(x, y(s));
        else g.moveTo(x, y(s));
      });
      g.stroke();
      g.fillStyle = '#c8ffdc';
      g.font = '10px ui-monospace, Menlo, monospace';
      g.textBaseline = 'top';
      g.fillText(`${top} V`, 4, 8);
      g.textBaseline = 'bottom';
      g.fillText(`${bottom} V`, 4, H - 8);
      g.textAlign = 'right';
      g.fillText(`${SECONDS} s`, W - 4, H - 8);
      g.textAlign = 'left';
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="win9x-box-raised p-1" dir="ltr">
      <canvas ref={canvas} role="img" aria-label={label} data-scope className="block" style={{ width: small ? 190 : W, aspectRatio: `${W} / ${H}` }} />
    </div>
  );
};
