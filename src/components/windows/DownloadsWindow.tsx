'use client';

import React, { useEffect, useRef, useState } from 'react';
import { m as motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Window } from '../Window';
import { PixelIcon } from '@/components/PixelIcon';
import { useLanguage } from '@/context/LanguageContext';
import { useSound } from '@/context/SoundContext';
import { useMascot } from '@/context/MascotContext';
import { useWindowManager } from '@/context/WindowManagerContext';
import { PROFILE } from '@/lib/profile';
import { asset } from '@/lib/asset';

interface DownloadsWindowProps {
  onTriggerTheater?: (file: 'en' | 'ar') => void;
}

type FileId = 'en' | 'ar';

// Theater step durations (ms) — spec: 3.2s total, must feel snappy
const STEP_PERK = 200; // Step 1: eyes widen
const STEP_WEBLINE = 300; // Step 2: web line draws
const STEP_SWING = 600; // Step 3: swing to file
const STEP_THROW = 400; // Step 4: file flies toward camera
const STEP_PROGRESS = 800; // Step 5: progress bar
const STEP_CELEBRATE = 500; // Step 7: celebration frame

type TheaterStep = 'idle' | 'perk' | 'webline' | 'swing' | 'throw' | 'progress' | 'celebrate' | 'done';

const UI = {
  en: {
    intro: 'Hit download. Pixel Spider handles the rest.',
    language: { en: 'English', ar: 'Arabic' },
    download: (l: string) => `Download the ${l} résumé (PDF)`,
    view: 'Open in browser',
    plain: 'Prefer a web page? Plain, printable résumé →',
    sayStart: 'Wait — I got this!',
    sayThrow: 'Thwip! Incoming!',
    sayDone: 'Got it! Check your downloads folder.',
  },
  ar: {
    intro: 'اضغط تحميل، والعنكبوت يتكفّل بالباقي.',
    language: { en: 'الإنجليزية', ar: 'العربية' },
    download: (l: string) => `تحميل السيرة الذاتية — ${l} (PDF)`,
    view: 'فتح في المتصفح',
    plain: 'تفضّل صفحة ويب؟ سيرة بسيطة قابلة للطباعة ←',
    sayStart: 'انتظر — سأتكفّل بهذا!',
    sayThrow: 'ثويب! الملف قادم!',
    sayDone: 'تم! تحقّق من مجلد التنزيلات.',
  },
} as const;

const formatSize = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

// Real file sizes from the static host (HEAD request), fetched only once the window is open.
const useFileSizes = (enabled: boolean): Partial<Record<FileId, string>> => {
  const [sizes, setSizes] = useState<Partial<Record<FileId, string>>>({});
  useEffect(() => {
    if (!enabled || Object.keys(sizes).length) return;
    let cancelled = false;
    (['en', 'ar'] as const).forEach((id) => {
      fetch(asset(PROFILE.resumes[id].path), { method: 'HEAD' })
        .then((r) => Number(r.headers.get('content-length')))
        .then((n) => {
          if (!cancelled && n > 0) setSizes((s) => ({ ...s, [id]: formatSize(n) }));
        })
        .catch(() => {
          /* size stays hidden */
        });
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, sizes]);
  return sizes;
};

const startDownload = (file: FileId) => {
  const a = document.createElement('a');
  a.href = asset(PROFILE.resumes[file].path);
  a.download = PROFILE.resumes[file].download;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

interface ResumeCardProps {
  file: FileId;
  title: string;
  size?: string;
  step: TheaterStep;
  active: boolean;
  disabled: boolean;
  onDownload: () => void;
}

const ResumeCard: React.FC<ResumeCardProps> = ({ file, title, size, step, active, disabled, onDownload }) => {
  const { lang, t } = useLanguage();
  const ui = UI[lang];
  const href = asset(PROFILE.resumes[file].path);
  return (
    <div className="win9x-box-recessed p-4 bg-panel2 flex flex-col justify-between items-start gap-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-panel flex items-center justify-center border border-slate p-1 relative overflow-visible">
          {/* File icon — flies toward camera in step 'throw' */}
          <AnimatePresence>
            {step === 'throw' && active && (
              <motion.div
                initial={{ scale: 1, opacity: 1 }}
                animate={{ scale: 4, opacity: 0, y: -60 }}
                exit={{ scale: 1, opacity: 0 }}
                transition={{ duration: STEP_THROW / 1000, ease: 'easeOut' }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none z-50"
              >
                <img src={asset('/icons/file-pdf.png')} alt="" className="w-8 h-8 pixel-art" />
              </motion.div>
            )}
          </AnimatePresence>
          <img src={asset('/icons/file-pdf.png')} alt="" className="w-8 h-8 pixel-art" />
        </div>
        <div className="min-w-0">
          <h3 className="font-pixel text-xs text-text mb-1">{title}</h3>
          {/* Web line from Pixel Spider to the file in step 'webline' */}
          <AnimatePresence>
            {(step === 'webline' || step === 'swing') && active && (
              <motion.div
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                exit={{ opacity: 0 }}
                style={{ originX: '100%' }}
                className="w-24 h-0.5 bg-spidey rounded-full"
                transition={{ duration: STEP_WEBLINE / 1000 }}
              />
            )}
          </AnimatePresence>
          {step === 'idle' && (
            <p className="font-mono text-[11px] text-textDim">
              PDF{size ? ` · ${size}` : ''} · {ui.language[file]}
            </p>
          )}
        </div>
      </div>

      <div className="w-full flex flex-col gap-2">
        <button
          onClick={onDownload}
          disabled={disabled}
          className="win9x-button win9x-button-spidey px-4 min-h-11 font-pixel text-xs text-text w-full flex items-center justify-center gap-2 hover:bg-spidey/80 disabled:opacity-50"
          aria-label={ui.download(ui.language[file])}
        >
          <PixelIcon name="download" />
          <span>{t.downloads.download_btn}</span>
        </button>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="self-center inline-flex items-center gap-1.5 min-h-11 px-2 font-mono text-[12px] text-lavender underline underline-offset-2 hover:text-text"
        >
          <PixelIcon name="link" /> {ui.view}
        </a>
      </div>
    </div>
  );
};

export const DownloadsWindow: React.FC<DownloadsWindowProps> = ({ onTriggerTheater }) => {
  const { t, lang } = useLanguage();
  const ui = UI[lang];
  const { playClick, playSwing, playDownloadFanfare } = useSound();
  const mascot = useMascot();
  const { windows } = useWindowManager();
  const reduceMotion = useReducedMotion();
  const sizes = useFileSizes(windows.downloads.isOpen);

  const [downloadingFile, setDownloadingFile] = useState<FileId | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [theaterStep, setTheaterStep] = useState<TheaterStep>('idle');
  const timers = useRef<number[]>([]);

  // Never leave theater timers running after the window goes away.
  useEffect(
    () => () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    },
    []
  );
  const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));

  const runTheater = (file: FileId) => {
    playClick();
    if (onTriggerTheater) onTriggerTheater(file);

    // Reduced motion: no theater, just the file.
    if (reduceMotion) {
      startDownload(file);
      playDownloadFanfare();
      mascot.setSpeechText(ui.sayDone);
      return;
    }

    setDownloadingFile(file);
    setProgress(0);
    setTheaterStep('perk');
    mascot.setFrame('loading');
    mascot.setSpeechText(ui.sayStart);

    let elapsed = STEP_PERK;
    at(elapsed, () => {
      setTheaterStep('webline');
      playSwing();
    });
    elapsed += STEP_WEBLINE;
    at(elapsed, () => {
      setTheaterStep('swing');
      mascot.setFrame('swinging');
    });
    elapsed += STEP_SWING;
    at(elapsed, () => {
      setTheaterStep('throw');
      mascot.setSpeechText(ui.sayThrow);
    });
    elapsed += STEP_THROW;
    at(elapsed, () => setTheaterStep('progress'));
    for (let i = 1; i <= 5; i++) at(elapsed + (STEP_PROGRESS / 5) * i, () => setProgress(i * 20));
    at(elapsed + STEP_PROGRESS + 100, () => startDownload(file));
    elapsed += STEP_PROGRESS;
    at(elapsed, () => {
      setTheaterStep('celebrate');
      playDownloadFanfare();
      mascot.setFrame('celebrating');
      mascot.setSpeechText(ui.sayDone);
    });
    elapsed += STEP_CELEBRATE;
    at(elapsed, () => {
      setTheaterStep('done');
      setDownloadingFile(null);
      setProgress(0);
    });
    at(elapsed + STEP_CELEBRATE, () => {
      setTheaterStep('idle');
      mascot.setFrame('idle');
      timers.current = [];
    });
  };

  const isRunning = theaterStep !== 'idle';

  return (
    <Window id="downloads">
      <div className="flex flex-col gap-5 font-body">
        <div>
          <h2 className="font-pixel text-xs text-lavender uppercase tracking-wider mb-1">{t.downloads.subtitle}</h2>
          <p className="text-xs text-textDim">{ui.intro}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(['en', 'ar'] as const).map((file) => (
            <ResumeCard
              key={file}
              file={file}
              title={file === 'en' ? t.downloads.cv_en : t.downloads.cv_ar}
              size={sizes[file]}
              step={theaterStep}
              active={downloadingFile === file}
              disabled={isRunning}
              onDownload={() => runTheater(file)}
            />
          ))}
        </div>

        {/* Windows 9x progress dialog — visible during step 'progress' */}
        <AnimatePresence>
          {theaterStep === 'progress' && downloadingFile && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.12 }}
              className="win9x-box-raised p-4 bg-panel2 border-2 border-slate flex flex-col gap-3"
            >
              <div className="flex justify-between items-center gap-2 font-pixel text-xs text-text">
                <span id="resume-progress-label" className="min-w-0 truncate">
                  {t.downloads.downloading} <bdi>{PROFILE.resumes[downloadingFile].download}</bdi>…
                </span>
                <span className="text-green font-mono">{progress}%</span>
              </div>
              <div
                className="w-full bg-base border border-slate p-1"
                role="progressbar"
                aria-labelledby="resume-progress-label"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <motion.div className="h-4 bg-green" initial={{ width: '0%' }} animate={{ width: `${progress}%` }} transition={{ duration: 0.15 }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Celebration banner — step 'celebrate' */}
        <AnimatePresence>
          {theaterStep === 'celebrate' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              role="status"
              className="win9x-box-raised p-3 bg-spidey/20 border-2 border-green text-center font-pixel text-xs text-green"
            >
              {t.downloads.complete} — {t.downloads.spider_speech}
            </motion.div>
          )}
        </AnimatePresence>

        <a href={asset('/resume/')} className="self-start font-mono text-[12px] text-lavender underline underline-offset-2 hover:text-text min-h-11 inline-flex items-center">
          {ui.plain}
        </a>
      </div>
    </Window>
  );
};
