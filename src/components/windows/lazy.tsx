'use client';

// Code-splits the apps: each window's code is its own chunk, loaded the first time it opens
// (About stays in the main bundle because it opens at start). Popular apps are prefetched
// once the page is idle, so opening them still feels instant.

import dynamic from 'next/dynamic';
import React, { useEffect, useRef } from 'react';
import { Window } from '../Window';
import { useWindowManager } from '@/context/WindowManagerContext';
import { useLanguage } from '@/context/LanguageContext';
import type { WindowId } from '@/lib/apps';

const LOAD = {
  projects: () => import('./ProjectsWindow').then((m) => m.ProjectsWindow),
  skills: () => import('./SkillsWindow').then((m) => m.SkillsWindow),
  lab: () => import('./LabWindow').then((m) => m.LabWindow),
  car: () => import('./CarWindow').then((m) => m.CarWindow),
  terminal: () => import('./TerminalWindow').then((m) => m.TerminalWindow),
  jukebox: () => import('./JukeboxWindow').then((m) => m.JukeboxWindow),
  snake: () => import('./SpiderSnakeWindow').then((m) => m.SpiderSnakeWindow),
  minesweeper: () => import('./MinesweeperWindow').then((m) => m.MinesweeperWindow),
  controlpanel: () => import('./ControlPanelWindow').then((m) => m.ControlPanelWindow),
  explorer: () => import('./ExplorerWindow').then((m) => m.ExplorerWindow),
  paint: () => import('./PaintWindow').then((m) => m.PaintWindow),
  breadboard: () => import('./BreadboardWindow').then((m) => m.BreadboardWindow),
  downloads: () => import('./DownloadsWindow').then((m) => m.DownloadsWindow),
  contact: () => import('./ContactWindow').then((m) => m.ContactWindow),
  message: () => import('./MessageWindow').then((m) => m.MessageWindow),
  github: () => import('./GitHubWindow').then((m) => m.GitHubWindow),
  linebot: () => import('./LineBotWindow').then((m) => m.LineBotWindow),
  router: () => import('./RouterWindow').then((m) => m.RouterWindow),
  threadline: () => import('./ThreadlineWindow').then((m) => m.ThreadlineWindow),
  fight: () => import('./FightWindow').then((m) => m.FightWindow),
  spider: () => import('./SpiderWindow').then((m) => m.SpiderWindow),
};

type LazyId = keyof typeof LOAD;

// Same frame as the real window, so the swap is seamless; shown only on a slow first open.
const Loading: React.FC<{ id: LazyId }> = ({ id }) => {
  const { lang } = useLanguage();
  return (
    <Window id={id}>
      <p role="status" className="font-pixel text-[10px] text-lavender p-2">
        {lang === 'ar' ? 'جارٍ التحميل…' : 'Loading…'}
      </p>
    </Window>
  );
};

const lazyWindow = <P extends object>(id: LazyId, load: () => Promise<React.ComponentType<P>>) =>
  dynamic<P>(load, {
    ssr: false,
    loading: () => <Loading id={id} />,
  });

export const ProjectsWindow = lazyWindow('projects', LOAD.projects);
export const SkillsWindow = lazyWindow('skills', LOAD.skills);
export const LabWindow = lazyWindow('lab', LOAD.lab);
export const CarWindow = lazyWindow('car', LOAD.car);
export const TerminalWindow = lazyWindow('terminal', LOAD.terminal);
export const JukeboxWindow = lazyWindow('jukebox', LOAD.jukebox);
export const SpiderSnakeWindow = lazyWindow('snake', LOAD.snake);
export const MinesweeperWindow = lazyWindow('minesweeper', LOAD.minesweeper);
export const ControlPanelWindow = lazyWindow('controlpanel', LOAD.controlpanel);
export const ExplorerWindow = lazyWindow('explorer', LOAD.explorer);
export const PaintWindow = lazyWindow('paint', LOAD.paint);
export const BreadboardWindow = lazyWindow('breadboard', LOAD.breadboard);
export const DownloadsWindow = lazyWindow('downloads', LOAD.downloads);
export const ContactWindow = lazyWindow('contact', LOAD.contact);
export const MessageWindow = lazyWindow('message', LOAD.message);
export const GitHubWindow = lazyWindow('github', LOAD.github);
export const LineBotWindow = lazyWindow('linebot', LOAD.linebot);
export const RouterWindow = lazyWindow('router', LOAD.router);
export const ThreadlineWindow = lazyWindow('threadline', LOAD.threadline);
export const FightWindow = lazyWindow('fight', LOAD.fight);
export const SpiderWindow = lazyWindow('spider', LOAD.spider);

/** Renders an app only once its window has been opened, then keeps it mounted (state survives close). */
export const WhenOpened: React.FC<{ id: WindowId; children: React.ReactNode }> = ({ id, children }) => {
  const { windows } = useWindowManager();
  const seen = useRef(false);
  if (windows[id].isOpen) seen.current = true;
  return seen.current ? <>{children}</> : null;
};

// What a recruiter opens first. The rest (games, tools, the 3D breadboard) load on demand.
const PREFETCH: LazyId[] = ['projects', 'downloads', 'contact', 'skills', 'lab'];

/** Fetches the popular apps' chunks after load, when the browser is idle. */
export const usePrefetchWindows = () => {
  useEffect(() => {
    const w = window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    let cancelled = false;
    const run = () => {
      PREFETCH.forEach((id, i) =>
        setTimeout(() => {
          if (!cancelled) LOAD[id]().catch(() => undefined);
        }, i * 400)
      );
    };
    const start = setTimeout(() => (w.requestIdleCallback ? w.requestIdleCallback(run, { timeout: 4000 }) : run()), 3500);
    return () => {
      cancelled = true;
      clearTimeout(start);
    };
  }, []);
};
