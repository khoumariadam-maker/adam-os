import React from 'react';

/** Small pixel pictures in one colour, 12 x 12, made of whole squares. */
const SHAPES = {
  pause: 'M2 1h3v10H2zM7 1h3v10H7z',
  full: 'M0 0h5v1H1v4H0zM7 0h5v5h-1V1H7zM0 7h1v4h4v1H0zM11 7h1v5H7v-1h4z',
  small: 'M4 0h1v5H0V4h4zM7 0h1v4h4v1H7zM0 7h5v5H4V8H0zM7 7h5v1H8v4H7z',
  loud: 'M0 4h2V3h1V2h1V1h2v10H4v-1H3V9H2V8H0zM8 4h1v4H8zM10 2h1v1h1v6h-1v1h-1V9h1V3h-1z',
  quiet: 'M0 4h2V3h1V2h1V1h2v10H4v-1H3V9H2V8H0zM7 4h1v1h1v1h1V5h1V4h1v1h-1v1h-1v1h1v1h1v1h-1V8h-1V7H9v1H8v1H7V8h1V7h1V6H8V5H7z',
  keys: 'M0 2h12v8H0zM1 3v6h10V3zM2 4h1v1H2zM4 4h1v1H4zM6 4h1v1H6zM8 4h2v1H8zM2 6h1v1H2zM4 6h1v1H4zM6 6h1v1H6zM8 6h2v1H8zM3 8h6v1H3z',
  moves: 'M0 1h3v3H0zM5 2h7v1H5zM0 5h3v3H0zM5 6h7v1H5zM0 9h3v3H0zM5 10h7v1H5z',
  dice: 'M1 1h10v10H1zM3 3v2h2V3zM7 7v2h2V7zM7 3v2h2V3zM3 7v2h2V7z',
  // The thumb buttons.
  light: 'M1 0h2v1h-2zM4 0h2v1h-2zM7 0h2v1h-2zM0 1h3v1h-3zM4 1h2v1h-2zM7 1h2v1h-2zM10 1h2v1h-2zM0 2h3v1h-3zM4 2h2v1h-2zM7 2h2v1h-2zM10 2h2v1h-2zM0 3h3v1h-3zM4 3h2v1h-2zM7 3h2v1h-2zM10 3h2v1h-2zM0 4h3v1h-3zM4 4h2v1h-2zM7 4h2v1h-2zM10 4h2v1h-2zM0 5h12v1h-12zM0 6h4v1h-4zM10 6h2v1h-2zM0 7h3v1h-3zM4 7h8v1h-8zM0 8h12v1h-12zM1 9h10v1h-10zM2 10h9v1h-9zM2 11h8v1h-8z',
  heavy: 'M5 0h1v1h-1zM1 1h1v1h-1zM4 1h2v1h-2zM9 1h1v1h-1zM1 2h2v1h-2zM4 2h3v1h-3zM8 2h2v1h-2zM2 3h8v1h-8zM2 4h9v1h-9zM1 5h11v1h-11zM0 6h11v1h-11zM2 7h9v1h-9zM2 8h8v1h-8zM1 9h2v1h-2zM4 9h3v1h-3zM8 9h2v1h-2zM1 10h1v1h-1zM5 10h2v1h-2zM9 10h1v1h-1zM6 11h1v1h-1z',
  block: 'M1 1h10v6h-1v2H9v1H8v1H7v1H5v-1H4v-1H3V9H2V7H1zM3 3v4h1v1h1v1h1V3z',
  dash: 'M0 2h2v1h1v1h1v1h1v2H4v1H3v1H2v1H0V9h1V8h1V7h1V5H2V4H1V3H0zM6 2h2v1h1v1h1v1h1v2h-1v1H9v1H8v1H6V9h1V8h1V7h1V5H8V4H7V3H6z',
  shot: 'M7 3h3v1h1v4h-1v1H7V8H6V4h1zM8 4v1H7v1h1V5h1V4zM0 4h4v1H0zM2 7h3v1H2zM1 9h2v1H1z',
  super: 'M6 0h4v1H9v2H8v1h2v1H9v2H8v1H7v2H6v1H5v1H4v-2h1V8h1V7H3V6h1V4h1V2h1z',
} as const;
export type Shape = keyof typeof SHAPES;

export const Icon: React.FC<{ of: Shape; size?: number; className?: string }> = ({ of, size = 12, className }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 12 12" shapeRendering="crispEdges" fill="currentColor" fillRule="evenodd" className={`shrink-0 ${className ?? ''}`}>
    <path d={SHAPES[of]} />
  </svg>
);
