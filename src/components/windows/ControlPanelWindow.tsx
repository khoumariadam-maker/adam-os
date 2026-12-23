'use client';

import React, { useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { Window } from '../Window';
import { useSound } from '@/context/SoundContext';
import { useMascot, WALLPAPERS, wallpaperName } from '@/context/MascotContext';
import { useSettings, ThemeName } from '@/context/SettingsContext';
import { useLanguage } from '@/context/LanguageContext';
import { asset } from '@/lib/asset';
import { useTabKeys } from '@/lib/hooks/useTabKeys';

type Tab = 'display' | 'system';
const TABS: readonly Tab[] = ['display', 'system'];

const UI = {
  en: {
    tabs: { display: 'Display', system: 'System' },
    tablist: 'Settings sections',
    theme: 'Theme',
    themes: { dark: { label: 'Spider Night', hint: 'Dark cobalt (default)' }, classic: { label: 'Windows 98', hint: 'Silver, navy and teal' } },
    wallpaper: 'Wallpaper',
    effects: 'Effects',
    crt: ['CRT glass bloom', 'Vignette + glow like a 1999 monitor.'],
    mascot: ['Pixel Spider', 'The mascot: drag, throw, pet or right-click him.'],
    live: ['Living wallpaper', 'Twinkling stars, fireflies and drifting clouds (dark theme).'],
    saver: ['Screensaver', 'Flying through spider webs after 90s idle.'],
    cursor: ['Pixel cursor', '8-bit cursor with a cobalt trail (mouse only).'],
    scanlines: (n: number) => `Scanline intensity (${n}%)`,
    scanlinesHint: 'Used on the boot and shutdown screens.',
    sound: ['Sound effects', 'Synthesized with the Web Audio API — no audio files.'],
    language: ['العربية (Arabic, right-to-left)', 'Switch the interface language.'],
    info: [
      ['OS', 'Adam OS 98'],
      ['Built with', 'Next.js 14 · React 18 · Tailwind · Framer Motion'],
      ['Hosting', 'Static export, no tracking. One small function for Message.exe'],
      ['Shortcuts', 'Ctrl+K search · Esc close · drag title to screen edge to snap'],
    ],
    reset: 'Reset window positions',
  },
  ar: {
    tabs: { display: 'العرض', system: 'النظام' },
    tablist: 'أقسام الإعدادات',
    theme: 'المظهر',
    themes: { dark: { label: 'ليلة العنكبوت', hint: 'أزرق كوبالت داكن (الافتراضي)' }, classic: { label: 'Windows 98', hint: 'فضي وكحلي وفيروزي' } },
    wallpaper: 'الخلفية',
    effects: 'المؤثرات',
    crt: ['توهّج شاشة CRT', 'تظليل وتوهّج مثل شاشة من 1999.'],
    mascot: ['العنكبوت', 'التميمة: اسحبه، ارمه، داعبه أو انقر عليه بالزر الأيمن.'],
    live: ['خلفية حيّة', 'نجوم متلألئة ويراعات وسحب متحركة (المظهر الداكن).'],
    saver: ['شاشة التوقف', 'تحليق بين شبكات العنكبوت بعد 90 ثانية من الخمول.'],
    cursor: ['مؤشر البكسل', 'مؤشر 8-بت بأثر أزرق (للفأرة فقط).'],
    scanlines: (n: number) => `شدّة خطوط المسح (${n}%)`,
    scanlinesHint: 'تُستعمل في شاشتي الإقلاع والإيقاف.',
    sound: ['المؤثرات الصوتية', 'مُركَّبة بواجهة Web Audio — بلا ملفات صوتية.'],
    language: ['العربية (من اليمين إلى اليسار)', 'ألغِ التحديد للعودة إلى الإنجليزية.'],
    info: [
      ['النظام', 'Adam OS 98'],
      ['بُني بـ', 'Next.js 14 · React 18 · Tailwind · Framer Motion'],
      ['الاستضافة', 'تصدير ثابت بلا تتبّع، ودالة صغيرة لتطبيق الرسائل'],
      ['الاختصارات', 'Ctrl+K للبحث · Esc للإغلاق · اسحب العنوان إلى حافة الشاشة للتثبيت'],
    ],
    reset: 'إعادة ضبط مواضع النوافذ',
  },
} as const;

const THEMES: Array<{ id: ThemeName; desktop: string; panel: string; title: string; text: string; border: string }> = [
  { id: 'dark', desktop: '#0B0B10', panel: '#171722', title: 'linear-gradient(90deg,#121a9c,#5e66ff)', text: '#E1E2E7', border: '#B0B3BC' },
  { id: 'classic', desktop: '#008080', panel: '#c0c0c0', title: 'linear-gradient(90deg,#000080,#1084d0)', text: '#000000', border: '#808080' },
];

const Toggle: React.FC<{ text: readonly [string, string]; checked: boolean; onChange: (v: boolean) => void }> = ({ text, checked, onChange }) => (
  <label className="flex items-start gap-3 cursor-pointer py-1.5 min-h-11">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 w-5 h-5 shrink-0 accent-spidey" />
    <span>
      <span className="block text-[13px] text-text">{text[0]}</span>
      <span className="block text-[11px] text-textDim">{text[1]}</span>
    </span>
  </label>
);

export const ControlPanelWindow: React.FC = () => {
  const { playClick, isMuted, toggleSound } = useSound();
  const { activeWallpaper, changeWallpaper } = useMascot();
  const { settings, updateSettings } = useSettings();
  const { lang, dir, toggleLanguage } = useLanguage();
  const ui = UI[lang];
  const [tab, setTab] = useState<Tab>('display');
  const onTabKeys = useTabKeys(TABS, tab, setTab, 'settings', dir);

  const resetDesktop = () => {
    playClick();
    try {
      window.localStorage.removeItem('adam_os_window_layout_v2');
    } catch {
      // ignore
    }
    window.location.reload();
  };

  return (
    <Window id="controlpanel">
      <div className="flex flex-col gap-4">
        <div role="tablist" aria-label={ui.tablist} onKeyDown={onTabKeys} className="flex items-end gap-1 border-b-2 border-slate font-pixel text-[11px]">
          {TABS.map((id) => (
            <button
              key={id}
              id={`settings-tab-${id}`}
              role="tab"
              aria-selected={tab === id}
              aria-controls={`settings-panel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              onClick={() => {
                playClick();
                setTab(id);
              }}
              className={`px-3 min-h-10 border-t-2 border-x-2 border-slate -mb-[2px] ${
                tab === id ? 'bg-panel text-text border-b-2 border-b-panel' : 'bg-panel2 text-lavender hover:text-text'
              }`}
            >
              {ui.tabs[id]}
            </button>
          ))}
        </div>

        {tab === 'display' && (
          <div role="tabpanel" id="settings-panel-display" aria-labelledby="settings-tab-display" className="space-y-4">
            <fieldset className="space-y-2">
              <legend className="font-pixel text-[10px] uppercase tracking-wider text-yellow mb-2">{ui.theme}</legend>
              <div className="grid grid-cols-2 gap-2">
                {THEMES.map((th) => (
                  <button
                    key={th.id}
                    onClick={() => {
                      playClick();
                      updateSettings({ theme: th.id });
                    }}
                    aria-pressed={settings.theme === th.id}
                    className={`p-1.5 border-2 text-start ${settings.theme === th.id ? 'border-spidey bg-spidey/15' : 'border-slate/40 hover:border-lavender'}`}
                  >
                    {/* Mini window preview drawn with the theme's own colours */}
                    <span className="block h-14 relative overflow-hidden" style={{ background: th.desktop }} aria-hidden="true">
                      <span className="absolute start-2 top-2 end-4 bottom-1 border" style={{ background: th.panel, borderColor: th.border }}>
                        <span className="block h-2.5" style={{ background: th.title }} />
                        <span className="block mx-1.5 mt-1.5 h-1 w-3/4" style={{ background: th.text, opacity: 0.6 }} />
                        <span className="block mx-1.5 mt-1 h-1 w-1/2" style={{ background: th.text, opacity: 0.4 }} />
                      </span>
                    </span>
                    <span className="block font-pixel text-[10px] mt-1.5">{ui.themes[th.id].label}</span>
                    <span className="block text-[11px] text-lavender">{ui.themes[th.id].hint}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2">
              <legend className="font-pixel text-[10px] uppercase tracking-wider text-yellow mb-2">{ui.wallpaper}</legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {WALLPAPERS.map((w) => (
                  <button
                    key={w}
                    onClick={() => changeWallpaper(w)}
                    aria-pressed={activeWallpaper === w}
                    className={`p-1 border-2 text-start ${activeWallpaper === w ? 'border-spidey bg-spidey/20' : 'border-slate/40 hover:border-lavender'}`}
                  >
                    <img src={asset(`/wallpapers/${w}-16x9.jpg`)} alt="" loading="lazy" className="w-full aspect-video object-cover pixel-art" />
                    <span className="block font-pixel text-[10px] mt-1 truncate">{wallpaperName(w, lang)}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="win9x-box-recessed p-3 space-y-1">
              <legend className="sr-only">{ui.effects}</legend>
              <Toggle text={ui.crt} checked={settings.crtBloom} onChange={(v) => updateSettings({ crtBloom: v })} />
              <Toggle text={ui.mascot} checked={settings.mascot} onChange={(v) => updateSettings({ mascot: v })} />
              <Toggle text={ui.live} checked={settings.liveWallpaper} onChange={(v) => updateSettings({ liveWallpaper: v })} />
              <Toggle text={ui.saver} checked={settings.screensaver} onChange={(v) => updateSettings({ screensaver: v })} />
              <Toggle text={ui.cursor} checked={settings.customCursor} onChange={(v) => updateSettings({ customCursor: v })} />
              <label className="block pt-2">
                <span className="text-[13px] text-text">{ui.scanlines(settings.scanlines)}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.scanlines}
                  onChange={(e) => updateSettings({ scanlines: Number(e.target.value) })}
                  className="w-full h-11 accent-spidey"
                />
                <span className="text-[11px] text-textDim">{ui.scanlinesHint}</span>
              </label>
            </fieldset>
          </div>
        )}

        {tab === 'system' && (
          <div role="tabpanel" id="settings-panel-system" aria-labelledby="settings-tab-system" className="space-y-4">
            <div className="win9x-box-recessed p-3 space-y-1">
              <Toggle text={ui.sound} checked={!isMuted} onChange={toggleSound} />
              <Toggle text={ui.language} checked={lang === 'ar'} onChange={toggleLanguage} />
            </div>
            <dl className="win9x-box-recessed p-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-[12px]">
              {ui.info.map(([k, v]) => (
                <React.Fragment key={k}>
                  <dt className="text-yellow">{k}</dt>
                  <dd>{v}</dd>
                </React.Fragment>
              ))}
            </dl>
            <button onClick={resetDesktop} className="win9x-button px-3 min-h-11 inline-flex items-center gap-2 font-pixel text-[10px]">
              <PixelIcon name="restart" /> {ui.reset}
            </button>
          </div>
        )}
      </div>
    </Window>
  );
};
