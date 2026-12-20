'use client';

import type React from 'react';

/**
 * Keyboard support for a WAI-ARIA tablist: ←/→ (mirrored in RTL), Home and End move the
 * selection and focus to the matching tab. Tabs need `id={`${prefix}-tab-${id}`}`.
 */
export const useTabKeys = <T extends string>(
  ids: readonly T[],
  current: T,
  select: (id: T) => void,
  prefix: string,
  dir: 'ltr' | 'rtl'
) => {
  return (e: React.KeyboardEvent) => {
    const i = ids.indexOf(current);
    const next = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const prev = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    let target: T | undefined;
    if (e.key === next) target = ids[(i + 1) % ids.length];
    else if (e.key === prev) target = ids[(i - 1 + ids.length) % ids.length];
    else if (e.key === 'Home') target = ids[0];
    else if (e.key === 'End') target = ids[ids.length - 1];
    if (!target) return;
    e.preventDefault();
    select(target);
    document.getElementById(`${prefix}-tab-${target}`)?.focus();
  };
};
