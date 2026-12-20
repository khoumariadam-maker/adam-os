// What the HTML file contains before JavaScript runs: crawlers, link previews, no-JS visitors and slow
// phones see who this is and how to reach him. It matches the boot screen's first frame, so when the
// app takes over (boot for first visits, desktop for returning ones) the switch reads as part of the boot.
import React from 'react';
import { PROFILE } from '@/lib/profile';
import { asset } from '@/lib/asset';

const link = 'underline underline-offset-4 decoration-green/50 hover:text-text';

export const StaticShell: React.FC = () => (
  <div lang="en" dir="ltr" className="theme-dark fixed inset-0 bg-black text-green font-mono flex flex-col p-4 md:p-8">
    <div className="flex justify-between items-center border-b border-green/30 pb-2">
      <span className="font-pixel text-[10px] md:text-xs text-lavender tracking-wider">ADAM_OS // SYSTEM_BOOT</span>
    </div>
    <div className="my-4 space-y-2 text-xs md:text-sm leading-relaxed">
      <h1 className="text-text text-base md:text-lg">{PROFILE.name}</h1>
      <p>
        {PROFILE.role} · {PROFILE.location}
      </p>
      <p className="text-lavender">
        A playable Windows 98-style desktop with project case studies, a simulated ESP32 irrigation dashboard, a simulated in-car OBD-II dashboard, a 3D breadboard and the résumé.
      </p>
      <noscript>
        <p className="text-yellow">Adam OS needs JavaScript. The plain résumé below works without it.</p>
      </noscript>
      <p aria-hidden className="pt-1">
        &gt; loading<span className="inline-block w-2 h-4 bg-green align-middle ms-1" />
      </p>
    </div>
    <nav aria-label="Contact" className="flex flex-wrap gap-x-6 gap-y-2 text-xs md:text-sm text-yellow">
      <a href={asset('/resume/')} className={link}>
        Plain résumé
      </a>
      <a href={`mailto:${PROFILE.email}`} className={link}>
        {PROFILE.email}
      </a>
      <a href={PROFILE.github} className={link} rel="noopener noreferrer">
        GitHub
      </a>
      {PROFILE.linkedin && (
        <a href={PROFILE.linkedin} className={link} rel="noopener noreferrer">
          LinkedIn
        </a>
      )}
    </nav>
  </div>
);
