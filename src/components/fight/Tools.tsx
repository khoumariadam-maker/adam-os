'use client';

import React from 'react';
import { useSound } from '@/context/SoundContext';
import type { HelpTab } from './Help';
import { Icon, type Shape } from './icons';
import type { Text } from './text';
import type { Fight } from './useFight';

export interface ToolsProps {
  fight: Fight;
  ui: Text;
  full: boolean;
  toggleFull: () => void;
  onHelp: (tab: HelpTab) => void;
  /** Fingers need bigger ones. */
  touch: boolean;
  className?: string;
}

/** Pause, sound, full screen, controls, moves: the small buttons next to the picture. */
export const Tools: React.FC<ToolsProps> = ({ fight, ui, full, toggleFull, onHelp, touch, className = '' }) => {
  const { isMuted, toggleSound } = useSound();
  const tool = (of: Shape, name: string, run: () => void) => (
    <button key={of} type="button" onClick={run} aria-label={name} title={name} className={`win9x-button shrink-0 flex items-center justify-center ${touch ? 'w-11 h-11' : 'w-8 h-7'}`}>
      <Icon of={of} />
    </button>
  );
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {fight.screen === 'playing' && tool('pause', ui.pause, fight.pause)}
      {tool(isMuted ? 'quiet' : 'loud', isMuted ? ui.unmute : ui.mute, toggleSound)}
      {tool(full ? 'small' : 'full', full ? ui.leave : ui.full, toggleFull)}
      {tool('keys', ui.help, () => onHelp('keys'))}
      {tool('moves', ui.moveList, () => onHelp('moves'))}
    </div>
  );
};
