// Shareable deep links: /?open=<app>[&item=<id>] opens a window on load (and a given item inside it,
// e.g. one case study in Projects.exe). Also the one way the palette and the tour select an item.

import { useEffect, useRef } from 'react';
import { APP_BY_ID, type WindowId } from './apps';
import { asset } from './asset';

// Friendly names people may type or remember, on top of the app ids themselves.
const ALIASES: Record<string, WindowId> = {
  resume: 'downloads',
  cv: 'downloads',
  pdf: 'downloads',
  settings: 'controlpanel',
  control: 'controlpanel',
  mines: 'minesweeper',
  spidersnake: 'snake',
  music: 'jukebox',
  files: 'explorer',
  circuit: 'breadboard',
  irrigation: 'lab',
  obd: 'car',
  drive: 'car',
  pid: 'linebot',
  pcb: 'router',
  swing: 'threadline',
  brawl: 'fight',
  arena: 'fight',
  versus: 'fight',
  wardrobe: 'spider',
  skins: 'spider',
  note: 'message',
  guestbook: 'message',
};

const ITEM_RE = /^[a-z0-9-]{1,64}$/;

export interface DeepLink {
  app: WindowId;
  item?: string;
}

/** Reads `open` / `item` from a query string. Unknown apps or malformed items are ignored. */
export function parseDeepLink(search: string): DeepLink | null {
  const params = new URLSearchParams(search);
  const raw = (params.get('open') || '').trim().toLowerCase().replace(/\.exe$/, '');
  if (!raw) return null;
  const app = (raw in APP_BY_ID ? raw : ALIASES[raw]) as WindowId | undefined;
  if (!app || !(app in APP_BY_ID)) return null;
  const item = (params.get('item') || '').trim().toLowerCase();
  return ITEM_RE.test(item) ? { app, item } : { app };
}

let fromLink = false;
/** True if this visit started from a shared link (the first-visit tour then stays out of the way). */
export const openedFromLink = (): boolean => fromLink;

/** Removes `open` and `item` from the address bar, so a reload doesn't reopen what the visitor has closed. */
export function stripDeepLinkParams(): void {
  const url = new URL(window.location.href);
  if (!url.searchParams.has('open') && !url.searchParams.has('item')) return;
  fromLink = true;
  url.searchParams.delete('open');
  url.searchParams.delete('item');
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
}

/** Absolute link that opens `app` (and `item`) for whoever receives it. */
export function shareUrl(app: WindowId, item?: string): string {
  const params = new URLSearchParams({ open: app });
  if (item) params.set('item', item);
  return `${window.location.origin}${asset('/')}?${params.toString()}`;
}

// ------------------------------------------------------------ item selection
// A window may not be mounted yet (windows are lazy-loaded), so a pending item waits for it;
// a window that is already open hears the event.

const EVENT = 'adam:select-item';
const pending: Partial<Record<WindowId, string>> = {};

export function selectItem(app: WindowId, item: string): void {
  pending[app] = item;
  window.dispatchEvent(new CustomEvent<DeepLink>(EVENT, { detail: { app, item } }));
}

/** Takes (and clears) the item waiting for `app`, if any. Call it when the window mounts. */
export function takePendingItem(app: WindowId): string | undefined {
  const item = pending[app];
  delete pending[app];
  return item;
}

/** Calls `onItem` whenever something asks this app to show an item, including one that was waiting. */
export function useItemSelection(app: WindowId, onItem: (item: string) => void): void {
  const cb = useRef(onItem);
  cb.current = onItem;
  useEffect(() => {
    const waiting = takePendingItem(app);
    if (waiting) cb.current(waiting);
    const onEvent = (e: Event) => {
      const d = (e as CustomEvent<DeepLink>).detail;
      if (d?.app === app && d.item) {
        delete pending[app];
        cb.current(d.item);
      }
    };
    window.addEventListener(EVENT, onEvent);
    return () => window.removeEventListener(EVENT, onEvent);
  }, [app]);
}

/** Copies text to the clipboard; falls back to a hidden textarea where the async API is missing. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
