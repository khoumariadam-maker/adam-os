'use client';

import React from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { Window } from '../Window';
import { useLanguage } from '@/context/LanguageContext';
import { LANGUAGES, SKILL_GROUPS } from '@/lib/content/skills';

export const SkillsWindow: React.FC = () => {
  const { lang } = useLanguage();

  return (
    <Window id="skills">
      <div className="space-y-4 select-text">
        <p className="text-[13px] text-lavender">
          {lang === 'ar'
            ? 'كل مهارة هنا مرتبطة بمكان استعملتها فيه فعلاً.'
            : 'No made-up percentages — every skill here points to where I actually used it.'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SKILL_GROUPS.map((group) => (
            <section key={group.title.en} className="win9x-box-recessed p-3 space-y-2">
              <h3 className="flex items-center gap-2 font-pixel text-xs text-text border-b border-slate/30 pb-1.5">
                <PixelIcon name={group.glyph} />
                {group.title[lang]}
              </h3>
              <ul className="space-y-1.5">
                {group.skills.map((skill) => (
                  <li key={skill.name} className="leading-snug">
                    <span className="font-mono text-[12px] text-green">{skill.name}</span>
                    <span className="block text-[11px] text-textDim/80">{skill.usedIn[lang]}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <section className="win9x-box-recessed p-3 space-y-2">
            <h3 className="flex items-center gap-2 font-pixel text-xs text-text border-b border-slate/30 pb-1.5">
              <PixelIcon name="language" />
              {lang === 'ar' ? 'اللغات' : 'Languages'}
            </h3>
            <ul className="space-y-1.5">
              {LANGUAGES.map((l) => (
                <li key={l.name.en} className="flex justify-between text-[12px]">
                  <span className="text-text">{l.name[lang]}</span>
                  <span className="text-lavender">{l.level[lang]}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </Window>
  );
};
