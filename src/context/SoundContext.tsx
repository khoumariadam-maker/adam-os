'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { soundSynth, type GameCue } from '@/lib/audio/sound-synth';

interface SoundContextType {
  isMuted: boolean;
  toggleSound: () => void;
  playClick: () => void;
  playWindowOpen: () => void;
  playWindowClose: () => void;
  playBootChime: () => void;
  playError: () => void;
  playSwing: () => void;
  playDownloadFanfare: () => void;
  playShutdown: () => void;
  playBoing: () => void;
  playThud: () => void;
  playPop: () => void;
  /** Threadline.exe; `n` climbs the scale. */
  playGame: (cue: GameCue, n?: number) => void;
  playSpiderTheme: () => void;
  stopSpiderTheme: () => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

export const SoundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMuted, setIsMuted] = useState<boolean>(true);

  useEffect(() => {
    setIsMuted(soundSynth.getMuted());
  }, []);

  const toggleSound = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    soundSynth.setMuted(nextMute);
    if (nextMute) {
      soundSynth.stopSpiderTheme();
    } else {
      soundSynth.playBootChime();
    }
  };

  return (
    <SoundContext.Provider
      value={{
        isMuted,
        toggleSound,
        playClick: () => soundSynth.playClick(),
        playWindowOpen: () => soundSynth.playWindowOpen(),
        playWindowClose: () => soundSynth.playWindowClose(),
        playBootChime: () => soundSynth.playBootChime(),
        playError: () => soundSynth.playError(),
        playSwing: () => soundSynth.playSwing(),
        playDownloadFanfare: () => soundSynth.playDownloadFanfare(),
        playShutdown: () => soundSynth.playShutdown(),
        playBoing: () => soundSynth.playBoing(),
        playThud: () => soundSynth.playThud(),
        playPop: () => soundSynth.playPop(),
        playGame: (cue, n) => soundSynth.playGame(cue, n),
        playSpiderTheme: () => soundSynth.playSpiderTheme(),
        stopSpiderTheme: () => soundSynth.stopSpiderTheme(),
      }}
    >
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSound must be used within SoundProvider');
  }
  return context;
};
