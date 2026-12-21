'use client';

// Tiny line-art icons for the Breadboard.exe toolbar.

import React from 'react';
import type { PartKind } from '@/lib/circuit/parts';

export type GlyphKind = PartKind | 'select' | 'delete' | 'undo' | 'view' | 'flow' | 'pixel' | 'flip' | 'move' | 'share' | 'flag' | 'scope';

export const Glyph: React.FC<{ kind: GlyphKind }> = ({ kind }) => {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'square' as const, strokeLinejoin: 'miter' as const };
  return (
    <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden className="shrink-0">
      {kind === 'select' && <path {...p} d="M3 2v11l3-3 2 5 2-1-2-5h4z" />}
      {kind === 'delete' && <path {...p} d="M3 4h10M6 4V2h4v2M4.5 4l1 10h5l1-10" />}
      {kind === 'wire' && <path {...p} d="M2 13V9c0-5 12-5 12 0v4" />}
      {kind === 'resistor' && <path {...p} d="M1 8h3l1-3 2 6 2-6 2 6 1-3h3" />}
      {kind === 'led' && (
        <>
          <path {...p} d="M4 13V6a4 4 0 0 1 8 0v7M3 10h10" />
          <path {...p} d="M13 2l2-1M14 5h2" />
        </>
      )}
      {kind === 'button' && (
        <>
          <rect {...p} x={2} y={8} width={12} height={5} />
          <path {...p} d="M5 8V5h6v3" />
        </>
      )}
      {kind === 'buzzer' && (
        <>
          <circle {...p} cx={7} cy={8} r={5} />
          <circle cx={7} cy={8} r={1.2} fill="currentColor" />
          <path {...p} d="M13.5 4.5c1.5 2 1.5 5 0 7" />
        </>
      )}
      {kind === 'battery' && (
        <>
          <rect {...p} x={2} y={5} width={11} height={7} />
          <path {...p} d="M13 7h2v3h-2M5 8.5h3M6.5 7v3" />
        </>
      )}
      {kind === 'undo' && <path {...p} d="M5 3L2 6l3 3M2 6h8a4 4 0 0 1 0 8H7" />}
      {kind === 'view' && <path {...p} d="M8 1l6 3.5v7L8 15l-6-3.5v-7zM8 8l6-3.5M8 8v7M8 8L2 4.5" />}
      {kind === 'flow' && <path {...p} d="M1 8h3M6 8h3M11 8h4M12 5l3 3-3 3" />}
      {kind === 'pixel' && <path fill="currentColor" d="M2 2h4v4H2zM6 6h4v4H6zM10 10h4v4h-4zM10 2h4v4h-4zM2 10h4v4H2z" />}
      {kind === 'flip' && <path {...p} d="M2 5h10l-3-3M14 11H4l3 3" />}
      {kind === 'move' && <path {...p} d="M8 1v14M1 8h14M8 1L6 3M8 1l2 2M8 15l-2-2M8 15l2-2M1 8l2-2M1 8l2 2M15 8l-2-2M15 8l-2 2" />}
      {kind === 'pot' && (
        <>
          <circle {...p} cx={8} cy={8} r={5.5} />
          <path {...p} d="M8 8L4.5 4.5" />
        </>
      )}
      {kind === 'cap' && (
        <>
          <rect {...p} x={4} y={2} width={8} height={10} />
          <path {...p} d="M6 12v3M10 12v3M10 4v6" />
        </>
      )}
      {kind === 'diode' && <path {...p} d="M1 8h4M11 8h4M5 4v8l6-4zM11 4v8" />}
      {kind === 'switch' && <path {...p} d="M1 11h3M12 11h3M4 11l7-6M4 10v2M12 10v2" />}
      {kind === 'ldr' && (
        <>
          <circle {...p} cx={9} cy={10} r={4.5} />
          <path {...p} d="M6.5 10h1l1-2 1 4 1-2h1M1 1l3 3M4 1.5V4H1.5" />
        </>
      )}
      {kind === 'motor' && (
        <>
          <circle {...p} cx={8} cy={8} r={5.5} />
          <path {...p} d="M5.5 11V5L8 8l2.5-3v6" />
        </>
      )}
      {kind === 'fuse' && (
        <>
          <rect {...p} x={3} y={5} width={10} height={6} />
          <path {...p} d="M1 8h2M13 8h2M3 8c2-2 3-2 5 0s3 2 5 0" />
        </>
      )}
      {kind === 'mcu' && (
        <>
          <rect {...p} x={4} y={2} width={8} height={12} />
          <path {...p} d="M1.5 4.5H4M1.5 8H4M1.5 11.5H4M12 4.5h2.5M12 8h2.5M12 11.5h2.5M6.5 5h3" />
        </>
      )}
      {kind === 'share' && <path {...p} d="M6 10l4-4M7 4l2-2a3 3 0 0 1 5 5l-2 2M9 12l-2 2a3 3 0 0 1-5-5l2-2" />}
      {kind === 'flag' && <path {...p} d="M4 15V1h9l-3 3.5L13 8H4" />}
      {kind === 'scope' && <path {...p} d="M1 2h14v12H1zM3 8h2l1.5-3L9 11l1.5-3H13" />}
      {kind === 'meter' && (
        <>
          <rect {...p} x={3} y={1} width={10} height={14} />
          <rect {...p} x={5} y={3} width={6} height={3} />
          <circle {...p} cx={8} cy={10} r={2} />
        </>
      )}
    </svg>
  );
};
