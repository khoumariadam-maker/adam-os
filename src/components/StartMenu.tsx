'use client';

import React, { useEffect, useRef } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { useWindowManager } from '@/context/WindowManagerContext';
import { useLanguage } from '@/context/LanguageContext';
import { useSound } from '@/context/SoundContext';
import { APPS, AppGroup, WindowId, appTitle } from '@/lib/apps';
import { PROFILE } from '@/lib/profile';
import { asset } from '@/lib/asset';
import { formatUpdated, LAST_UPDATED } from '@/lib/last-updated';

interface StartMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onShutdown: () => void;
  onOpenPalette: () => void;
}

const itemClass =
  'w-full flex items-center gap-2.5 px-2.5 py-1.5 text-start hover:bg-spidey hover:text-onAccent focus-visible:bg-spidey focus-visible:text-onAccent focus-visible:outline-none';

export const StartMenu: React.FC<StartMenuProps> = ({ isOpen, onClose, onShutdown, onOpenPalette }) => {
  const { openWindow } = useWindowManager();
  const { t, lang } = useLanguage();
  const { playClick, playWindowOpen, playShutdown } = useSound();
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click / Escape, and focus the first item for keyboard users.
  useEffect(() => {
    if (!isOpen) return;
    menuRef.current?.querySelector<HTMLElement>('button, a')?.focus();
    const onPointer = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      if (!menuRef.current?.contains(target) && !target.closest('[data-start-button]')) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOpen = (id: WindowId) => {
    playClick();
    playWindowOpen();
    openWindow(id);
    onClose();
  };

  const groups: Array<{ key: AppGroup; label: string }> = [
    { key: 'portfolio', label: t.startmenu.programs },
    { key: 'tools', label: t.startmenu.tools },
    { key: 'games', label: t.startmenu.games },
  ];

  const updated = formatUpdated(lang);

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={t.a11y.startMenu}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed bottom-10 start-1 z-[900] w-72 win9x-box-raised window-active-shadow flex"
    >
      <div className="w-8 bg-gradient-to-t from-spidey to-spidey/40 flex items-end justify-center pb-3">
        <span className="font-pixel text-sm text-onAccent tracking-widest [writing-mode:vertical-rl] rotate-180 whitespace-nowrap">
          ADAM<span className="opacity-70">OS</span> 98
        </span>
      </div>

      <div className="flex-1 py-1 font-pixel text-[11px] text-text">
        <div className="px-2.5 py-2 mb-1 border-b border-slate/40 flex items-center gap-2">
          <img src={asset('/mascot/face.png')} alt="" className="pixel-art w-9 h-9 bg-panel2 border border-slate/50" />
          <div className="min-w-0">
            <p className="truncate">{lang === 'ar' ? PROFILE.nameAr : PROFILE.name}</p>
            <p className="font-body text-[10px] text-lavender truncate">{lang === 'ar' ? PROFILE.roleAr : PROFILE.role}</p>
          </div>
        </div>

        {groups.map((group) => (
          <div key={group.key} className="mb-1">
            <p className="px-2.5 pt-1 pb-0.5 text-[10px] uppercase tracking-widest text-lavender">{group.label}</p>
            {APPS.filter((a) => a.group === group.key).map((app) => (
              <button key={app.id} role="menuitem" onClick={() => handleOpen(app.id)} className={itemClass}>
                <PixelIcon name={app.glyph} />
                {appTitle(app.id, lang)}
              </button>
            ))}
          </div>
        ))}

        <div className="my-1 border-t border-slate/40" />
        <a role="menuitem" href={asset('/resume/')} className={itemClass}>
          <PixelIcon name="web" /> {t.startmenu.web_resume}
        </a>
        <button
          role="menuitem"
          onClick={() => {
            onClose();
            onOpenPalette();
          }}
          className={itemClass}
        >
          <PixelIcon name="search" /> {t.startmenu.run}
        </button>
        <div className="my-1 border-t border-slate/40" />
        <button
          role="menuitem"
          onClick={() => {
            playClick();
            playShutdown();
            onClose();
            onShutdown();
          }}
          className={`${itemClass} text-red hover:!bg-red hover:text-text`}
        >
          <PixelIcon name="power" /> {t.startmenu.shutdown}
        </button>
        {updated && (
          <p className="px-2.5 pt-1.5 pb-1 mt-1 border-t border-slate/40 font-body text-[10px] text-lavender">
            {t.startmenu.updated}: <time dateTime={LAST_UPDATED}>{updated}</time>
          </p>
        )}
      </div>
    </div>
  );
};
