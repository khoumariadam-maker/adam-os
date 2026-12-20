'use client';

// Car.exe: a SIMULATION of Adam's final-year project, a driver assistant built on an ESP32-S3 that
// reads the car through an ELM327 BLE OBD-II adapter and adds GPS and an IMU. Nothing here talks to a
// real car: the drive cycle, replies and alerts are generated in the browser (src/lib/car).

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Window } from '../Window';
import { useLanguage } from '@/context/LanguageContext';
import { useSound } from '@/context/SoundContext';
import { useMascot } from '@/context/MascotContext';
import { useWindowManager } from '@/context/WindowManagerContext';
import { useItemSelection } from '@/lib/deep-link';
import { decodeReply, encodeReply, INIT_SEQUENCE, PIDS, type PidKey } from '@/lib/car/obd';
import { DT, initialCar, POLL_ORDER, stepCar, type CarEvent } from '@/lib/car/sim';
import { ArcGauge, BarGauge, PidTile } from '../car/Gauges';
import { ImuPanel, type AlertEntry } from '../car/ImuPanel';
import { FaultCodes } from '../car/FaultCodes';
import { HowItWorks } from '../car/HowItWorks';
import { CAR_STR, type CarTab } from '../car/strings';

type Link = 'connecting' | 'connected' | 'disconnected';
const TABS: CarTab[] = ['dash', 'codes', 'how'];
const MAX_LOG = 8;
const INIT_STEP_MS = 220;
const MASCOT_COOLDOWN_MS = 8000;

const pad = (n: number) => String(n).padStart(2, '0');
const clock = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

export const CarWindow: React.FC = () => {
  const { lang, dir } = useLanguage();
  const { playClick } = useSound();
  const mascot = useMascot();
  const { windows } = useWindowManager();
  const reduceMotion = useReducedMotion();
  const s = CAR_STR[lang];
  const px = lang === 'ar' ? 'font-body' : 'font-pixel';

  const [tab, setTab] = useState<CarTab>('dash');
  const [link, setLink] = useState<Link>('connecting');
  const [running, setRunning] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [, tick] = useState(0);

  const car = useRef(initialCar());
  const replies = useRef<Partial<Record<PidKey, string>>>({});
  const log = useRef<string[]>([]);
  const poll = useRef(0);
  const alerts = useRef<AlertEntry[]>([]);
  const lastSpider = useRef(0);
  const mascotRef = useRef(mascot);
  mascotRef.current = mascot;
  const sRef = useRef(s);
  sRef.current = s;

  const pushLog = useCallback((...lines: string[]) => {
    log.current = [...log.current, ...lines].slice(-MAX_LOG);
  }, []);

  useItemSelection('car', (item) => {
    if ((TABS as string[]).includes(item)) setTab(item as CarTab);
  });

  // BLE link: replay the adapter's init sequence, one command at a time.
  useEffect(() => {
    if (link !== 'connecting') return;
    log.current = [];
    replies.current = {};
    let i = 0;
    const id = setInterval(() => {
      const [cmd, reply] = INIT_SEQUENCE[i];
      pushLog(`> ${cmd}`, reply);
      i += 1;
      if (i >= INIT_SEQUENCE.length) {
        clearInterval(id);
        setLink('connected');
      }
      tick((n) => n + 1);
    }, reduceMotion ? 60 : INIT_STEP_MS);
    return () => clearInterval(id);
  }, [link, reduceMotion, pushLog]);

  useEffect(() => {
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const spider = useCallback((key: keyof typeof CAR_STR.en.spider, frame: 'surprised' | 'celebrating') => {
    const now = Date.now();
    if (now - lastSpider.current < MASCOT_COOLDOWN_MS) return;
    lastSpider.current = now;
    mascotRef.current.react(frame, sRef.current.spider[key], 3000);
  }, []);

  const win = windows.car;
  const live = link === 'connected' && running && pageVisible && tab === 'dash' && win.isOpen && !win.isMinimized;

  // The drive: 10 steps a second; each step polls one PID round-robin, as the firmware would.
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => {
      const c = car.current;
      for (const kind of stepCar(c)) {
        const g = kind === 'harsh-brake' ? Math.abs(c.ax) / 9.81 : Math.abs(c.ay) / 9.81;
        alerts.current = [...alerts.current, { id: Date.now() + Math.random(), kind, at: clock(), g }].slice(-10);
        spider(kind, 'surprised');
      }
      const key = POLL_ORDER[poll.current % POLL_ORDER.length];
      poll.current += 1;
      const value = { speed: c.speed, rpm: c.rpm, coolant: c.coolant, battery: c.battery }[key];
      const reply = encodeReply(key, value);
      replies.current[key] = reply;
      pushLog(`> ${PIDS[key].request.replace(/ /g, '')}`, reply);
      tick((n) => n + 1);
    }, DT * 1000);
    return () => clearInterval(id);
  }, [live, spider, pushLog]);

  const c = car.current;
  const connected = link === 'connected';
  // Every number shown is decoded from the last reply, the way the ESP32-S3 sees it.
  const read = (key: PidKey) => {
    const r = connected ? replies.current[key] : undefined;
    return r ? decodeReply(key, r) : null;
  };
  const speed = read('speed');
  const rpm = read('rpm');
  const coolant = read('coolant');
  const battery = read('battery');
  const shownReply = (key: PidKey) => (connected ? replies.current[key] ?? null : s.noReply);
  const fmt = (v: number | null, digits = 0) => (v === null ? '--' : v.toFixed(digits));
  const animate = !reduceMotion;

  const onEvent = (e: CarEvent) => {
    playClick();
    car.current.pending = e;
    tick((n) => n + 1);
  };
  const toggleLink = () => {
    playClick();
    if (link === 'disconnected') setLink('connecting');
    else {
      setLink('disconnected');
      pushLog('BLE: disconnected');
    }
  };

  const tabBtn = (id: CarTab) => (
    <button
      key={id}
      type="button"
      onClick={() => {
        playClick();
        setTab(id);
      }}
      className={`tap px-3 py-1.5 border-t-2 border-x-2 border-slate rounded-t text-xs ${px} ${
        tab === id ? 'bg-panel text-text font-bold -mb-[2px] border-b-0 border-spidey' : 'bg-panel2 text-lavender hover:text-text'
      }`}
      aria-pressed={tab === id}
    >
      {s.tabs[id]}
    </button>
  );

  const linkText = link === 'connected' ? s.connected : link === 'connecting' ? s.connecting : s.disconnected;
  const linkColor = link === 'connected' ? 'text-green' : link === 'connecting' ? 'text-yellow' : 'text-red';

  return (
    <Window id="car">
      <div className="flex flex-col gap-3 font-body text-textDim select-none" dir={dir}>
        {/* Header strip */}
        <div className="win9x-box-recessed bg-panel2 p-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <span className="font-mono text-text" dir="ltr">
            {s.device}
          </span>
          <span className="text-lavender">
            {s.link}:{' '}
            <span className={`font-bold ${linkColor}`} role="status">
              {linkText}
            </span>
          </span>
          <span className={`ms-auto bg-yellow/15 text-text px-2 py-1 border-2 border-yellow ${px} text-[10px] leading-tight`} role="note">
            <span className="text-yellow" aria-hidden>
              ⚠
            </span>{' '}
            {s.badge}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1 border-b-2 border-slate">{TABS.map(tabBtn)}</div>

        {tab === 'dash' && (
          <div className="flex flex-col gap-3">
            {link === 'disconnected' && (
              <div className="win9x-box-recessed bg-panel2 border border-dashed border-red p-2 flex flex-wrap items-center gap-2" role="alert">
                <span className="text-xs text-text">{s.offline}</span>
                <button type="button" onClick={toggleLink} className={`win9x-button tap px-3 py-1 text-[10px] ${px}`}>
                  {s.reconnect}
                </button>
              </div>
            )}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2" aria-busy={link === 'connecting'}>
              <PidTile label={s.pid.speed} value={fmt(speed)} unit="km/h" request={PIDS.speed.request} reply={shownReply('speed')} formula={`A = ${fmt(speed)}`} requestLabel={s.request} replyLabel={s.reply}>
                <ArcGauge value={speed} max={160} step={40} animate={animate} />
              </PidTile>
              <PidTile
                label={s.pid.rpm}
                value={fmt(rpm)}
                unit="rpm"
                request={PIDS.rpm.request}
                reply={shownReply('rpm')}
                formula={PIDS.rpm.formula}
                requestLabel={s.request}
                replyLabel={s.reply}
                extra={
                  <span className="ms-2 text-xs text-lavender" dir={dir}>
                    {s.gear} {connected ? (c.gear === 0 ? s.neutral : c.gear) : '-'}
                  </span>
                }
              >
                <ArcGauge value={rpm} max={7000} step={1000} labelDiv={1000} redFrom={5500} animate={animate} />
              </PidTile>
              <PidTile label={s.pid.coolant} value={fmt(coolant)} unit="°C" request={PIDS.coolant.request} reply={shownReply('coolant')} formula={PIDS.coolant.formula} requestLabel={s.request} replyLabel={s.reply}>
                <BarGauge value={coolant} min={40} max={120} okFrom={80} okTo={100} marks={[40, 80, 120]} animate={animate} />
              </PidTile>
              <PidTile label={s.pid.battery} value={fmt(battery, 1)} unit="V" request={PIDS.battery.request} reply={shownReply('battery')} formula={PIDS.battery.formula} requestLabel={s.request} replyLabel={s.reply}>
                <BarGauge value={battery} min={11} max={15} okFrom={13.5} okTo={14.7} marks={[11, 13, 15]} animate={animate} />
              </PidTile>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <ImuPanel
                s={s}
                ax={connected ? c.ax : 0}
                ay={connected ? c.ay : 0}
                pending={c.pending}
                disabled={!connected}
                alerts={alerts.current}
                onEvent={onEvent}
                animate={animate}
                px={px}
              />
              <section className="win9x-box-recessed bg-panel border border-slate/40 flex flex-col min-w-0" aria-label={s.log}>
                <div className="flex items-center justify-between gap-2 px-2 py-1 border-b border-slate/30">
                  <h3 className="text-[11px] text-lavender font-bold">{s.log}</h3>
                  <div className="flex items-center gap-1.5">
                    {!running && <span className={`${px} text-[10px] text-yellow`}>{s.paused}</span>}
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setRunning((r) => !r);
                      }}
                      disabled={!connected}
                      className={`win9x-button tap px-2 py-0.5 text-[10px] ${px} disabled:opacity-60`}
                    >
                      {running ? s.pause : s.resume}
                    </button>
                    <button type="button" onClick={toggleLink} disabled={link === 'connecting'} className={`win9x-button tap px-2 py-0.5 text-[10px] ${px} disabled:opacity-60`}>
                      {link === 'disconnected' ? s.reconnect : s.disconnect}
                    </button>
                  </div>
                </div>
                <div dir="ltr" className="px-2 py-1 font-mono text-[11px] leading-snug text-green min-h-[9.5em] select-text" aria-live="off">
                  {log.current.map((line, i) => (
                    <div key={`${i}-${line}`} className={`truncate ${line.startsWith('>') ? 'text-lavender' : ''}`}>
                      {line}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}

        {tab === 'codes' && (
          <FaultCodes
            s={s}
            lang={lang}
            connected={link !== 'disconnected'}
            px={px}
            onReconnect={toggleLink}
            onCleared={() => spider('cleared', 'celebrating')}
            onClick={playClick}
          />
        )}

        {tab === 'how' && <HowItWorks s={s} />}
      </div>
    </Window>
  );
};
