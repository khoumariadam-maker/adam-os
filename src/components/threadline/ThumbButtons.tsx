'use client';

import React from 'react';
import type { Text } from './text';
import type { Controls } from './useControls';
import type { Hud } from './useRun';

const BOLT = 'M6 0h4v1H9v2H8v2h3v1h-1v1H9v2H8v1H7v2H5v1H4v-1h1v-2h1V8H3V7h1V5h1V3h1z';
const FACE = 'M4 1h5v1h2v2h1v5h-1v2H9v1H4v-1H2V9H1V4h1V2h2zM4 4v2h1V4zM8 4v2h1V4zM4 8v1h1v1h3V9h1V8H8v1H5V8z';
const Icon: React.FC<{ d: string }> = ({ d }) => (
  <svg aria-hidden="true" width="26" height="26" viewBox="0 0 13 13" shapeRendering="crispEdges" fill="currentColor" fillRule="evenodd"><path d={d} /></svg>
);

/** Overclock and emote, for a thumb. The Overclock button fills up with the meter and turns gold when it is ready. */
export const ThumbButtons: React.FC<{ ui: Text; px: string; hud: Hud; controls: Controls; calm: boolean; className?: string }> = ({ ui, px, hud, controls, calm, className = '' }) => {
  const box = `relative overflow-hidden h-16 flex flex-col items-center justify-center gap-0.5 leading-none ${px} text-[11px]`;
  return (
    <div className={className} style={{ touchAction: 'none' }}>
      <button
        type="button"
        {...controls.tap('power')}
        aria-disabled={!hud.charged}
        className={`win9x-button ${box}`}
        style={hud.charged ? { backgroundColor: '#ffe55c', color: '#0b0d26', animation: calm ? undefined : 'game-ready 0.9s steps(2) infinite' } : undefined}
      >
        {!hud.charged && <span aria-hidden="true" className="absolute inset-x-0 bottom-0" style={{ height: `${hud.meter * 10}%`, background: hud.over ? '#ffe55c66' : '#ffe55c40' }} />}
        <span className={`relative ${hud.charged || hud.over ? '' : 'opacity-70'}`}><Icon d={BOLT} /></span>
        <span className="relative">{ui.power}</span>
      </button>
      <button type="button" {...controls.tap('emote')} className={`win9x-button ${box}`}>
        <Icon d={FACE} />
        <span>{ui.emote}</span>
      </button>
    </div>
  );
};
