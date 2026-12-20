'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Window } from '../Window';
import { PixelIcon } from '@/components/PixelIcon';
import { useSound } from '@/context/SoundContext';
import { useMascot } from '@/context/MascotContext';
import { useLanguage } from '@/context/LanguageContext';

type TrackId = 'theme' | 'fanfare' | 'boot' | 'web';

const UI = {
  en: {
    header: '8-bit retro audio jukebox v1.0',
    muted: 'Sound off', unmuted: 'Sound on',
    playing: 'Playing', standby: 'Standby — pick a track below',
    tags: ['Stereo', '8-bit oscillator', 'Zero audio files'],
    mutedHint: 'Sound is off. Turn it on to hear the tracks.',
    tracks: {
      theme: 'Pixel Spider Theme (8-bit original)',
      fanfare: 'CV Download Victory Fanfare',
      boot: 'Adam OS Phoenix Chime (C5 → E5)',
      web: 'Web Shot (sound effect)',
    },
  },
  ar: {
    header: 'صندوق موسيقى 8-بت v1.0',
    muted: 'الصوت مكتوم', unmuted: 'الصوت مفعّل',
    playing: 'قيد التشغيل', standby: 'في الانتظار — اختر مقطعاً بالأسفل',
    tags: ['ستيريو', 'مذبذب 8-بت', 'بلا ملفات صوتية'],
    mutedHint: 'الصوت مكتوم. فعّله لتسمع المقاطع.',
    tracks: {
      theme: 'لحن العنكبوت (تأليف أصلي 8-بت)',
      fanfare: 'لحن نصر تحميل السيرة',
      boot: 'نغمة إقلاع نظام آدم (C5 → E5)',
      web: 'إطلاق الشبكة (مؤثر صوتي)',
    },
  },
} as const;

export const JukeboxWindow: React.FC = () => {
  const { playSpiderTheme, playBootChime, playDownloadFanfare, playSwing, isMuted, toggleSound } = useSound();
  const mascot = useMascot();
  const { lang } = useLanguage();
  const ui = UI[lang];
  const [activeTrack, setActiveTrack] = useState<TrackId | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const tracks: Array<{ id: TrackId; duration: string; play: () => void }> = [
    { id: 'theme', duration: '0:03', play: playSpiderTheme },
    { id: 'fanfare', duration: '0:01', play: playDownloadFanfare },
    { id: 'boot', duration: '0:01', play: playBootChime },
    { id: 'web', duration: '0:01', play: playSwing },
  ];

  const handlePlay = (track: (typeof tracks)[number]) => {
    mascot.react('dance', undefined, 3200);
    setActiveTrack(track.id);
    track.play();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setActiveTrack(null), 3000);
  };

  return (
    <Window id="jukebox">
      <div className="flex flex-col gap-4 font-body text-textDim">
        <div className="flex items-center justify-between gap-2 border-b border-slate pb-2">
          <span className="font-pixel text-xs text-lavender uppercase tracking-wider">{ui.header}</span>
          <button
            onClick={toggleSound}
            aria-pressed={!isMuted}
            className="win9x-button px-2 min-h-11 inline-flex items-center gap-1.5 font-pixel text-[10px] text-text"
          >
            <PixelIcon name={isMuted ? 'sound-off' : 'sound-on'} />
            {isMuted ? ui.muted : ui.unmuted}
          </button>
        </div>

        {/* Cassette deck display */}
        <div className="win9x-box-recessed p-4 bg-base text-center space-y-2 border-2 border-spidey" aria-live="polite">
          <p className="font-pixel text-xs text-green flex items-center justify-center gap-2">
            {activeTrack && <span aria-hidden className="inline-block w-2 h-2 bg-green motion-safe:animate-pulse" />}
            {activeTrack ? `▶ ${ui.playing}: ${ui.tracks[activeTrack]}` : `‖ ${ui.standby}`}
          </p>
          <p className="flex flex-wrap justify-center gap-1 font-mono text-[10px] text-lavender uppercase">
            {ui.tags.map((tag) => (
              <span key={tag}>[ {tag} ]</span>
            ))}
          </p>
        </div>

        {isMuted && <p className="text-[12px] text-yellow">{ui.mutedHint}</p>}

        <ul className="space-y-2">
          {tracks.map((track) => {
            const isPlaying = activeTrack === track.id;
            return (
              <li key={track.id}>
                <button
                  onClick={() => handlePlay(track)}
                  aria-pressed={isPlaying}
                  className={`w-full min-h-11 win9x-box-recessed p-3 bg-panel2 flex items-center justify-between gap-3 text-start hover:border-spidey transition-colors ${
                    isPlaying ? 'border-spidey bg-spidey/20' : ''
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="font-pixel text-xs text-yellow" aria-hidden="true">
                      {isPlaying ? '▶' : '♫'}
                    </span>
                    <span className="font-pixel text-xs text-text">{ui.tracks[track.id]}</span>
                  </span>
                  <span className="font-mono text-[10px] text-lavender shrink-0">{track.duration}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Window>
  );
};
