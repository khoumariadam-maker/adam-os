'use client';

// First-visit tour. The spider offers it once; five stops (About, Projects, Car, Lab, the Hiring card),
// each with a highlight ring and a small non-modal card. Esc or Skip ends it. Restart: Ctrl+K or `tour`.
// Layer: z-[920], above the spider (750) and toasts (900), below menus (950) and the palette (1000).

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { useMascot } from '@/context/MascotContext';
import { useSound } from '@/context/SoundContext';
import { useWindowManager } from '@/context/WindowManagerContext';
import { useIsMobile } from '@/lib/hooks/useIsMobile';
import { openedFromLink } from '@/lib/deep-link';
import { markTourSeen, onStartTour, tourSeen } from '@/lib/tour';

type StepKey = 'about' | 'projects' | 'car' | 'lab' | 'hire';
const STEPS: Array<{ key: StepKey; selector: string }> = [
  { key: 'about', selector: '[data-icon-id="about"]' },
  { key: 'projects', selector: '[data-icon-id="projects"]' },
  { key: 'car', selector: '[data-icon-id="car"]' },
  { key: 'lab', selector: '[data-icon-id="lab"]' },
  { key: 'hire', selector: '[data-tour="hire"]' },
];
const OFFER_DELAY_MS = 2500;

const TEXT = {
  en: {
    offerTitle: 'New here?',
    offer: 'Let the spider show you around: five stops, about 20 seconds. Skip any time.',
    start: 'Show me',
    noThanks: 'No thanks',
    back: 'Back',
    next: 'Next',
    done: 'Done',
    skip: 'Skip tour',
    step: (i: number, n: number) => `Step ${i} of ${n}`,
    title: { about: 'About.exe', projects: 'Projects.exe', car: 'Car.exe', lab: 'Lab.exe + Breadboard.exe', hire: 'Hiring?' } as Record<StepKey, string>,
    body: {
      about: 'Start here: who I am, what I study and what I build.',
      projects: 'Case studies: a smart irrigation system, robot-car races, a self-hosted Raspberry Pi lab and more.',
      car: 'My final-year project, simulated: live OBD-II gauges, IMU alerts and a fault-code reader.',
      lab: 'Lab.exe simulates my ESP32 irrigation system. Breadboard.exe lets you wire a circuit in 3D.',
      hire: 'The résumé PDF, the web CV and my email, one click away at all times.',
    } as Record<StepKey, string>,
  },
  ar: {
    offerTitle: 'جديد هنا؟',
    offer: 'دع العنكبوت يعرّفك بالمكان: خمس محطات في نحو 20 ثانية. يمكنك التخطي في أي وقت.',
    start: 'أرني',
    noThanks: 'لا شكرًا',
    back: 'السابق',
    next: 'التالي',
    done: 'تم',
    skip: 'تخطَّ الجولة',
    step: (i: number, n: number) => `الخطوة ${i} من ${n}`,
    title: { about: 'نبذة.exe', projects: 'المشاريع.exe', car: 'السيارة.exe', lab: 'المختبر.exe و لوحة التجارب.exe', hire: 'توظيف؟' } as Record<StepKey, string>,
    body: {
      about: 'ابدأ من هنا: من أنا، ماذا أدرس وماذا أبني.',
      projects: 'دراسات حالة: نظام ري ذكي، سباقات سيارات روبوتية، مختبر Raspberry Pi مستضاف ذاتيًا والمزيد.',
      car: 'مشروع تخرجي في محاكاة: عدادات OBD-II حية، تنبيهات IMU وقارئ رموز الأعطال.',
      lab: 'المختبر.exe يحاكي نظام الري بـ ESP32، ولوحة التجارب.exe تتيح لك توصيل دارة ثلاثية الأبعاد.',
      hire: 'السيرة الذاتية PDF والسيرة على الويب وبريدي، على بُعد نقرة دائمًا.',
    } as Record<StepKey, string>,
  },
};

type Phase = 'off' | 'offer' | number;
type Box = { left: number; top: number; width: number; height: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const Tour: React.FC = () => {
  const { lang } = useLanguage();
  const t = TEXT[lang];
  const { sendCommand, setSpeechText } = useMascot();
  const { playClick } = useSound();
  const isMobile = useIsMobile();
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('off');
  const fighting = useWindowManager().activeWindowId === 'fight';
  const [ring, setRing] = useState<Box | null>(null);
  const [card, setCard] = useState<{ left: number; top: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const titleId = 'tour-title';

  const end = useCallback(() => {
    markTourSeen();
    setPhase('off');
    setRing(null);
    sendCommand('home');
  }, [sendCommand]);

  // Offer it once, after the desktop settles; not to someone who came in through a shared link.
  useEffect(() => {
    if (tourSeen()) return;
    const id = setInterval(() => {
      if (openedFromLink() || tourSeen()) return clearInterval(id);
      // On a phone the sound prompt sits where the card would go: wait for it.
      if (document.querySelector('[data-sound-toast]') && window.innerWidth < 768) return;
      clearInterval(id);
      setSpeechText(undefined);
      setPhase((p) => (p === 'off' ? 'offer' : p));
    }, OFFER_DELAY_MS);
    return () => clearInterval(id);
  }, [setSpeechText]);

  useEffect(() => onStartTour(() => setPhase(0)), []);

  const step = typeof phase === 'number' ? STEPS[phase] : null;

  // Measure the target and place the ring; the spider walks over to it.
  const measure = useCallback(() => {
    if (!step) return;
    const el = document.querySelector<HTMLElement>(step.selector);
    if (!el) return setRing(null);
    const r = el.getBoundingClientRect();
    setRing({ left: r.left - 4, top: r.top - 4, width: r.width + 8, height: r.height + 8 });
  }, [step]);

  useEffect(() => {
    if (!step) return;
    const el = document.querySelector<HTMLElement>(step.selector);
    el?.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    measure();
    if (el) {
      const r = el.getBoundingClientRect();
      sendCommand('goto', r.left + r.width / 2);
    }
    nextRef.current?.focus({ preventScroll: true });
    const id = setTimeout(measure, 400); // after any smooth scroll
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      clearTimeout(id);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [step, measure, sendCommand, reduceMotion]);

  // Card beside the target on a desktop, above or below it on a phone; always on screen.
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el || !ring) return setCard(null);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const gap = 12;
    if (vw < 768) {
      const below = ring.top + ring.height + gap;
      const top = below + h <= vh - 64 ? below : ring.top - gap - h;
      setCard({ left: (vw - w) / 2, top: clamp(top, 8, vh - h - 64) });
      return;
    }
    const rtl = document.documentElement.dir === 'rtl';
    const after = rtl ? ring.left - gap - w : ring.left + ring.width + gap;
    const before = rtl ? ring.left + ring.width + gap : ring.left - gap - w;
    const fitsAfter = after >= 8 && after + w <= vw - 8;
    setCard({ left: clamp(fitsAfter ? after : before, 8, vw - w - 8), top: clamp(ring.top, 8, vh - h - 48) });
  }, [ring, lang]);

  // Esc ends it (before a window's own Esc handler gets the key).
  useEffect(() => {
    if (phase === 'off') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const a = document.activeElement;
      if (a && a !== document.body && !cardRef.current?.contains(a)) return;
      e.preventDefault();
      end();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [phase, end]);

  if (phase === 'off') return null;

  const btn = `win9x-button tap px-3 py-1 text-xs md:text-[10px] ${lang === 'ar' ? 'font-body' : 'font-pixel'}`;
  const go = (p: Phase) => {
    playClick();
    setPhase(p);
  };

  // It would lie on the arena. The offer waits until he is done.
  if (phase === 'offer' && fighting) return null;
  if (phase === 'offer') {
    return (
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        className={`fixed z-[920] win9x-box-raised window-active-shadow bg-panel2 !border-spidey p-3 flex flex-col gap-2 ${
          isMobile ? 'inset-x-3 bottom-[72px]' : 'bottom-[200px] end-4 w-72'
        }`}
      >
        <h2 id={titleId} className="font-pixel text-xs text-text">
          {t.offerTitle}
        </h2>
        <p className="text-xs text-textDim leading-relaxed">{t.offer}</p>
        <div className="flex gap-2 justify-end">
          <button type="button" className={btn} onClick={end}>
            {t.noThanks}
          </button>
          <button type="button" className={`${btn} win9x-button-spidey`} onClick={() => go(0)}>
            {t.start}
          </button>
        </div>
      </div>
    );
  }

  const i = phase;
  const last = i === STEPS.length - 1;
  const key = STEPS[i].key;
  return (
    <>
      {ring && (
        <div
          aria-hidden
          className="fixed z-[920] pointer-events-none border-2 border-yellow outline outline-2 outline-offset-2 outline-base"
          style={{
            ...ring,
            boxShadow: '0 0 0 9999px rgb(0 0 0 / 0.35)',
            transition: reduceMotion ? 'none' : 'left 200ms ease-out, top 200ms ease-out, width 200ms ease-out, height 200ms ease-out',
          }}
        />
      )}
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        aria-describedby="tour-body"
        className="fixed z-[921] w-[min(300px,calc(100vw-24px))] win9x-box-raised window-active-shadow bg-panel2 !border-spidey p-3 flex flex-col gap-2"
        style={card ?? { left: -9999, top: 0 }}
      >
        <p className="font-pixel text-[10px] text-lavender" aria-live="polite">
          {t.step(i + 1, STEPS.length)}
        </p>
        <h2 id={titleId} className="font-pixel text-xs text-text">
          {t.title[key]}
        </h2>
        <p id="tour-body" className="text-xs text-textDim leading-relaxed">
          {t.body[key]}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="text-xs text-lavender underline hover:text-text tap me-auto" onClick={end}>
            {t.skip}
          </button>
          <button type="button" className={`${btn} disabled:opacity-50`} disabled={i === 0} onClick={() => go(i - 1)}>
            {t.back}
          </button>
          <button ref={nextRef} type="button" className={`${btn} win9x-button-spidey`} onClick={() => (last ? (playClick(), end()) : go(i + 1))}>
            {last ? t.done : t.next}
          </button>
        </div>
      </div>
    </>
  );
};
