'use client';

// Mode 03 / 04 reader: asks the (simulated) ECU for stored trouble codes, shows the raw reply and
// decodes it byte by byte; mode 04 clears them.

import React, { useEffect, useRef, useState } from 'react';
import { decodeMode03, encodeDtc, hex, mode03Reply, SAMPLE_DTCS, SYSTEM_NAMES } from '@/lib/car/obd';
import type { CarStrings } from './strings';

type Phase = 'idle' | 'reading' | 'read' | 'clearing' | 'cleared';
const REPLY_MS = 700;

export const FaultCodes: React.FC<{
  s: CarStrings;
  lang: 'en' | 'ar';
  connected: boolean;
  px: string;
  onReconnect: () => void;
  onCleared: () => void;
  onClick: () => void;
}> = ({ s, lang, connected, px, onReconnect, onCleared, onClick }) => {
  const [phase, setPhase] = useState<Phase>('idle');
  const [stored, setStored] = useState<string[]>(() => SAMPLE_DTCS.map((d) => d.code));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const after = (fn: () => void) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(fn, REPLY_MS);
  };
  const read = () => {
    onClick();
    setPhase('reading');
    after(() => setPhase('read'));
  };
  const clear = () => {
    onClick();
    setPhase('clearing');
    after(() => {
      setStored([]);
      setPhase('cleared');
      onCleared();
    });
  };

  const lines = mode03Reply(stored);
  const codes = decodeMode03(lines);
  const busy = phase === 'reading' || phase === 'clearing';

  if (!connected) {
    return (
      <div className="win9x-box-recessed bg-panel2 border border-dashed border-red p-4 flex flex-col items-center gap-3 text-center" role="alert">
        <span className="text-sm text-text">{s.offline}</span>
        <button type="button" onClick={onReconnect} className={`win9x-button tap px-3 py-1 text-[10px] ${px}`}>
          {s.reconnect}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-textDim leading-relaxed">{s.codesIntro}</p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={read} disabled={busy} className={`win9x-button win9x-button-spidey tap px-3 py-1 text-[10px] ${px} disabled:opacity-60`}>
          {s.read} <span dir="ltr">(03)</span>
        </button>
        <button
          type="button"
          onClick={clear}
          disabled={busy || phase !== 'read' || codes.length === 0}
          className={`win9x-button tap px-3 py-1 text-[10px] ${px} disabled:opacity-60`}
        >
          {s.clear} <span dir="ltr">(04)</span>
        </button>
      </div>

      <div className="win9x-box-recessed bg-panel border border-slate/40 p-2 font-mono text-[11px] leading-snug min-h-[3.5em]" dir="ltr" aria-live="polite">
        {phase === 'idle' && <p className="font-body text-lavender" dir="auto">{s.notRead}</p>}
        {busy && (
          <p className="text-lavender">
            &gt; {phase === 'reading' ? '03' : '04'} <span className="font-body" dir="auto">· {s.reading}</span>
          </p>
        )}
        {phase === 'read' && (
          <>
            <p className="text-lavender">&gt; 03</p>
            {lines.map((l) => (
              <p key={l} className="text-green">
                {l}
              </p>
            ))}
          </>
        )}
        {phase === 'cleared' && (
          <>
            <p className="text-lavender">&gt; 04</p>
            <p className="text-green">44</p>
          </>
        )}
      </div>

      {(phase === 'read' || phase === 'cleared') && (
        <p className={`text-xs font-bold ${codes.length && phase === 'read' ? 'text-yellow' : 'text-green'}`} role="status">
          {phase === 'cleared' ? s.cleared : codes.length ? s.found(codes.length) : s.none}
        </p>
      )}
      {(phase === 'cleared' || (phase === 'read' && codes.length === 0)) && (
        <button
          type="button"
          onClick={() => {
            onClick();
            setStored(SAMPLE_DTCS.map((d) => d.code));
            setPhase('idle');
          }}
          className="self-start text-xs text-lavender underline hover:text-text tap"
        >
          {s.restore}
        </button>
      )}

      {phase === 'read' && codes.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="text-lavender text-start">
                <th className="text-start py-1 pe-2 font-bold">DTC</th>
                <th className="text-start py-1 pe-2 font-bold">{s.bytes}</th>
                <th className="text-start py-1 pe-2 font-bold">{s.system}</th>
                <th className="text-start py-1 font-bold">{s.meaning}</th>
              </tr>
            </thead>
            <tbody>
              {codes.map((code) => {
                const [a, b] = encodeDtc(code);
                const info = SAMPLE_DTCS.find((d) => d.code === code);
                const sys = SYSTEM_NAMES[code[0] as keyof typeof SYSTEM_NAMES];
                return (
                  <tr key={code} className="border-t border-slate/30 align-top">
                    <td className="py-1 pe-2 font-mono font-bold text-text" dir="ltr">
                      {code}
                    </td>
                    <td className="py-1 pe-2 font-mono text-lavender whitespace-nowrap" dir="ltr">
                      {hex(a)} {hex(b)}
                    </td>
                    <td className="py-1 pe-2 text-textDim whitespace-nowrap">{sys[lang]}</td>
                    <td className="py-1 text-textDim">{info ? info[lang] : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-[11px] text-lavender">{s.sample}</p>
        </div>
      )}
    </div>
  );
};
