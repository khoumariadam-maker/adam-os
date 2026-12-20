'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { Window } from '../Window';
import { useLanguage } from '@/context/LanguageContext';
import { useSound } from '@/context/SoundContext';
import { useWindowManager } from '@/context/WindowManagerContext';
import { PROJECTS, Project } from '@/lib/content/projects';
import { asset } from '@/lib/asset';
import { copyText, shareUrl, useItemSelection } from '@/lib/deep-link';
import { useMascot } from '@/context/MascotContext';

const UI = {
  en: { problem: 'Why', built: 'What I built', result: 'Result', stack: 'Stack', openLab: 'Try it in Lab.exe', openCar: 'Try it in Car.exe', learned: 'What I learned', photos: 'Photos', demo: 'Demo', copyLink: 'Copy link', copied: 'Link copied', copyFailed: 'Copy failed: the link is in the address bar', count: 'projects', list: 'Projects' },
  ar: { problem: 'لماذا', built: 'ما الذي بنيته', result: 'النتيجة', stack: 'التقنيات', openLab: 'جرّبه في المختبر.exe', openCar: 'جرّبه في السيارة.exe', learned: 'ما تعلمته', photos: 'صور', demo: 'عرض', copyLink: 'نسخ الرابط', copied: 'تم نسخ الرابط', copyFailed: 'تعذّر النسخ: الرابط في شريط العنوان', count: 'مشاريع', list: 'المشاريع' },
};

// Generated pixel "cover" used until a real photo is added for the project.
const Cover: React.FC<{ project: Project; title: string }> = ({ project, title }) =>
  project.image ? (
    <img src={asset(project.image)} alt={title} className="w-full aspect-[16/7] object-cover border-2 border-slate" />
  ) : (
    <div
      className="relative w-full aspect-[16/6] border-2 border-slate overflow-hidden flex items-center gap-4 px-5"
      style={{
        background: `linear-gradient(135deg, ${project.accent}33, #0B0B10 70%), repeating-linear-gradient(0deg, transparent 0 15px, #ffffff0d 15px 16px), repeating-linear-gradient(90deg, transparent 0 15px, #ffffff0d 15px 16px)`,
      }}
      aria-hidden="true"
    >
      <PixelIcon name={project.icon} size={64} className="drop-shadow-[3px_3px_0_rgba(0,0,0,0.6)]" />
      <p className="font-mono text-[11px] leading-relaxed min-w-0 text-lavender">
        {project.stack.join(' · ')}
      </p>
      <span className="absolute bottom-1.5 end-2 font-mono text-[10px] text-lavender">{project.id}.exe</span>
    </div>
  );

export const ProjectsWindow: React.FC = () => {
  const { lang } = useLanguage();
  const { playClick } = useSound();
  const { openWindow } = useWindowManager();
  const { sendCommand } = useMascot();
  const [selectedId, setSelectedId] = useState<string>(PROJECTS[0].id);
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();
  const ui = UI[lang];
  const project = PROJECTS.find((p) => p.id === selectedId) ?? PROJECTS[0];

  // Deep links (/?open=projects&item=<id>) and the Ctrl+K palette land on one case study.
  useItemSelection('projects', (id) => {
    if (!PROJECTS.some((p) => p.id === id)) return;
    setSelectedId(id);
    requestAnimationFrame(() => document.querySelector(`[data-project-id="${id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  });
  useEffect(() => () => clearTimeout(copyTimer.current), []);
  useEffect(() => setCopy('idle'), [selectedId]);

  const copyLink = async () => {
    playClick();
    const url = shareUrl('projects', project.id);
    const ok = await copyText(url);
    if (!ok) window.history.replaceState(window.history.state, '', url);
    setCopy(ok ? 'copied' : 'failed');
    if (ok) sendCommand('thumbs');
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopy('idle'), 2500);
  };

  const select = (id: string) => {
    playClick();
    setSelectedId(id);
  };

  return (
    <Window id="projects" flush>
      <div className="flex flex-col md:flex-row h-full min-h-0">
        {/* Project list */}
        <nav
          aria-label={ui.list}
          className="md:w-56 shrink-0 bg-panel2 border-b-2 md:border-b-0 md:border-e-2 border-slate/50 p-2 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto"
        >
          <p className="hidden md:block px-1 pb-1 font-pixel text-[10px] uppercase tracking-widest text-lavender">
            {PROJECTS.length} {ui.count}
          </p>
          {PROJECTS.map((p) => {
            const active = p.id === project.id;
            return (
              <button
                key={p.id}
                data-project-id={p.id}
                onClick={() => select(p.id)}
                aria-current={active ? 'true' : undefined}
                className={`tap shrink-0 md:w-full flex items-center gap-2 px-2 py-2 text-start border ${
                  active ? 'bg-spidey border-lavender/60 text-onAccent' : 'border-transparent hover:bg-panel text-textDim'
                }`}
              >
                <PixelIcon name={p.icon} size={24} />
                <span className="min-w-0">
                  <span className="block font-pixel text-[11px] leading-snug truncate max-w-[180px]">{p.title[lang]}</span>
                  <span className={`hidden md:block text-[10px] truncate ${active ? 'text-onAccent/75' : 'text-lavender'}`}>{p.kind[lang]}</span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Case study */}
        <article key={project.id} className="flex-1 overflow-y-auto p-4 space-y-4 select-text animate-[fadeIn_.18s_ease-out]">
          <Cover project={project} title={project.title[lang]} />

          <header className="space-y-1.5">
            <span
              className="inline-block font-pixel text-[10px] uppercase tracking-wider px-1.5 py-0.5 border text-text"
              style={{ borderColor: project.accent, boxShadow: `inset 3px 0 0 ${project.accent}` }}
            >
              {project.kind[lang]}
            </span>
            <h3 className="font-pixel text-sm text-text">{project.title[lang]}</h3>
            <p className="text-sm text-lavender">{project.tagline[lang]}</p>
          </header>

          {project.context && (
            <section className="space-y-1">
              <h4 className="font-pixel text-[10px] uppercase tracking-wider text-yellow">{ui.problem}</h4>
              <p className="text-[13px] leading-relaxed">{project.context[lang]}</p>
            </section>
          )}

          <section className="space-y-1.5">
            <h4 className="font-pixel text-[10px] uppercase tracking-wider text-yellow">{ui.built}</h4>
            <ul className="space-y-1.5 text-[13px] leading-relaxed">
              {project.built[lang].map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-green shrink-0" aria-hidden="true">▸</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {project.video && (
            <section className="space-y-1.5">
              <h4 className="font-pixel text-[10px] uppercase tracking-wider text-yellow">{ui.demo}</h4>
              <video
                src={asset(project.video.src)}
                poster={project.video.poster ? asset(project.video.poster) : undefined}
                controls
                preload="none"
                playsInline
                className="w-full max-h-[320px] bg-shade border-2 border-slate"
              />
              {project.video.caption && <p className="text-[11px] text-lavender">{project.video.caption[lang]}</p>}
            </section>
          )}

          {project.gallery && project.gallery.length > 0 && (
            <section className="space-y-1.5">
              <h4 className="font-pixel text-[10px] uppercase tracking-wider text-yellow">{ui.photos}</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {project.gallery.map((g) => (
                  <a key={g.src} href={asset(g.src)} target="_blank" rel="noopener noreferrer" className="block border-2 border-slate hover:border-spidey">
                    <img src={asset(g.src)} alt={g.alt[lang]} loading="lazy" decoding="async" className="w-full aspect-video object-cover bg-panel2" />
                  </a>
                ))}
              </div>
            </section>
          )}

          <section className="win9x-box-recessed p-3 space-y-1">
            <h4 className="font-pixel text-[10px] uppercase tracking-wider text-green">{ui.result}</h4>
            <p className="text-[13px] leading-relaxed text-text">{project.outcome[lang]}</p>
          </section>

          {project.learned && project.learned[lang].length > 0 && (
            <section className="space-y-1.5">
              <h4 className="font-pixel text-[10px] uppercase tracking-wider text-yellow">{ui.learned}</h4>
              <ul className="space-y-1.5 text-[13px] leading-relaxed">
                {project.learned[lang].map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="text-green shrink-0" aria-hidden="true">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="space-y-1.5">
            <h4 className="font-pixel text-[10px] uppercase tracking-wider text-yellow">{ui.stack}</h4>
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tag) => (
                <span key={tag} className="font-mono text-[11px] px-2 py-0.5 bg-panel2 border border-slate/50 text-lavender">
                  {tag}
                </span>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap gap-2 pt-1">
            {project.relatedApp && (
              <button
                onClick={() => {
                  playClick();
                  openWindow(project.relatedApp!);
                }}
                className="tap inline-flex items-center gap-1 win9x-button win9x-button-spidey px-3 py-1.5 font-pixel text-[10px]"
              >
                <PixelIcon name={project.relatedApp} /> {project.relatedApp === 'car' ? ui.openCar : ui.openLab}
              </button>
            )}
            {project.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="tap inline-flex items-center gap-1 win9x-button px-3 py-1.5 font-pixel text-[10px] text-text"
              >
                <PixelIcon name="link" /> {link.label}
              </a>
            ))}
            {/* The generic profile link is hidden until projects have their own repo/demo links (audit C6). */}
            <button
              onClick={copyLink}
              className="tap inline-flex items-center gap-1 win9x-button px-3 py-1.5 font-pixel text-[10px] text-text"
            >
              <PixelIcon name={copy === 'copied' ? 'check' : 'copy'} /> {copy === 'copied' ? ui.copied : ui.copyLink}
            </button>
            <span role="status" aria-live="polite" className={copy === 'failed' ? 'self-center text-[11px] text-yellow' : 'sr-only'}>
              {copy === 'copied' ? ui.copied : copy === 'failed' ? ui.copyFailed : ''}
            </span>
          </div>
        </article>
      </div>
    </Window>
  );
};
