'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { useLanguage } from '@/context/LanguageContext';
import { useSound } from '@/context/SoundContext';
import { deleteMessage, InboxError, mailboxOpen, readInbox, type InboxProblem } from '@/lib/message';
import type { StoredMessage } from '@/lib/message-shape';
import { readStorage, writeStorage } from '@/lib/storage';
import { MESSAGE_TEXT } from './text';

const SEEN_KEY = 'adam_os_inbox_seen';
const button = 'win9x-button px-4 min-h-11 font-pixel text-[11px] disabled:opacity-60';

/** Adam's side of the app. The password is only kept in memory, so closing the window locks it again. */
export const Inbox: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { lang } = useLanguage();
  const ui = MESSAGE_TEXT[lang].inbox;
  const { playClick, playError, playPop } = useSound();
  const [password, setPassword] = useState('');
  const [messages, setMessages] = useState<StoredMessage[] | null>(null);
  const [problem, setProblem] = useState<InboxProblem | null>(null);
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState<string | null>(null);
  // What was here at the last visit; anything later is new.
  const [seen] = useState(() => Number(readStorage(SEEN_KEY)) || 0);
  const title = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const open = messages !== null;

  useEffect(() => title.current?.focus({ preventScroll: true }), [open]);

  const attempt = async (work: () => Promise<void>) => {
    setBusy(true);
    setProblem(null);
    try {
      await work();
    } catch (e) {
      playError();
      setProblem(e instanceof InboxError ? e.problem : 'offline');
      field.current?.select();
    } finally {
      setBusy(false);
    }
  };

  const load = () =>
    attempt(async () => {
      const all = await readInbox(password);
      playPop();
      setMessages(all);
      if (all[0]) writeStorage(SEEN_KEY, String(all[0].at));
    });

  const remove = (id: string) => {
    if (sure !== id) {
      playClick();
      setSure(id);
      return;
    }
    void attempt(async () => {
      await deleteMessage(password, id);
      setMessages((all) => all && all.filter((m) => m.id !== id));
      setSure(null);
    });
  };

  const date = (at: number) => new Date(at).toLocaleString(lang === 'ar' ? 'ar-DZ' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <section aria-labelledby="message-inbox" className="space-y-3">
      <h2 id="message-inbox" ref={title} tabIndex={-1} className="font-pixel text-sm text-text outline-none">
        {open ? ui.count(messages.length) : ui.title}
      </h2>

      {!open && mailboxOpen && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void load();
          }}
          className="space-y-2"
        >
          <p className="text-[13px] text-textDim">{ui.hint}</p>
          {/* So a password manager knows what the password is for. */}
          <input type="text" name="username" autoComplete="username" value="adam-os-inbox" readOnly hidden />
          <div className="flex flex-wrap gap-2">
            <input
              ref={field}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label={ui.password}
              placeholder={ui.password}
              autoComplete="current-password"
              required
              dir="auto"
              className="flex-1 min-w-[180px] win9x-box-recessed px-2.5 min-h-11 text-[16px] md:text-[13px] text-text placeholder:text-lavender outline-none focus:!border-spidey"
            />
            <button type="submit" disabled={busy} className={`${button} win9x-button-spidey`}>
              {busy ? ui.opening : ui.open}
            </button>
          </div>
        </form>
      )}

      <p role="alert" className="text-[13px] text-red empty:hidden">
        {problem && ui.problems[problem]}
      </p>

      {open && messages.length === 0 && <p className="win9x-box-recessed p-4 text-center text-[13px] text-textDim">{ui.empty}</p>}

      {open && messages.length > 0 && (
        <ul className="space-y-2">
          {messages.map((m) => (
            <li key={m.id} className="win9x-box-recessed p-3 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-[12px] text-lavender">
                <span className="font-pixel text-[11px] text-text">
                  {m.at > seen && <span className="text-green">{ui.fresh} · </span>}
                  <bdi>{m.name ?? MESSAGE_TEXT[lang].nobody}</bdi>
                </span>
                <time dateTime={new Date(m.at).toISOString()}>{date(m.at)}</time>
              </div>
              <p dir="auto" className="text-[14px] text-text whitespace-pre-wrap break-words">
                {m.text}
              </p>
              <button disabled={busy} onClick={() => remove(m.id)} className={`${button} ${sure === m.id ? '!text-red' : ''}`}>
                {sure === m.id ? ui.sure : ui.remove}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap gap-2">
        <button onClick={() => { playClick(); onBack(); }} className={button}>
          {ui.back}
        </button>
        {open && (
          <button disabled={busy} onClick={() => void load()} className={button}>
            <PixelIcon name="restart" /> {ui.refresh}
          </button>
        )}
      </div>
    </section>
  );
};
