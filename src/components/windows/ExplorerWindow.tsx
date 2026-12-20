'use client';

import React, { useState } from 'react';
import { Window } from '../Window';
import { PixelIcon } from '@/components/PixelIcon';
import { useSound } from '@/context/SoundContext';
import { useLanguage } from '@/context/LanguageContext';
import { PROFILE } from '@/lib/profile';
import { asset } from '@/lib/asset';
import type { IconName } from '@/lib/pixel-icons';

type FileType = 'doc' | 'code' | 'image' | 'pdf';

type FileItem = {
  name: string;
  type: FileType;
  // Text files: the text shown in the preview. Image/PDF: a public path.
  content: string;
  contentAr?: string;
  summary?: { en: string; ar: string };
};

const ROOT = 'C:\\home\\adam\\';

const FILE_TREE: Record<'documents' | 'projects' | 'media', FileItem[]> = {
  documents: [
    {
      name: 'Bio_Summary.txt',
      type: 'doc',
      content:
        'Khoumari Adam — Embedded Systems Engineer · Builds with AI.\nMaster in Embedded Systems, Bouira University (final year, graduating summer 2027).\nPresident of Scientific Club Afaq (since 2024).\nArduino & Robotics Instructor at CLS Bouira (2024-2025).',
      contentAr:
        'خوماري آدم — مهندس أنظمة مدمجة · يبني بالذكاء الاصطناعي.\nماستر أنظمة مدمجة، جامعة البويرة (السنة الأخيرة، التخرج صيف 2027).\nرئيس النادي العلمي آفاق (منذ 2024).\nمدرّب آردوينو وروبوتيك في CLS البويرة (2024-2025).',
    },
    {
      name: 'Resume_EN.pdf',
      type: 'pdf',
      content: PROFILE.resumes.en.path,
      summary: {
        en: 'One-page résumé in English: embedded systems, ESP32, ML plant-type prediction, robotics workshops, Raspberry Pi servers.',
        ar: 'سيرة ذاتية من صفحة واحدة بالإنجليزية: أنظمة مدمجة، ESP32، توقّع نوع النبات بالتعلم الآلي، ورشات روبوتيك، خوادم Raspberry Pi.',
      },
    },
    {
      name: 'Resume_AR.pdf',
      type: 'pdf',
      content: PROFILE.resumes.ar.path,
      summary: { en: 'The same résumé in Arabic.', ar: 'السيرة الذاتية نفسها بالعربية.' },
    },
  ],
  projects: [
    {
      name: 'Smart_Irrigation.cpp',
      type: 'code',
      content:
        '// ESP32 Smart Irrigation System\n#include <WiFi.h>\n#include <FirebaseESP32.h>\n\nvoid setup() {\n  pinMode(SOIL_SENSOR_PIN, INPUT);\n  // ML model predicts the plant type from sensor readings\n}',
    },
    {
      name: 'RocketLeague_Robotics.cpp',
      type: 'code',
      content: '// ESP32 Autonomous Line Following & PWM Motor Driver\nvoid loop() {\n  readPIDSensors();\n  adjustMotorPWM();\n}',
    },
  ],
  media: [{ name: 'Pixel_Spider.png', type: 'image', content: '/mascot/idle-01.png' }],
};

type Dir = keyof typeof FILE_TREE;
const DIRS = Object.keys(FILE_TREE) as Dir[];

const ICON: Record<FileType, IconName> = { doc: 'resume', code: 'terminal', image: 'image', pdf: 'pdf' };

const UI = {
  en: {
    location: 'Location', folders: 'Folders', preview: 'Preview', open: 'Open PDF', download: 'Download',
    snippet: 'Illustrative snippet, not the full firmware.', empty: 'This folder is empty.', pick: 'Select a file to preview it.',
    dirs: { documents: 'documents', projects: 'projects', media: 'media' },
  },
  ar: {
    location: 'الموقع', folders: 'المجلدات', preview: 'معاينة', open: 'فتح PDF', download: 'تحميل',
    snippet: 'مقتطف توضيحي، وليس البرنامج الكامل.', empty: 'هذا المجلد فارغ.', pick: 'اختر ملفاً لمعاينته.',
    dirs: { documents: 'المستندات', projects: 'المشاريع', media: 'الوسائط' },
  },
} as const;

// Sizes are measured from what the preview shows, so they never claim a file that isn't there.
const textSize = (s: string) => `${(new TextEncoder().encode(s).length / 1024).toFixed(1)} KB`;

const FilePreview: React.FC<{ file: FileItem }> = ({ file }) => {
  const { lang } = useLanguage();
  const ui = UI[lang];
  if (file.type === 'image') {
    return (
      <div className="flex justify-center p-2">
        <img src={asset(file.content)} alt="Pixel Spider" className="w-32 h-32 object-contain border border-slate pixel-art" />
      </div>
    );
  }
  if (file.type === 'pdf') {
    const href = asset(file.content);
    return (
      <div className="space-y-3">
        <p className="text-textDim leading-relaxed">{file.summary?.[lang]}</p>
        <div className="flex flex-wrap gap-2">
          <a href={href} target="_blank" rel="noopener noreferrer" className="win9x-button win9x-button-spidey px-3 min-h-11 inline-flex items-center gap-2 font-pixel text-[10px]">
            <PixelIcon name="link" /> {ui.open}
          </a>
          <a href={href} download className="win9x-button px-3 min-h-11 inline-flex items-center gap-2 font-pixel text-[10px] text-text">
            <PixelIcon name="download" /> {ui.download}
          </a>
        </div>
      </div>
    );
  }
  const text = lang === 'ar' && file.contentAr ? file.contentAr : file.content;
  return (
    <>
      <pre dir={file.type === 'code' ? 'ltr' : undefined} className="text-green leading-relaxed whitespace-pre-wrap text-start">
        {text}
      </pre>
      {file.type === 'code' && <p className="mt-2 text-[11px] text-textDim">{ui.snippet}</p>}
    </>
  );
};

export const ExplorerWindow: React.FC = () => {
  const { playClick } = useSound();
  const { lang } = useLanguage();
  const ui = UI[lang];
  const [dir, setDir] = useState<Dir>('documents');
  const [selected, setSelected] = useState<FileItem | null>(FILE_TREE.documents[0]);
  const files = FILE_TREE[dir];

  const selectDir = (d: Dir) => {
    playClick();
    setDir(d);
    setSelected(FILE_TREE[d][0] ?? null);
  };

  return (
    <Window id="explorer">
      <div className="flex flex-col h-full gap-3 font-body text-textDim">
        {/* Address bar */}
        <div className="win9x-box-recessed p-2 bg-panel2 flex items-center gap-2 border border-slate font-mono text-xs min-w-0">
          <span className="text-yellow shrink-0">{ui.location}:</span>
          <bdi dir="ltr" className="text-green font-bold truncate">
            {ROOT}
            {dir}
          </bdi>
        </div>

        {/* Folders stack above the files on phones, sit beside them on wider screens. */}
        <div className="flex flex-col md:flex-row flex-1 gap-3 min-h-[280px]">
          <nav aria-label={ui.folders} className="md:w-48 shrink-0 win9x-box-recessed p-2 bg-panel2 font-pixel text-[11px] border border-slate">
            <p className="hidden md:block text-lavender mb-2 uppercase tracking-wider text-[10px]">{ui.folders}</p>
            <div className="flex md:flex-col gap-1 overflow-x-auto">
              {DIRS.map((d) => (
                <button
                  key={d}
                  onClick={() => selectDir(d)}
                  aria-pressed={dir === d}
                  className={`shrink-0 md:w-full text-start px-2 min-h-11 flex items-center gap-1.5 ${
                    dir === d ? 'bg-spidey text-onAccent font-bold' : 'hover:bg-panel text-textDim'
                  }`}
                >
                  <PixelIcon name="folder-open" />
                  <span className="truncate">{ui.dirs[d]}</span>
                </button>
              ))}
            </div>
          </nav>

          <div className="flex-1 min-w-0 flex flex-col gap-3">
            <div className="win9x-box-recessed p-2 bg-panel2 grid grid-cols-1 sm:grid-cols-2 gap-2 border border-slate">
              {files.length === 0 && <p className="p-2 text-xs">{ui.empty}</p>}
              {files.map((file) => {
                const isSelected = selected?.name === file.name;
                return (
                  <button
                    key={file.name}
                    onClick={() => {
                      playClick();
                      setSelected(file);
                    }}
                    aria-pressed={isSelected}
                    className={`p-2 min-h-11 border flex items-center gap-2 text-start font-mono text-xs ${
                      isSelected ? 'border-spidey bg-spidey/20 text-text' : 'border-slate/40 hover:bg-panel text-textDim'
                    }`}
                  >
                    <PixelIcon name={ICON[file.type]} className="shrink-0" />
                    <span className="min-w-0">
                      <bdi dir="ltr" className="block font-bold truncate">
                        {file.name}
                      </bdi>
                      <span className="block text-[10px] text-lavender">
                        {file.type === 'pdf' || file.type === 'image' ? file.type.toUpperCase() : textSize(file.content)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <section aria-live="polite" className="win9x-box-recessed p-3 bg-base border border-spidey flex-1 overflow-y-auto font-mono text-xs">
              {selected ? (
                <>
                  <h3 className="text-yellow font-pixel text-[10px] mb-2 border-b border-slate/30 pb-1">
                    {ui.preview}: <bdi dir="ltr">{selected.name}</bdi>
                  </h3>
                  <FilePreview file={selected} />
                </>
              ) : (
                <p>{ui.pick}</p>
              )}
            </section>
          </div>
        </div>
      </div>
    </Window>
  );
};
