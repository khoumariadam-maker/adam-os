'use client';

import React, { useCallback, useRef, useState } from 'react';
import { DesktopIcon } from './DesktopIcon';
import { Taskbar } from './Taskbar';
import { PixelSpider } from './PixelSpider';
import { ContextMenu } from './ContextMenu';
import { CommandPalette } from './CommandPalette';
import { HireCard } from './HireCard';
import { WallpaperFx } from './WallpaperFx';
import { AboutWindow } from './windows/AboutWindow';
import {
  BreadboardWindow,
  ContactWindow,
  ControlPanelWindow,
  DownloadsWindow,
  ExplorerWindow,
  GitHubWindow,
  MessageWindow,
  LineBotWindow,
  RouterWindow,
  SpiderWindow,
  ThreadlineWindow,
  FightWindow,
  JukeboxWindow,
  LabWindow,
  CarWindow,
  MinesweeperWindow,
  PaintWindow,
  ProjectsWindow,
  SkillsWindow,
  SpiderSnakeWindow,
  TerminalWindow,
  WhenOpened,
  usePrefetchWindows,
} from './windows/lazy';
import { TrophyToast } from './TrophyToast';
import { GitHubWidget } from './GitHubWidget';
import { useWindowManager } from '@/context/WindowManagerContext';
import { useLanguage } from '@/context/LanguageContext';
import { useSound } from '@/context/SoundContext';
import { useMascot } from '@/context/MascotContext';
import { useSettings } from '@/context/SettingsContext';
import { APPS, WindowId, appTitle } from '@/lib/apps';
import { OS_LINES } from './mascot/lines';
import { useIsMobile } from '@/lib/hooks/useIsMobile';
import { asset } from '@/lib/asset';

interface DesktopProps {
  onReboot?: () => void;
}

type Rect = { x: number; y: number; w: number; h: number };

export const Desktop: React.FC<DesktopProps> = ({ onReboot }) => {
  const { openWindow, windows } = useWindowManager();
  const { t, lang } = useLanguage();
  const { playClick, playWindowOpen } = useSound();
  const mascot = useMascot();
  const { settings } = useSettings();
  const isMobile = useIsMobile();
  usePrefetchWindows();

  const [selected, setSelected] = useState<Set<WindowId>>(new Set());
  const [contextMenuPos, setContextMenuPos] = useState<{ x: number; y: number } | null>(null);
  const [isShutdown, setIsShutdown] = useState<boolean>(false);
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);
  const [marquee, setMarquee] = useState<Rect | null>(null);
  const iconsRef = useRef<HTMLDivElement>(null);

  // Phones get every app on the home screen; the desktop keeps the clutter down.
  const desktopApps = APPS.filter((a) => isMobile || a.onDesktop);
  // An open app covers a phone's whole screen: nothing has to move behind it.
  const covered = isMobile && Object.values(windows).some((w) => w.isOpen && !w.isMinimized);

  const handleOpen = useCallback(
    (id: WindowId) => {
      playClick();
      playWindowOpen();
      openWindow(id);
      mascot.notifyWindowEvent('open', appTitle(id, lang));
      setSelected(new Set([id]));
    },
    [openWindow, playClick, playWindowOpen, mascot, lang]
  );

  // Arrow keys move focus to the nearest icon in that direction (works for any grid shape and in RTL).
  const onIconKeyDown = (e: React.KeyboardEvent) => {
    const step: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const d = step[e.key];
    const from = (e.target as HTMLElement).closest<HTMLElement>('[data-icon-id]');
    if (!d || !from || !iconsRef.current) return;
    const centre = (el: Element) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    };
    const [fx, fy] = centre(from);
    let best: HTMLElement | null = null;
    let bestScore = Infinity;
    iconsRef.current.querySelectorAll<HTMLElement>('[data-icon-id]').forEach((el) => {
      if (el === from) return;
      const [x, y] = centre(el);
      const along = (x - fx) * d[0] + (y - fy) * d[1];
      if (along <= 4) return;
      const across = Math.abs((x - fx) * d[1]) + Math.abs((y - fy) * d[0]);
      const score = along + across * 2;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    });
    e.preventDefault();
    const target = best as HTMLElement | null;
    if (!target) return;
    target.focus();
    const id = target.dataset.iconId as WindowId | undefined;
    if (id) setSelected(new Set([id]));
  };

  const handleSelect = (id: WindowId, additive: boolean) => {
    playClick();
    setSelected((prev) => {
      if (!additive) return new Set([id]);
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Rubber-band selection on empty desktop space.
  const handleDesktopPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setContextMenuPos(null);
    if (e.button !== 0 || e.target !== e.currentTarget || e.pointerType === 'touch') return;
    setSelected(new Set());
    const sx = e.clientX;
    const sy = e.clientY;
    const onMove = (mv: PointerEvent) => {
      const rect = {
        x: Math.min(sx, mv.clientX),
        y: Math.min(sy, mv.clientY),
        w: Math.abs(mv.clientX - sx),
        h: Math.abs(mv.clientY - sy),
      };
      setMarquee(rect);
      const hits = new Set<WindowId>();
      iconsRef.current?.querySelectorAll<HTMLElement>('[data-icon-id]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.left < rect.x + rect.w && r.right > rect.x && r.top < rect.y + rect.h && r.bottom > rect.y) {
          hits.add(el.dataset.iconId as WindowId);
        }
      });
      setSelected(hits);
    };
    const onUp = () => {
      setMarquee(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleTriggerTheater = (file: 'en' | 'ar') => {
    mascot.react('loading', OS_LINES[lang].fetching(file === 'en' ? 'Resume_EN.pdf' : 'Resume_AR.pdf'), 1200);
  };

  if (isShutdown) {
    return (
      <div className="theme-dark fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center p-8 text-center font-pixel text-text crt-scanlines">
        <div className="space-y-6 max-w-md">
          <p className="text-[#FF9F43] text-base md:text-lg leading-relaxed">{t.shutdown.message}</p>
          <button
            onClick={() => {
              setIsShutdown(false);
              onReboot?.();
            }}
            aria-label={t.a11y.reboot}
            className="win9x-button win9x-button-spidey px-4 py-2 font-pixel text-xs text-text"
          >
            {t.shutdown.reboot}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onPointerDown={handleDesktopPointerDown}
      onContextMenu={(e) => {
        // Inside a window, keep the browser menu (copy text, open links). Only the wallpaper gets ours.
        if ((e.target as Element).closest('[role="dialog"]')) return;
        e.preventDefault();
        setContextMenuPos({ x: e.clientX, y: e.clientY });
      }}
      className="relative w-full h-full overflow-hidden bg-base"
    >
      {/* Wallpaper + readability layers (all non-interactive) */}
      <img
        src={asset(`/wallpapers/${mascot.activeWallpaper}-16x9.jpg`)}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover pixel-art pointer-events-none"
        style={{ opacity: 'var(--desktop-tint)' }}
      />
      <WallpaperFx wallpaper={mascot.activeWallpaper} enabled={settings.liveWallpaper && settings.theme === 'dark' && !covered} />
      <div className="absolute inset-0 desktop-vignette pointer-events-none" />
      <div className="absolute -top-[18px] -left-[18px] right-0 bottom-0 bg-halftone bg-halftone-overlay bg-halftone-animate pointer-events-none" />
      {settings.crtBloom && <div className="crt-bloom-overlay" />}

      {contextMenuPos && (
        <ContextMenu
          x={contextMenuPos.x}
          y={contextMenuPos.y}
          onClose={() => setContextMenuPos(null)}
          onOpenPalette={() => setPaletteOpen(true)}
        />
      )}

      {/* Phone home screen: profile card + app grid, scrollable above the tab bar */}
      <div className={isMobile ? 'absolute inset-x-0 top-0 bottom-14 overflow-y-auto z-[10]' : 'contents'}>
      {isMobile && <HireCard variant="mobile" />}

      {/* Icons: column-major grid that wraps into a new column when it runs out of height */}
      <div
        ref={iconsRef}
        onPointerDown={handleDesktopPointerDown}
        onKeyDown={onIconKeyDown}
        className={
          isMobile
            ? 'grid grid-cols-4 gap-y-2 justify-items-center px-2 pt-2 pb-28'
            : 'absolute top-3 start-3 bottom-12 z-[10] grid grid-flow-col auto-cols-max gap-x-1 gap-y-1 content-start [grid-template-rows:repeat(auto-fill,92px)]'
        }
      >
        {desktopApps.map((app) => (
          <DesktopIcon
            key={app.id}
            id={app.id}
            label={appTitle(app.id, lang).replace(/\.exe$/, '')}
            iconSrc={app.icon}
            isSelected={selected.has(app.id)}
            onSelect={handleSelect}
            onOpen={handleOpen}
            tapToOpen={isMobile}
          />
        ))}
      </div>
      </div>

      {!isMobile && (
        <div className="absolute top-3 end-3 z-[10] hidden md:flex flex-col gap-3 w-60" onPointerDown={(e) => e.stopPropagation()}>
          <HireCard variant="desktop" />
          {/* The activity widget needs the room of a wide screen; the Hire card shows from tablets up. */}
          <div className="hidden lg:block">
            <GitHubWidget />
          </div>
        </div>
      )}

      {(isMobile || !settings.mascot) && <TrophyToast />}

      {marquee && (
        <div
          className="marquee fixed pointer-events-none z-[20]"
          style={{ left: marquee.x, top: marquee.y, width: marquee.w, height: marquee.h }}
        />
      )}

      <AboutWindow />
      <WhenOpened id="projects"><ProjectsWindow /></WhenOpened>
      <WhenOpened id="skills"><SkillsWindow /></WhenOpened>
      <WhenOpened id="lab"><LabWindow /></WhenOpened>
      <WhenOpened id="car"><CarWindow /></WhenOpened>
      <WhenOpened id="terminal"><TerminalWindow onTriggerTheater={handleTriggerTheater} onReboot={onReboot} /></WhenOpened>
      <WhenOpened id="jukebox"><JukeboxWindow /></WhenOpened>
      <WhenOpened id="snake"><SpiderSnakeWindow /></WhenOpened>
      <WhenOpened id="minesweeper"><MinesweeperWindow /></WhenOpened>
      <WhenOpened id="controlpanel"><ControlPanelWindow /></WhenOpened>
      <WhenOpened id="explorer"><ExplorerWindow /></WhenOpened>
      <WhenOpened id="paint"><PaintWindow /></WhenOpened>
      <WhenOpened id="breadboard"><BreadboardWindow /></WhenOpened>
      <WhenOpened id="downloads"><DownloadsWindow onTriggerTheater={handleTriggerTheater} /></WhenOpened>
      <WhenOpened id="contact"><ContactWindow /></WhenOpened>
      <WhenOpened id="message"><MessageWindow /></WhenOpened>
      <WhenOpened id="github"><GitHubWindow /></WhenOpened>
      <WhenOpened id="linebot"><LineBotWindow /></WhenOpened>
      <WhenOpened id="router"><RouterWindow /></WhenOpened>
      <WhenOpened id="threadline"><ThreadlineWindow /></WhenOpened>
      <WhenOpened id="fight"><FightWindow /></WhenOpened>
      <WhenOpened id="spider"><SpiderWindow /></WhenOpened>

      <PixelSpider />

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onReboot={onReboot}
        onShutdown={() => setIsShutdown(true)}
      />

      <Taskbar onShutdown={() => setIsShutdown(true)} onOpenPalette={() => setPaletteOpen(true)} />
    </div>
  );
};
