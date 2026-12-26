// Trophies: small goals spread over the desktop. Kept in localStorage; four of them unlock skins.
// Everything that awards one lives in a lazy window, so this module stays out of the first load.

import { readJSON, writeStorage } from './storage';

export type TrophyId =
  | 'friend' | 'explorer' | 'first-light' | 'bench' | 'router' | 'racer' | 'swinger' | 'debugger' | 'fighter' | 'sweeper' | 'snake' | 'arcade' | 'collector';

export interface Trophy {
  id: TrophyId;
  name: { en: string; ar: string };
  how: { en: string; ar: string };
  /** Skin it unlocks (see skins.ts), shown on the card. */
  skin?: string;
}

const lri = (s: string) => `\u2066${s}\u2069`;
const fsi = (s: string) => `\u2068${s}\u2069`;

export const TROPHIES: Trophy[] = [
  { id: 'friend', name: { en: 'Good company', ar: 'رفقة طيبة' }, how: { en: 'Pet Pixel Spider.', ar: 'داعب العنكبوت.' } },
  { id: 'explorer', name: { en: 'Curious', ar: 'فضولي' }, how: { en: 'Open 8 different apps.', ar: 'افتح 8 تطبيقات مختلفة.' } },
  { id: 'first-light', name: { en: 'First light', ar: 'أول ضوء' }, how: { en: 'Solve a Breadboard.exe challenge.', ar: `حل تحديًا في ${fsi('لوحة التجارب.exe')}.` } },
  { id: 'bench', name: { en: 'Bench master', ar: 'سيد الورشة' }, how: { en: 'Solve every Breadboard.exe challenge.', ar: `حل كل تحديات ${fsi('لوحة التجارب.exe')}.` }, skin: 'amber' },
  { id: 'router', name: { en: 'Clean routing', ar: 'توصيل نظيف' }, how: { en: 'Route 5 boards in Router.exe.', ar: `وصّل 5 لوحات في ${fsi('الموصّل.exe')}.` } },
  { id: 'racer', name: { en: 'Tuned in', ar: 'ضبط محكم' }, how: { en: 'Finish a lap on all 3 tracks in LineBot.exe.', ar: `أكمل دورة على المضامير الثلاثة في ${fsi('متتبع الخط.exe')}.` } },
  { id: 'swinger', name: { en: 'Long thread', ar: 'خيط طويل' }, how: { en: 'Travel 200 m in Threadline.exe.', ar: `اقطع ${lri('200 m')} في ${fsi('الأرجوحة.exe')}.` } },
  { id: 'debugger', name: { en: 'Debugger', ar: 'صائد الأخطاء' }, how: { en: 'Catch the Bug at the end of the story in Threadline.exe.', ar: `اصطد الخلل في نهاية قصة ${fsi('الأرجوحة.exe')}.` }, skin: 'overclock' },
  { id: 'fighter', name: { en: 'Last process running', ar: 'آخر عملية تعمل' }, how: { en: 'Beat all three fighters of the ladder in Fight.exe.', ar: `اهزم مقاتلي السلّم الثلاثة في ${fsi('النزال.exe')}.` } },
  { id: 'sweeper', name: { en: 'All clear', ar: 'المنطقة آمنة' }, how: { en: 'Win a game of Minesweeper.exe.', ar: `اربح جولة في ${fsi('كاسحة الألغام.exe')}.` } },
  { id: 'snake', name: { en: 'Long spider', ar: 'عنكبوت طويل' }, how: { en: 'Score 100 in SpiderSnake.exe.', ar: `سجّل 100 نقطة في ${fsi('ثعبان العنكبوت.exe')}.` } },
  { id: 'arcade', name: { en: 'Arcade regular', ar: 'زبون الأركيد' }, how: { en: 'Win any 3 of the game trophies.', ar: 'اربح أي 3 من كؤوس الألعاب.' }, skin: 'handheld' },
  { id: 'collector', name: { en: 'Full shelf', ar: 'رف ممتلئ' }, how: { en: 'Win every other trophy.', ar: 'اربح كل الكؤوس الأخرى.' }, skin: 'gold' },
];

const KEY = 'adam_os_trophies_v1';
const EVENT = 'adam:trophy';
const GAMES: TrophyId[] = ['router', 'racer', 'swinger', 'fighter', 'sweeper', 'snake'];

export const wonTrophies = (): TrophyId[] => {
  const saved = readJSON<unknown>(KEY, []);
  return Array.isArray(saved) ? TROPHIES.map((t) => t.id).filter((id) => saved.includes(id)) : [];
};

export const hasTrophy = (id: TrophyId) => wonTrophies().includes(id);

export interface TrophyEvent {
  id: TrophyId;
  name: { en: string; ar: string };
  skin?: string;
}

/** Awards a trophy once. Returns true the first time. */
export function award(id: TrophyId): boolean {
  const won = wonTrophies();
  if (won.includes(id)) return false;
  won.push(id);
  const extra: TrophyId[] = [];
  if (!won.includes('arcade') && GAMES.filter((g) => won.includes(g)).length >= 3) extra.push('arcade');
  won.push(...extra);
  if (!won.includes('collector') && TROPHIES.every((t) => t.id === 'collector' || won.includes(t.id))) {
    extra.push('collector');
    won.push('collector');
  }
  writeStorage(KEY, JSON.stringify(won));
  const show = [id, ...extra];
  // One announcement at a time: the rarest is the news.
  const t = TROPHIES.find((x) => x.id === show[show.length - 1])!;
  window.dispatchEvent(new CustomEvent<TrophyEvent>(EVENT, { detail: { id: t.id, name: t.name, skin: t.skin } }));
  return true;
}

export function onTrophy(cb: (t: TrophyEvent) => void): () => void {
  const h = (e: Event) => cb((e as CustomEvent<TrophyEvent>).detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}
