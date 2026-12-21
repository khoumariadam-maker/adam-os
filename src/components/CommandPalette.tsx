'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { AnimatePresence, m as motion } from 'framer-motion';
import { useWindowManager } from '@/context/WindowManagerContext';
import { useLanguage } from '@/context/LanguageContext';
import { useSound } from '@/context/SoundContext';
import { useMascot, WALLPAPERS } from '@/context/MascotContext';
import { useSettings } from '@/context/SettingsContext';
import { APPS, appTitle } from '@/lib/apps';
import type { IconName } from '@/lib/pixel-icons';
import { PROFILE } from '@/lib/profile';
import { asset } from '@/lib/asset';
import { PROJECTS } from '@/lib/content/projects';
import { selectItem } from '@/lib/deep-link';
import { startTour } from '@/lib/tour';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReboot?: () => void;
  onShutdown: () => void;
}

interface Command {
  id: string;
  label: string;
  hint: string;
  glyph: IconName;
  section: 'apps' | 'actions';
  keywords: string;
  run: () => void;
  // Only listed once the visitor types something (keeps the default list short).
  searchOnly?: boolean;
}

const navigate = (href: string, newTab = false) => {
  if (newTab) window.open(href, '_blank', 'noopener,noreferrer');
  else window.location.href = href;
};

// Action labels in both languages. Each command's search keywords include both, so typing
// in either language finds it.
const UI = {
  en: {
    cvEn: 'Download résumé (English PDF)', cvAr: 'Download résumé (Arabic PDF)', cvWeb: 'Open plain web résumé',
    email: 'Email', github: 'Open GitHub profile', toArabic: 'Switch to Arabic (العربية)', toEnglish: 'Switch to English',
    soundOn: 'Turn sound on', soundOff: 'Turn sound off',
    themeDark: 'Theme: Spider Night (dark)', themeClassic: 'Theme: Windows 98 (classic)',
    pet: 'Pet Pixel Spider', trick: 'Make Pixel Spider do a trick', web: 'Pixel Spider: shoot a web', dance: 'Make Pixel Spider dance',
    flip: 'Pixel Spider: backflip', skate: 'Pixel Spider: skateboard', hang: 'Pixel Spider: hang upside down', follow: 'Pixel Spider: follow my cursor (on/off)',
    daily: 'Router: board of the day', challenges: 'Breadboard: challenges',
    hideSpider: 'Hide Pixel Spider', showSpider: 'Show Pixel Spider', desktop: 'Show desktop (minimize all)',
    wallpaper: 'Wallpaper', reboot: 'Restart Adam OS (replay boot)', shutdown: 'Shut down',
    title: 'Run…', dialog: 'Search apps and actions', project: 'Project', tour: 'Take the tour',
    hint: { portfolio: 'portfolio', tools: 'tools', games: 'games', language: 'language', audio: 'audio', theme: 'theme', mascot: 'mascot', windows: 'windows', wallpaper: 'wallpaper', system: 'system' },
  },
  ar: {
    cvEn: 'تحميل السيرة الذاتية (PDF بالإنجليزية)', cvAr: 'تحميل السيرة الذاتية (PDF بالعربية)', cvWeb: 'فتح السيرة الذاتية البسيطة على الويب',
    email: 'راسل', github: 'فتح حساب GitHub', toArabic: 'التبديل إلى العربية', toEnglish: 'التبديل إلى الإنجليزية (English)',
    soundOn: 'تشغيل الصوت', soundOff: 'كتم الصوت',
    themeDark: 'المظهر: ليلة العنكبوت (داكن)', themeClassic: 'المظهر: Windows 98 (كلاسيكي)',
    pet: 'داعب العنكبوت', trick: 'اطلب من العنكبوت حركة', web: 'العنكبوت: أطلق شبكة', dance: 'اجعل العنكبوت يرقص',
    flip: 'العنكبوت: شقلبة خلفية', skate: 'العنكبوت: تزلّج باللوح', hang: 'العنكبوت: تعلّق مقلوبًا', follow: 'العنكبوت: اتبع المؤشر (تشغيل/إيقاف)',
    daily: 'الموصّل: لوحة اليوم', challenges: 'لوحة التجارب: التحديات',
    hideSpider: 'إخفاء العنكبوت', showSpider: 'إظهار العنكبوت', desktop: 'إظهار سطح المكتب (تصغير الكل)',
    wallpaper: 'الخلفية', reboot: 'إعادة تشغيل نظام آدم (إعادة الإقلاع)', shutdown: 'إيقاف التشغيل',
    title: 'تشغيل…', dialog: 'البحث في التطبيقات والأوامر', project: 'مشروع', tour: 'جولة تعريفية',
    hint: { portfolio: 'أعمال', tools: 'أدوات', games: 'ألعاب', language: 'اللغة', audio: 'الصوت', theme: 'المظهر', mascot: 'العنكبوت', windows: 'النوافذ', wallpaper: 'الخلفية', system: 'النظام' },
  },
} as const;

// Ctrl/⌘+K launcher: fuzzy-ish search over every app and quick action.
export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onOpenChange, onReboot, onShutdown }) => {
  const { openWindow, minimizeAll } = useWindowManager();
  const { t, toggleLanguage, lang } = useLanguage();
  const ui = UI[lang];
  const { toggleSound, isMuted, playClick, playWindowOpen } = useSound();
  const { changeWallpaper, sendCommand } = useMascot();
  const { settings, updateSettings } = useSettings();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  // Focus the input on open; on close, give focus back to where it was unless a command moved it.
  const openerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (open) {
      openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setQuery('');
      setCursor(0);
      requestAnimationFrame(() => inputRef.current?.focus());
      return;
    }
    const opener = openerRef.current;
    openerRef.current = null;
    if (!opener) return;
    const id = requestAnimationFrame(() => {
      const lost = !document.activeElement || document.activeElement === document.body;
      if (lost && opener.isConnected) opener.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [open]);

  const commands = useMemo<Command[]>(() => {
    const apps: Command[] = APPS.map((app) => ({
      id: `app-${app.id}`,
      label: appTitle(app.id, lang),
      hint: ui.hint[app.group],
      glyph: app.glyph,
      section: 'apps',
      keywords: `${app.id} ${app.title} ${app.titleAr} ${app.keywords}`,
      run: () => {
        playWindowOpen();
        openWindow(app.id);
      },
    }));
    // Every case study, so typing "race" or "irrigation" jumps straight to it (same path as a deep link).
    const projects: Command[] = PROJECTS.map((p) => ({
      id: `project-${p.id}`,
      label: `${ui.project}: ${p.title[lang]}`,
      hint: ui.hint.portfolio,
      glyph: p.icon,
      section: 'apps',
      searchOnly: true,
      keywords: `${p.id} ${p.title.en} ${p.title.ar} ${p.kind.en} ${p.kind.ar} ${p.stack.join(' ')} project case study مشروع`,
      run: () => {
        playWindowOpen();
        openWindow('projects');
        selectItem('projects', p.id);
      },
    }));
    const actions: Command[] = [
      { id: 'cv-en', label: ui.cvEn, hint: 'PDF', glyph: 'download' as IconName, keywords: `cv resume pdf english download ${UI.en.cvEn} ${UI.ar.cvEn}`, run: () => navigate(asset(PROFILE.resumes.en.path), true) },
      { id: 'cv-ar', label: ui.cvAr, hint: 'PDF', glyph: 'download' as IconName, keywords: `cv resume pdf arabic download عربي ${UI.en.cvAr} ${UI.ar.cvAr}`, run: () => navigate(asset(PROFILE.resumes.ar.path), true) },
      { id: 'cv-web', label: ui.cvWeb, hint: '/resume', glyph: 'resume' as IconName, keywords: `cv resume plain recruiter html ${UI.en.cvWeb} ${UI.ar.cvWeb}`, run: () => navigate(asset('/resume/')) },
      { id: 'email', label: `${ui.email} ${PROFILE.email}`, hint: 'mailto', glyph: 'mail' as IconName, keywords: 'email contact mail hire بريد تواصل', run: () => navigate(`mailto:${PROFILE.email}`) },
      ...(PROFILE.github
        ? [{ id: 'github', label: ui.github, hint: 'github.com', glyph: 'github' as IconName, keywords: 'github code repos source', run: () => navigate(PROFILE.github, true) }]
        : []),
      { id: 'lang', label: lang === 'en' ? ui.toArabic : ui.toEnglish, hint: ui.hint.language, glyph: 'language' as IconName, keywords: 'language arabic english rtl translate لغة عربية إنجليزية', run: toggleLanguage },
      { id: 'sound', label: isMuted ? ui.soundOn : ui.soundOff, hint: ui.hint.audio, glyph: (isMuted ? 'sound-on' : 'sound-off') as IconName, keywords: 'sound audio mute volume صوت', run: toggleSound },
      {
        id: 'theme',
        label: settings.theme === 'classic' ? ui.themeDark : ui.themeClassic,
        hint: ui.hint.theme,
        glyph: 'paint' as IconName,
        keywords: 'theme classic dark light win98 grey gray silver appearance مظهر',
        run: () => updateSettings({ theme: settings.theme === 'classic' ? 'dark' : 'classic' }),
      },
      { id: 'tour', label: ui.tour, hint: ui.hint.system, glyph: 'spider' as IconName, keywords: `tour guide help intro walkthrough new ${UI.ar.tour}`, run: startTour },
      { id: 'spider-pet', label: ui.pet, hint: ui.hint.mascot, glyph: 'star' as IconName, keywords: `pet spider mascot love ${UI.ar.pet}`, run: () => sendCommand('pet') },
      { id: 'spider-trick', label: ui.trick, hint: ui.hint.mascot, glyph: 'trophy' as IconName, keywords: `spider mascot trick kick sneeze stretch ${UI.ar.trick}`, run: () => sendCommand('trick') },
      { id: 'spider-web', label: ui.web, hint: ui.hint.mascot, glyph: 'send' as IconName, keywords: `spider mascot web shoot thwip ${UI.ar.web}`, run: () => sendCommand('web') },
      { id: 'spider-dance', label: ui.dance, hint: ui.hint.mascot, glyph: 'jukebox' as IconName, keywords: `dance spider mascot party music ${UI.ar.dance}`, run: () => sendCommand('dance') },
      ...(['flip', 'skate', 'hang', 'follow'] as const).map((c) => ({
        id: `spider-${c}`, label: ui[c], hint: ui.hint.mascot, glyph: 'spider' as IconName, searchOnly: true,
        keywords: `spider mascot emote ${c} ${UI.en[c]} ${UI.ar[c]}`, run: () => sendCommand(c),
      })),
      {
        id: 'router-daily', label: ui.daily, hint: ui.hint.games, glyph: 'router' as IconName, searchOnly: true,
        keywords: `daily puzzle game ${UI.en.daily} ${UI.ar.daily}`,
        run: () => { openWindow('router'); selectItem('router', 'daily'); },
      },
      {
        id: 'bb-challenges', label: ui.challenges, hint: ui.hint.portfolio, glyph: 'breadboard' as IconName, searchOnly: true,
        keywords: `circuit challenge puzzle game ${UI.en.challenges} ${UI.ar.challenges}`,
        run: () => { openWindow('breadboard'); selectItem('breadboard', 'challenges'); },
      },
      {
        id: 'spider-toggle',
        label: settings.mascot ? ui.hideSpider : ui.showSpider,
        hint: ui.hint.mascot,
        glyph: 'spider' as IconName,
        keywords: 'spider mascot hide show toggle عنكبوت',
        run: () => updateSettings({ mascot: !settings.mascot }),
      },
      { id: 'desktop', label: ui.desktop, hint: ui.hint.windows, glyph: 'desktop' as IconName, keywords: `show desktop minimize all clear ${UI.ar.desktop}`, run: minimizeAll },
      ...WALLPAPERS.map((w) => ({
        id: `wp-${w}`,
        label: `${ui.wallpaper}: ${w.replace('-', ' ')}`,
        hint: ui.hint.wallpaper,
        glyph: 'image' as IconName,
        keywords: `wallpaper background theme ${w} خلفية`,
        run: () => changeWallpaper(w),
      })),
      { id: 'reboot', label: ui.reboot, hint: ui.hint.system, glyph: 'restart' as IconName, keywords: `reboot restart boot ${UI.ar.reboot}`, run: () => onReboot?.() },
      { id: 'shutdown', label: ui.shutdown, hint: ui.hint.system, glyph: 'power' as IconName, keywords: `shutdown power off ${UI.ar.shutdown}`, run: onShutdown },
    ].map((c) => ({ ...c, section: 'actions' as const }));
    return [...apps, ...projects, ...actions];
  }, [ui, openWindow, minimizeAll, toggleLanguage, toggleSound, isMuted, lang, changeWallpaper, onReboot, onShutdown, playWindowOpen, settings.theme, settings.mascot, updateSettings, sendCommand]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands.filter((c) => !c.searchOnly);
    const terms = q.split(/\s+/);
    return commands
      .map((c) => {
        const hay = `${c.label} ${c.keywords}`.toLowerCase();
        if (!terms.every((term) => hay.includes(term))) return null;
        const score = c.label.toLowerCase().startsWith(q) ? 0 : c.label.toLowerCase().includes(q) ? 1 : 2;
        return { c, score };
      })
      .filter((x): x is { c: Command; score: number } => x !== null)
      .sort((a, b) => a.score - b.score)
      .map((x) => x.c);
  }, [commands, query]);

  useEffect(() => setCursor(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${cursor}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  const runCommand = (cmd: Command | undefined) => {
    if (!cmd) return;
    playClick();
    onOpenChange(false);
    cmd.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(results.length - 1, c + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(results[cursor]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onOpenChange(false);
    } else if (e.key === 'Tab') {
      // The input is the dialog's only tab stop (results are picked with the arrows), so Tab stays here.
      e.preventDefault();
    }
  };

  let lastSection: Command['section'] | null = null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-overlay-open="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="fixed inset-0 z-[1000] bg-black/50 flex items-start justify-center pt-[12vh] px-4"
          onPointerDown={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget) onOpenChange(false);
          }}
        >
          <motion.div
            initial={{ y: -12, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -12, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            role="dialog"
            aria-modal="true"
            aria-label={ui.dialog}
            className="w-full max-w-lg win9x-box-raised window-active-shadow"
          >
            <div className="title-bar-active px-2 py-1 font-pixel text-[11px] flex justify-between">
              <span>{ui.title}</span>
              <span className="opacity-75">Esc</span>
            </div>
            <div className="p-2 border-b-2 border-slate/40 bg-panel">
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={t.palette.placeholder}
                aria-label={t.palette.placeholder}
                aria-controls="palette-results"
                aria-activedescendant={results[cursor] ? `palette-${results[cursor].id}` : undefined}
                autoComplete="off"
                spellCheck={false}
                className="w-full win9x-box-recessed bg-base px-3 py-2 font-mono text-sm text-text placeholder:text-lavender outline-none focus:!border-spidey"
              />
            </div>
            <ul id="palette-results" ref={listRef} role="listbox" className="max-h-[50vh] overflow-y-auto p-1 bg-panel">
              {results.length === 0 && <li className="px-3 py-4 text-xs text-lavender text-center">{t.palette.empty}</li>}
              {results.map((cmd, i) => {
                const header = cmd.section !== lastSection && !query;
                lastSection = cmd.section;
                return (
                  <React.Fragment key={cmd.id}>
                    {header && (
                      <li role="presentation" className="px-2 pt-2 pb-1 font-pixel text-[10px] uppercase tracking-widest text-lavender">
                        {cmd.section === 'apps' ? t.palette.apps : t.palette.actions}
                      </li>
                    )}
                    <li
                      id={`palette-${cmd.id}`}
                      role="option"
                      aria-selected={i === cursor}
                      data-index={i}
                      onPointerMove={() => setCursor(i)}
                      onClick={() => runCommand(cmd)}
                      className={`flex items-center gap-3 px-2 py-1.5 cursor-pointer text-sm ${
                        i === cursor ? 'bg-spidey text-onAccent' : 'text-textDim'
                      }`}
                    >
                      <span className="w-6 flex justify-center shrink-0">
                        <PixelIcon name={cmd.glyph} />
                      </span>
                      <span className="flex-1 truncate">{cmd.label}</span>
                      <span className={`font-mono text-[10px] ${i === cursor ? 'text-onAccent/75' : 'text-lavender'}`}>{cmd.hint}</span>
                    </li>
                  </React.Fragment>
                );
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
