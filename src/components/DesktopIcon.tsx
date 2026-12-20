'use client';

import React, { useRef } from 'react';
import { APP_BLURB, WindowId } from '@/lib/apps';
import { asset } from '@/lib/asset';
import { useLanguage } from '@/context/LanguageContext';

interface DesktopIconProps {
  id: WindowId;
  label: string;
  iconSrc: string;
  isSelected: boolean;
  onSelect: (id: WindowId, additive: boolean) => void;
  onOpen: (id: WindowId) => void;
  /** Phone home screen: one tap opens, whatever input the browser reports. */
  tapToOpen?: boolean;
}

export const DesktopIcon: React.FC<DesktopIconProps> = ({ id, label, iconSrc, isSelected, onSelect, onOpen, tapToOpen = false }) => {
  // iOS Safari reports taps as mouse clicks (WebKit bug 282988), so remember the pointer from pointerdown.
  const lastPointer = useRef<string>('mouse');
  const { t, lang } = useLanguage();
  const tipId = `icon-tip-${id}`;
  return (
    <button
      type="button"
      data-icon-id={id}
      aria-label={t.a11y.openApp.replace('{app}', label)}
      aria-describedby={tapToOpen ? undefined : tipId}
      onPointerDown={(e) => {
        e.stopPropagation();
        lastPointer.current = e.pointerType;
      }}
      onClick={(e) => {
        e.stopPropagation();
        // Touch: one tap opens (like a phone). Mouse: click selects, double-click opens.
        const pointer = lastPointer.current;
        lastPointer.current = 'mouse';
        if (tapToOpen || pointer === 'touch' || pointer === 'pen') onOpen(id);
        else onSelect(id, e.ctrlKey || e.metaKey);
      }}
      onDoubleClick={() => onOpen(id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onOpen(id);
        }
      }}
      className="group relative flex flex-col items-center justify-start gap-1 p-1.5 w-[88px] md:w-[96px] h-[88px] md:h-[92px] outline-none focus-visible:outline-dotted focus-visible:outline-2 focus-visible:outline-lavender"
    >
      <span className="relative w-12 h-12 md:w-11 md:h-11 flex items-center justify-center">
        <img
          src={asset(iconSrc)}
          alt=""
          draggable={false}
          className="w-full h-full object-contain pixel-art drop-shadow-[2px_2px_0_rgba(0,0,0,0.7)] transition-transform group-hover:-translate-y-0.5"
        />
        {/* Win98 selection: a dithered accent tint clipped to the icon's own shape */}
        {isSelected && (
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-spidey/60 pointer-events-none"
            style={{
              maskImage: `url(${asset(iconSrc)})`,
              WebkitMaskImage: `url(${asset(iconSrc)})`,
              maskSize: 'contain',
              WebkitMaskSize: 'contain',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
              maskPosition: 'center',
              WebkitMaskPosition: 'center',
            }}
          />
        )}
      </span>
      <span
        className={`icon-label font-pixel leading-tight text-center px-1 line-clamp-2 ${
          label.length > 9 ? 'text-xs tracking-tight md:text-[10px]' : 'text-xs md:text-[11px]'
        } ${
          isSelected ? 'bg-spidey text-onAccent outline-dotted outline-1 outline-lavender' : 'text-white'
        }`}
      >
        {label}
      </span>
      {/* Win9x-style tooltip: after a short hover, or straight away on keyboard focus (see .icon-tip). */}
      {!tapToOpen && (
        <span
          id={tipId}
          role="tooltip"
          className="icon-tip absolute top-2 start-full ms-1 z-10 w-max max-w-[200px] px-2 py-1 bg-base text-text border border-text text-[11px] leading-snug text-start pointer-events-none shadow-[2px_2px_0_rgba(0,0,0,0.6)]"
        >
          {APP_BLURB[id][lang]}
        </span>
      )}
    </button>
  );
};
