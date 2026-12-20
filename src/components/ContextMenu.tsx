'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { useWindowManager } from '@/context/WindowManagerContext';
import { useMascot, WALLPAPERS } from '@/context/MascotContext';
import { useLanguage } from '@/context/LanguageContext';
import { useSound } from '@/context/SoundContext';
import { APPS, WindowId, appTitle } from '@/lib/apps';

interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onOpenPalette: () => void;
}

const UI = {
  en: { menu: 'Desktop menu', programs: 'Open program', wallpaper: 'Wallpaper', search: 'Search…', desktop: 'Show desktop', language: 'Language', langValue: 'EN → AR', sound: 'Sound', on: 'on', off: 'off', properties: 'Properties…' },
  ar: { menu: 'قائمة سطح المكتب', programs: 'فتح برنامج', wallpaper: 'الخلفية', search: 'بحث…', desktop: 'إظهار سطح المكتب', language: 'اللغة', langValue: 'AR → EN', sound: 'الصوت', on: 'مفعّل', off: 'مكتوم', properties: 'الخصائص…' },
} as const;

type Submenu = 'programs' | 'wallpapers' | null;

const row = 'w-full flex items-center justify-between gap-3 px-3 py-1.5 text-start hover:bg-spidey hover:text-onAccent focus-visible:bg-spidey focus-visible:text-onAccent focus-visible:outline-none';

export const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, onClose, onOpenPalette }) => {
  const { openWindow, minimizeAll } = useWindowManager();
  const { changeWallpaper, activeWallpaper } = useMascot();
  const { lang, dir, toggleLanguage } = useLanguage();
  const { isMuted, toggleSound, playClick } = useSound();
  const ui = UI[lang];
  const [submenu, setSubmenu] = useState<Submenu>(null);
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: x, top: y });

  // Keep the menu fully on screen.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    setPos({ left: Math.min(x, window.innerWidth - width - 4), top: Math.min(y, window.innerHeight - height - 44) });
  }, [x, y]);

  // Keyboard users land on the first item.
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, []);

  const items = () => Array.from(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
  const focusSubmenu = (which: Exclude<Submenu, null>) =>
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>(`[data-submenu="${which}"] [role="menuitem"]`)?.focus());
  const focusTrigger = (which: Exclude<Submenu, null>) =>
    ref.current?.querySelector<HTMLElement>(`[data-trigger="${which}"]`)?.focus();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (submenu) {
        focusTrigger(submenu);
        setSubmenu(null);
      } else onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, submenu]);

  const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
      list[next]?.focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      list[e.key === 'Home' ? 0 : list.length - 1]?.focus();
    } else if (e.key === back && submenu) {
      e.preventDefault();
      focusTrigger(submenu);
      setSubmenu(null);
    }
  };

  const act = (fn: () => void) => () => {
    playClick();
    fn();
    onClose();
  };
  const openApp = (id: WindowId) => act(() => openWindow(id));

  const openSub = (which: Exclude<Submenu, null>, focus: boolean) => {
    setSubmenu(which);
    if (focus) focusSubmenu(which);
  };

  // Submenus open towards the reading direction and flip when there is no room.
  const roomAfter = dir === 'rtl' ? pos.left - 200 > 0 : pos.left + 224 + 200 < window.innerWidth;
  const subClass = `absolute top-0 ${roomAfter ? 'start-full ms-0.5' : 'end-full me-0.5'} w-48 win9x-box-raised window-active-shadow p-1`;

  const trigger = (which: Exclude<Submenu, null>, label: string) => (
    <button
      type="button"
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={submenu === which}
      data-trigger={which}
      onClick={() => (submenu === which ? setSubmenu(null) : openSub(which, false))}
      onKeyDown={(e) => {
        if (e.key === forward || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          openSub(which, true);
        }
      }}
      className={row}
    >
      <span>{label}</span>
      <span aria-hidden="true">{dir === 'rtl' ? '◂' : '▸'}</span>
    </button>
  );

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={ui.menu}
      onKeyDown={onMenuKeyDown}
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      style={pos}
      className="fixed z-[950] w-56 win9x-box-raised window-active-shadow p-1 font-pixel text-[11px] text-text select-none"
    >
      <div className="relative" onPointerEnter={(e) => e.pointerType === 'mouse' && setSubmenu('programs')}>
        {trigger('programs', ui.programs)}
        {submenu === 'programs' && (
          <div role="menu" aria-label={ui.programs} data-submenu="programs" className={subClass}>
            {APPS.map((app) => (
              <button key={app.id} role="menuitem" onClick={openApp(app.id)} className={row}>
                {appTitle(app.id, lang)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="relative" onPointerEnter={(e) => e.pointerType === 'mouse' && setSubmenu('wallpapers')}>
        {trigger('wallpapers', ui.wallpaper)}
        {submenu === 'wallpapers' && (
          <div role="menu" aria-label={ui.wallpaper} data-submenu="wallpapers" className={subClass}>
            {WALLPAPERS.map((w) => (
              <button key={w} role="menuitemradio" aria-checked={activeWallpaper === w} onClick={act(() => changeWallpaper(w))} className={row}>
                <span className="capitalize">{w.replace('-', ' ')}</span>
                {activeWallpaper === w && <PixelIcon name="check" />}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="my-1 border-t border-slate/40" onPointerEnter={() => setSubmenu(null)} />
      <div onPointerEnter={(e) => e.pointerType === 'mouse' && setSubmenu(null)}>
        <button role="menuitem" onClick={act(onOpenPalette)} className={row}>
          <span>{ui.search}</span>
          <span className="text-lavender text-[10px]">Ctrl+K</span>
        </button>
        <button role="menuitem" onClick={act(minimizeAll)} className={row}>
          {ui.desktop}
        </button>
        <button role="menuitem" onClick={act(toggleLanguage)} className={row}>
          <span>{ui.language}</span>
          <span className="text-lavender" dir="ltr">{ui.langValue}</span>
        </button>
        <button role="menuitem" onClick={act(toggleSound)} className={row}>
          <span>{ui.sound}</span>
          <span className="text-lavender">{isMuted ? ui.off : ui.on}</span>
        </button>
        <div className="my-1 border-t border-slate/40" />
        <button role="menuitem" onClick={openApp('controlpanel')} className={row}>
          {ui.properties}
        </button>
      </div>
    </div>
  );
};
