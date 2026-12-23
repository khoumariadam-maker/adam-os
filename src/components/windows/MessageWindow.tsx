'use client';

import React, { useEffect, useRef, useState } from 'react';
import { After, useTrick } from '@/components/message/After';
import { Inbox } from '@/components/message/Inbox';
import { MESSAGE_TEXT } from '@/components/message/text';
import { PixelIcon } from '@/components/PixelIcon';
import { useLanguage } from '@/context/LanguageContext';
import { useSound } from '@/context/SoundContext';
import { useWindowManager } from '@/context/WindowManagerContext';
import { useItemSelection } from '@/lib/deep-link';
import { mailboxOpen, sendMessage } from '@/lib/message';
import { MESSAGE_MAX, NAME_MAX } from '@/lib/message-shape';
import { Window } from '../Window';

type View = 'write' | 'check' | 'inbox';
type Who = 'signed' | 'anonymous';

const field =
  'w-full win9x-box-recessed bg-base px-2.5 min-h-11 text-[16px] md:text-[13px] text-text placeholder:text-lavender outline-none focus:!border-spidey';
// Ruled paper that scrolls with the text.
const RULED: React.CSSProperties = {
  lineHeight: '28px',
  backgroundImage: 'repeating-linear-gradient(transparent 0 26px, rgb(var(--c-slate) / 0.3) 26px 28px)',
  backgroundAttachment: 'local',
};

export const MessageWindow: React.FC = () => {
  const { lang } = useLanguage();
  const ui = MESSAGE_TEXT[lang];
  const { playClick, playSwing, playError } = useSound();
  const { windows } = useWindowManager();
  const [view, setView] = useState<View>('write');
  const [text, setText] = useState('');
  const [who, setWho] = useState<Who>('signed');
  const [name, setName] = useState('');
  const [missing, setMissing] = useState<'text' | 'name' | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'failed'>('idle');
  const trick = useTrick(windows.message.isOpen && !windows.message.isMinimized);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const checkRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (view === 'check') checkRef.current?.focus({ preventScroll: true });
  }, [view]);

  useItemSelection('message', (item) => {
    if (item === 'inbox') setView('inbox');
  });

  const seal = (e: React.FormEvent) => {
    e.preventDefault();
    const gap = !text.trim() ? 'text' : who === 'signed' && !name.trim() ? 'name' : null;
    setMissing(gap);
    if (gap) {
      playError();
      (gap === 'text' ? textRef : nameRef).current?.focus();
      return;
    }
    playClick();
    setState('idle');
    setView('check');
  };

  const send = async () => {
    setState('sending');
    try {
      await sendMessage(text.trim(), who === 'signed' ? name.trim() : undefined);
      playSwing();
      setState('idle');
      setView('write');
      setText('');
      trick.start(who === 'signed');
    } catch {
      playError();
      setState('failed');
    }
  };

  const choice = (id: Who, title: string, hint: string) => (
    <label
      className={`flex items-start gap-2 p-3 min-h-11 border-2 cursor-pointer focus-within:outline-dotted focus-within:outline-2 focus-within:outline-lavender ${
        who === id ? 'border-spidey bg-spidey/15' : 'border-slate/40 hover:border-lavender'
      }`}
    >
      <input type="radio" name="message-who" value={id} checked={who === id} onChange={() => { playClick(); setWho(id); setMissing(null); }} className="mt-0.5 accent-spidey" />
      <span>
        <span className="block font-pixel text-[11px] text-text">{title}</span>
        <span className="block text-[12px] text-textDim">{hint}</span>
      </span>
    </label>
  );

  return (
    <Window id="message">
      <div className="space-y-4">
        {!mailboxOpen && (
          <p className="win9x-box-recessed p-2 text-[12px] text-yellow">
            <PixelIcon name="warning" /> {ui.closed}
          </p>
        )}

        {!trick.step && view === 'write' && (
          <form onSubmit={seal} className="space-y-3">
            <div className="space-y-1">
              <h2 className="font-pixel text-sm text-text">{ui.heading}</h2>
              <p className="text-[13px] text-textDim">{ui.intro}</p>
            </div>
            <div>
              <textarea
                ref={textRef}
                value={text}
                onChange={(e) => { setText(e.target.value); setMissing(null); }}
                placeholder={ui.placeholder}
                aria-label={ui.message}
                aria-invalid={missing === 'text'}
                maxLength={MESSAGE_MAX}
                rows={5}
                dir="auto"
                style={RULED}
                className={`${field} resize-none block`}
              />
              <p className="mt-2 text-[11px] text-lavender text-end">{ui.left(MESSAGE_MAX - text.length)}</p>
            </div>
            <fieldset className="space-y-2">
              <legend className="font-pixel text-[10px] uppercase tracking-wider text-yellow mb-2">{ui.who}</legend>
              <div className="grid sm:grid-cols-2 gap-2">
                {choice('signed', ui.signed, ui.signedHint)}
                {choice('anonymous', ui.anonymous, ui.anonymousHint)}
              </div>
              {who === 'signed' && (
                <div>
                  <input ref={nameRef} value={name} onChange={(e) => { setName(e.target.value); setMissing(null); }} placeholder={ui.name} aria-label={ui.name} aria-invalid={missing === 'name'} autoComplete="name" maxLength={NAME_MAX} dir="auto" className={field} />
                </div>
              )}
            </fieldset>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p role="alert" className="text-[12px] text-red flex-1 min-w-[160px]">
                {missing === 'text' ? ui.needText : missing === 'name' ? ui.needName : ''}
              </p>
              <button type="submit" className="win9x-button win9x-button-spidey px-4 min-h-11 font-pixel text-[11px]">
                <PixelIcon name="message" /> {ui.review}
              </button>
            </div>
            <button
              type="button"
              onClick={() => { playClick(); setView('inbox'); }}
              className="min-h-11 font-body text-[12px] text-lavender underline underline-offset-4 hover:text-text"
            >
              {ui.inbox.link}
            </button>
          </form>
        )}

        {!trick.step && view === 'check' && (
          <section aria-labelledby="message-check" className="space-y-3">
            <h2 id="message-check" ref={checkRef} tabIndex={-1} className="font-pixel text-sm text-text outline-none">
              {ui.check}
            </h2>
            <div className="win9x-box-recessed bg-base p-3 space-y-2">
              <p className="text-[12px] text-lavender">
                {ui.from}: <bdi className="text-text">{who === 'signed' ? name.trim() : ui.nobody}</bdi>
              </p>
              <p dir="auto" className="text-[14px] text-text whitespace-pre-wrap break-words max-h-48 overflow-y-auto">
                {text.trim()}
              </p>
            </div>
            {state === 'failed' && (
              <p role="alert" className="text-[13px] text-red">
                {ui.failed}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <button disabled={state === 'sending'} onClick={() => { playClick(); setView('write'); }} className="win9x-button px-4 min-h-11 font-pixel text-[11px] disabled:opacity-60">
                {ui.edit}
              </button>
              <button disabled={state === 'sending'} onClick={send} className="win9x-button win9x-button-spidey px-4 min-h-11 font-pixel text-[11px] disabled:opacity-60">
                <PixelIcon name="send" /> {state === 'sending' ? ui.sending : who === 'anonymous' ? ui.sendAnonymous : ui.send}
              </button>
            </div>
            <p className="text-[11px] text-lavender">{ui.private}</p>
          </section>
        )}

        {!trick.step && view === 'inbox' && <Inbox onBack={() => setView('write')} />}

        {trick.step && <After step={trick.step} name={name.trim()} onReveal={trick.reveal} onAgain={trick.stop} />}
      </div>
    </Window>
  );
};
