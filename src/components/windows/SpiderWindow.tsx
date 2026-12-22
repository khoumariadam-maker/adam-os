'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { PixelIcon } from '@/components/PixelIcon';
import { ANIM_NAMES, DEFAULT_ANIMS, playPlan, type AnimName } from '@/components/mascot/anims';
import { SkinSprite, SkinStill } from '@/components/mascot/SkinSprite';
import { SKINS, skinById, type Skin } from '@/components/mascot/skins';
import { spriteKeyframes } from '@/components/mascot/SpiderSprite';
import { useLanguage } from '@/context/LanguageContext';
import { useMascot } from '@/context/MascotContext';
import { useSettings } from '@/context/SettingsContext';
import { useSound } from '@/context/SoundContext';
import { useItemSelection } from '@/lib/deep-link';
import { useTabKeys } from '@/lib/hooks/useTabKeys';
import { onTrophy, TROPHIES, wonTrophies, type TrophyId } from '@/lib/trophies';
import { Window } from '../Window';

type Tab = 'skins' | 'emotes' | 'trophies';
const TABS: readonly Tab[] = ['skins', 'emotes', 'trophies'];
const PREVIEW = 128;

interface Emote {
  anim: AnimName;
  /** Frame shown on the button: the one that reads best as a still. */
  still: number;
  /** Moves the crop of that still sideways, in art pixels (scenes with something beside him). */
  aside?: number;
  en: string;
  ar: string;
}

const EMOTES: Array<{ id: string; en: string; ar: string; items: Emote[] }> = [
  {
    id: 'scenes', en: 'Little scenes', ar: 'مشاهد قصيرة',
    items: [
      { anim: 'overclock', still: 47, en: 'Overclock', ar: 'كسر السرعة' },
      { anim: 'basketball', still: 45, aside: 6, en: 'Basketball', ar: 'كرة السلة' },
      { anim: 'cat', still: 36, aside: 12, en: 'The cat', ar: 'القطة' },
      { anim: 'drone', still: 8, aside: 14, en: 'Drone pilot', ar: 'طيّار الدرون' },
      { anim: 'power-up', still: 14, en: 'Power-up', ar: 'شحن الطاقة' },
      { anim: 'hammock', still: 33, en: 'Web hammock', ar: 'أرجوحة الشبكة' },
    ],
  },
  {
    id: 'moves', en: 'Moves', ar: 'حركات',
    items: [
      { anim: 'backflip', still: 6, en: 'Backflip', ar: 'شقلبة خلفية' },
      { anim: 'spin', still: 7, en: 'Spin', ar: 'دوران' },
      { anim: 'dance', still: 45, en: 'Dance', ar: 'رقصة' },
      { anim: 'robot', still: 12, en: 'Robot', ar: 'رقصة الروبوت' },
      { anim: 'juggle', still: 19, en: 'Juggle parts', ar: 'رمي القطع' },
      { anim: 'kick', still: 6, en: 'Kick', ar: 'ركلة' },
      { anim: 'flex', still: 12, en: 'Flex', ar: 'استعراض عضلات' },
      { anim: 'shoot-web', still: 5, en: 'Shoot web', ar: 'إطلاق شبكة' },
    ],
  },
  {
    id: 'moods', en: 'Moods', ar: 'مشاعر',
    items: [
      { anim: 'cool', still: 16, en: 'Deal with it', ar: 'نظارة شمسية' },
      { anim: 'wave', still: 6, en: 'Wave', ar: 'تلويح' },
      { anim: 'thumbs-up', still: 8, en: 'Thumbs up', ar: 'إبهام للأعلى' },
      { anim: 'laugh', still: 7, en: 'Laugh', ar: 'ضحك' },
      { anim: 'love', still: 31, en: 'In love', ar: 'إعجاب' },
      { anim: 'celebrate', still: 14, en: 'Celebrate', ar: 'احتفال' },
      { anim: 'cry', still: 10, en: 'Cry', ar: 'بكاء' },
      { anim: 'facepalm', still: 7, en: 'Facepalm', ar: 'يا إلهي' },
      { anim: 'shrug', still: 5, en: 'Shrug', ar: 'لا أدري' },
      { anim: 'dizzy', still: 11, en: 'Dizzy', ar: 'دوخة' },
      { anim: 'sneeze', still: 11, en: 'Sneeze', ar: 'عطسة' },
    ],
  },
  {
    id: 'bench', en: 'At the bench', ar: 'في الورشة',
    items: [
      { anim: 'solder', still: 36, en: 'Solder', ar: 'لحام' },
      { anim: 'typing', still: 13, en: 'Type', ar: 'كتابة' },
      { anim: 'tea', still: 43, en: 'Mint tea', ar: 'شاي بالنعناع' },
      { anim: 'meditate', still: 23, en: 'Meditate', ar: 'تأمّل' },
      { anim: 'stretch', still: 9, en: 'Stretch', ar: 'تمدّد' },
      { anim: 'sit', still: 11, en: 'Sit', ar: 'جلوس' },
      { anim: 'yawn', still: 10, en: 'Yawn', ar: 'تثاؤب' },
    ],
  },
];

const UI = {
  en: {
    tabs: { skins: 'Skins', emotes: 'Emotes', trophies: 'Trophies' },
    tablist: 'Pixel Spider sections',
    preview: 'Preview',
    wearing: 'Wearing',
    locked: 'Locked',
    unlock: (how: string) => `To unlock: ${how}`,
    emoteHint: 'Pick an emote: he plays it here and on the desktop.',
    hidden: 'Pixel Spider is hidden.',
    show: 'Show him',
    won: (n: number, all: number) => `${n} of ${all} won`,
    done: 'Won',
    reward: (name: string) => `Unlocks the ${name} skin`,
    saved: 'Trophies are saved in this browser only.',
    moves: { skate: 'Skateboard', hang: 'Hang upside down', follow: 'Follow cursor' },
    engine: 'On the desktop',
  },
  ar: {
    tabs: { skins: 'المظاهر', emotes: 'الحركات', trophies: 'الكؤوس' },
    tablist: 'أقسام العنكبوت',
    preview: 'معاينة',
    wearing: 'يرتديه الآن',
    locked: 'مقفل',
    unlock: (how: string) => `للفتح: ${how}`,
    emoteHint: 'اختر حركة: يؤديها هنا وعلى سطح المكتب.',
    hidden: 'العنكبوت مخفي.',
    show: 'أظهره',
    won: (n: number, all: number) => `فزت بـ ${n} من ${all}`,
    done: 'تم الفوز',
    reward: (name: string) => `يفتح مظهر «${name}»`,
    saved: 'تُحفظ الكؤوس في هذا المتصفح فقط.',
    moves: { skate: 'تزلّج باللوح', hang: 'تعلّق مقلوبًا', follow: 'اتبع المؤشر' },
    engine: 'على سطح المكتب',
  },
} as const;

export const SpiderWindow: React.FC = () => {
  const { lang, dir } = useLanguage();
  const ui = UI[lang];
  const px = lang === 'ar' ? 'font-body' : 'font-pixel';
  const { settings, updateSettings } = useSettings();
  const { sendCommand } = useMascot();
  const { playClick, playPop, playError } = useSound();
  const reduceMotion = !!useReducedMotion();

  const [tab, setTab] = useState<Tab>('skins');
  const [won, setWon] = useState<TrophyId[]>(wonTrophies);
  const [looking, setLooking] = useState<string | null>(null); // a locked skin being looked at
  const [emote, setEmote] = useState<{ anim: AnimName; id: number; loops?: number }>({ anim: 'idle', id: 0 });
  const onTabKeys = useTabKeys(TABS, tab, setTab, 'spider', dir);
  const back = useRef<ReturnType<typeof setTimeout>>();

  useItemSelection('spider', (item) => {
    if ((TABS as readonly string[]).includes(item)) setTab(item as Tab);
  });
  useEffect(() => onTrophy(() => setWon(wonTrophies())), []);
  useEffect(() => () => clearTimeout(back.current), []);

  const keyframes = useMemo(() => spriteKeyframes(ANIM_NAMES.map((n) => DEFAULT_ANIMS[n]), PREVIEW), []);
  const isLocked = (s: Skin) => !!s.trophy && !won.includes(s.trophy);
  const shown = skinById(looking ?? settings.mascotSkin);
  const shownLocked = isLocked(shown);
  const trophyOf = (id: TrophyId) => TROPHIES.find((t) => t.id === id)!;

  const play = (anim: AnimName) => {
    clearTimeout(back.current);
    const m = DEFAULT_ANIMS[anim];
    const plan = playPlan(m, m.loop ? 5200 : (m.frames / m.fps) * 1000 + 900);
    setEmote({ anim, id: Date.now(), loops: plan.loops });
    back.current = setTimeout(() => setEmote({ anim: 'idle', id: 0 }), plan.ms);
  };

  const wear = (s: Skin) => {
    if (isLocked(s)) {
      playError();
      setLooking(s.id);
      return;
    }
    playPop();
    setLooking(null);
    updateSettings({ mascotSkin: s.id });
    play('spin');
  };

  const tabButton = (id: Tab) => (
    <button
      key={id}
      id={`spider-tab-${id}`}
      role="tab"
      aria-selected={tab === id}
      aria-controls={`spider-panel-${id}`}
      tabIndex={tab === id ? 0 : -1}
      onClick={() => {
        playClick();
        setTab(id);
      }}
      className={`px-3 min-h-11 border-t-2 border-x-2 border-slate -mb-[2px] ${
        tab === id ? 'bg-panel text-text border-b-2 border-b-panel' : 'bg-panel2 text-lavender hover:text-text'
      }`}
    >
      {ui.tabs[id]}
    </button>
  );

  return (
    <Window id="spider">
      <style>{keyframes}</style>
      <div className={`flex flex-col gap-4 ${px} ${tab === 'emotes' ? '' : 'sm:flex-row'}`}>
        {/* Stage: wide and always in view on the emotes tab, where a scene can have a hoop or a cat in it */}
        <section
          aria-label={ui.preview}
          className={`shrink-0 flex items-center gap-3 self-start w-full ${tab === 'emotes' ? 'sticky top-0 z-10 bg-panel flex-col sm:flex-row' : 'sm:w-44 sm:flex-col sm:sticky sm:top-0'}`}
        >
          <div className={`win9x-box-recessed ${tab === 'emotes' ? 'w-full sm:w-auto sm:flex-1 h-56' : 'w-36 sm:w-full h-36 sm:h-44'} shrink-0 flex items-end justify-center overflow-hidden relative`}>
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-8 bg-spidey/20 border-t-2 border-spidey/40" />
            <div className={`relative mb-1 ${shownLocked ? 'brightness-0 opacity-60' : ''}`}>
              <SkinSprite skin={shown.id} anim={emote.anim} size={PREVIEW} paused={reduceMotion || shownLocked} playId={emote.id} loops={emote.loops} />
            </div>
          </div>
          <div className={`min-w-0 text-[11px] space-y-1 ${tab === 'emotes' ? 'hidden sm:block sm:w-40' : 'sm:w-full'}`} aria-live="polite">
            <p className="text-[12px] text-text">{shown.name[lang]}</p>
            <p className="font-body text-[12px] text-textDim">
              {shownLocked ? ui.unlock(trophyOf(shown.trophy!).how[lang]) : shown.note[lang]}
            </p>
            {!settings.mascot && (
              <p className="font-body text-[12px] text-textDim">
                {ui.hidden}{' '}
                <button className="underline text-lavender min-h-11 sm:min-h-0" onClick={() => updateSettings({ mascot: true })}>
                  {ui.show}
                </button>
              </p>
            )}
          </div>
        </section>

        <div className="flex-1 min-w-0">
          <div role="tablist" aria-label={ui.tablist} onKeyDown={onTabKeys} className="flex items-end gap-1 border-b-2 border-slate text-[11px] mb-3">
            {TABS.map(tabButton)}
          </div>

          {tab === 'skins' && (
            <div role="tabpanel" id="spider-panel-skins" aria-labelledby="spider-tab-skins" className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {SKINS.map((s) => {
                const locked = isLocked(s);
                const on = settings.mascotSkin === s.id;
                return (
                  <button
                    key={s.id}
                    data-skin={s.id}
                    aria-pressed={on}
                    onClick={() => wear(s)}
                    className={`relative p-2 border-2 flex flex-col items-center gap-1 text-center ${
                      on ? 'border-spidey bg-spidey/15' : looking === s.id ? 'border-yellow' : 'border-slate/40 hover:border-lavender'
                    }`}
                  >
                    <SkinStill skin={s.id} anim="idle" size={64} className={locked ? 'brightness-0 opacity-50' : ''} />
                    <span className="text-[10px] leading-tight text-text">{s.name[lang]}</span>
                    <span className={`text-[9px] ${on ? 'text-text' : 'text-lavender'}`}>{on ? ui.wearing : locked ? ui.locked : '\u00a0'}</span>
                    {locked && <PixelIcon name="trophy" className="absolute top-1 end-1" />}
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'emotes' && (
            <div role="tabpanel" id="spider-panel-emotes" aria-labelledby="spider-tab-emotes" className="space-y-3">
              <p className="font-body text-[12px] text-textDim">{ui.emoteHint}</p>
              {EMOTES.map((g) => (
                <section key={g.id} aria-label={g[lang]}>
                  <h3 className="text-[10px] uppercase tracking-wider text-yellow mb-1.5">{g[lang]}</h3>
                  <div className="grid grid-cols-3 md:grid-cols-4 gap-1.5">
                    {g.items.map((e) => (
                      <button
                        key={e.anim}
                        data-emote={e.anim}
                        onClick={() => {
                          setLooking(null);
                          play(e.anim);
                          sendCommand('emote', undefined, e.anim);
                        }}
                        className="win9x-button p-1 min-h-11 flex flex-col items-center gap-0.5 text-[9px] leading-tight"
                      >
                        <SkinStill skin={settings.mascotSkin} anim={e.anim} frame={e.still} aside={e.aside} size={64} />
                        <span>{e[lang]}</span>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
              <section aria-label={ui.engine} className="hidden md:block">
                <h3 className="text-[10px] uppercase tracking-wider text-yellow mb-1.5">{ui.engine}</h3>
                <div className="flex flex-wrap gap-1.5">
                  {(['skate', 'hang', 'follow'] as const).map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        playClick();
                        sendCommand(c);
                      }}
                      className="win9x-button px-3 min-h-11 text-[10px]"
                    >
                      {ui.moves[c]}
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {tab === 'trophies' && (
            <div role="tabpanel" id="spider-panel-trophies" aria-labelledby="spider-tab-trophies" className="space-y-3">
              <div>
                <p className="text-[11px] text-text mb-1.5">{ui.won(won.length, TROPHIES.length)}</p>
                <div aria-hidden="true" className="win9x-box-recessed h-4 p-0.5">
                  <div className="h-full bg-green" style={{ width: `${(won.length / TROPHIES.length) * 100}%` }} />
                </div>
              </div>
              <ul className="space-y-1.5">
                {TROPHIES.map((t) => {
                  const got = won.includes(t.id);
                  return (
                    <li key={t.id} data-trophy={t.id} className="win9x-box-recessed p-2 flex items-center gap-3">
                      <PixelIcon name={got ? 'trophy' : 'pin'} size={24} className={got ? '' : 'grayscale opacity-50'} />
                      <div className="min-w-0 flex-1">
                        <p className={`text-[11px] ${got ? 'text-green' : 'text-text'}`}>
                          {t.name[lang]}
                          {got && <span className="sr-only"> ({ui.done})</span>}
                        </p>
                        <p className="font-body text-[12px] text-textDim">{t.how[lang]}</p>
                        {t.skin && <p className="font-body text-[12px] text-lavender">{ui.reward(skinById(t.skin).name[lang])}</p>}
                      </div>
                      {got && <PixelIcon name="check" />}
                    </li>
                  );
                })}
              </ul>
              <p className="font-body text-[12px] text-textDim">{ui.saved}</p>
            </div>
          )}
        </div>
      </div>
    </Window>
  );
};
