// Pixel Spider's wardrobe. A skin is a set of colours for the parts of the character, plus an
// optional accessory. The colours are swapped inside the PNG palette in the browser
// (recolour.ts), so every skin works with every animation without extra image files;
// accessories change the outline, so those have their own strips (public/mascot/v3/<outfit>/).

import type { TrophyId } from '@/lib/trophies';

export type Outfit = '' | 'headphones' | 'gradcap' | 'goggles' | 'crown';

// Must match the first block of PALETTE in scripts/mascot/px.py.
export const PART_RGB = {
  mask: '131219', maskNavy: '23264a', web: '3a45dc', webDark: '232a86', hair: '3d2a20',
  hairMid: '4e372a', hairLight: '6b5142', hairDeep: '231412', hood: 'eee7d6', hoodMid: 'd5ccbd', hoodDark: 'a89d8d',
  seam: 'b58e79', seamDark: '806e67', shirt: '1a1922', pants: '262a48', pantsLight: '39406a',
  pantsDark: '191b30', eye: 'fefefe', eyeShade: 'c9cdee', shoe: 'f4f1ea', shoeDark: 'a9a6b8',
  acc: '212cf5', accDark: '161d9a', accLight: 'c3c6ee', gold: 'ffe55d', goldDark: 'c9a227',
} as const;

export type Part = keyof typeof PART_RGB;

export interface Skin {
  id: string;
  name: { en: string; ar: string };
  note: { en: string; ar: string };
  outfit: Outfit;
  colours?: Partial<Record<Part, string>>;
  /** Darkest to lightest: maps every colour by brightness, like a monochrome screen. */
  mono?: readonly string[];
  /** Locked until this trophy is won. */
  trophy?: TrophyId;
}

export const DEFAULT_SKIN = 'classic';

export const SKINS: Skin[] = [
  {
    id: 'classic',
    name: { en: 'Original', ar: 'الأصلي' },
    note: { en: 'Cream jacket, cobalt thread.', ar: 'سترة كريمية وخيوط كوبالت.' },
    outfit: '',
  },
  {
    id: 'night-shift',
    name: { en: 'Night Shift', ar: 'وردية الليل' },
    note: { en: 'For debugging after midnight.', ar: 'لتصحيح الأخطاء بعد منتصف الليل.' },
    outfit: '',
    colours: {
      shoe: 'c3c6ed',
      hood: '2b3064', hoodMid: '21254f', hoodDark: '181b3b', seam: '727bf0', seamDark: '3f47b0',
      web: 'c3c6ed', webDark: '727bd0', eye: 'dfe2ff', shirt: '212cf4', pants: '0d0f24',
    },
  },
  {
    id: 'pcb',
    name: { en: 'Circuit Board', ar: 'لوحة إلكترونية' },
    note: { en: 'Green solder mask, copper traces.', ar: 'طلاء أخضر ومسارات نحاسية.' },
    outfit: '',
    colours: {
      shoe: 'e0a050',
      hood: '1f8f5c', hoodMid: '187449', hoodDark: '115637', seam: 'f0b860', seamDark: 'c98a3a',
      mask: '0c2a1d', maskNavy: '0f3b28', web: 'e0a050', webDark: '9a6428', eye: 'ffe55c', shirt: '0c2a1d', pants: '123524',
    },
  },
  {
    id: 'maker',
    name: { en: 'Maker', ar: 'الصانع' },
    note: { en: 'Goggles up, soldering iron warm.', ar: 'النظارات مرفوعة وكاوية اللحام ساخنة.' },
    outfit: 'goggles',
    colours: {
      shoe: 'e8b23c',
      hood: 'e8b23c', hoodMid: 'cf9628', hoodDark: 'a87518', seam: '5e3b28', seamDark: '4a2c1c',
      web: 'e8b23c', webDark: '8a641c', shirt: '4a4a5a', pants: '2c3450', acc: '4a4a5a', accDark: '2c2c38', accLight: 'b0b3bc', gold: '72ffb4', goldDark: '3cc486',
    },
  },
  {
    id: 'dj',
    name: { en: 'Late Set', ar: 'حفلة متأخرة' },
    note: { en: 'Pink headphones, black jacket.', ar: 'سماعات وردية وسترة سوداء.' },
    outfit: 'headphones',
    colours: {
      shoe: 'ff3a66',
      hood: '34303f', hoodMid: '29262f', hoodDark: '1e1c24', seam: 'ff3a66', seamDark: 'b0284a',
      web: 'c3c6ed', webDark: '6d70a0', shirt: 'ff8fb1', pants: '1b1a24', acc: 'ff3a66', accDark: 'b0284a', accLight: 'ffb3c6',
    },
  },
  {
    id: 'graduate',
    name: { en: 'Graduate', ar: 'الخرّيج' },
    note: { en: 'Cap, gown and a gold tassel.', ar: 'قبعة وثوب وشرّابة ذهبية.' },
    outfit: 'gradcap',
    colours: {
      shoe: '2a2a36',
      hood: '1d2496', hoodMid: '181d78', hoodDark: '12165a', seam: 'ffe55c', seamDark: 'c9a227',
      web: '727bf0', webDark: '3f47b0', shirt: 'eee7d6', pants: '12165a', acc: '1d2496', accDark: '12165a', accLight: '727bf0',
    },
  },
  {
    id: 'home-kit',
    name: { en: 'Home Kit', ar: 'طقم البلد' },
    note: { en: 'Green and white, from Bouira.', ar: 'أخضر وأبيض، من البويرة.' },
    outfit: '',
    colours: {
      shoe: 'ffffff',
      hood: 'ffffff', hoodMid: 'dfe6e2', hoodDark: 'b9c7bf', seam: '1f8f5c', seamDark: '14663f',
      mask: '0e4a30', maskNavy: '0a3824', web: 'ffffff', webDark: '9fd0b6', shirt: 'ff3a66', pants: '1f8f5c',
    },
  },
  {
    id: 'blueprint',
    name: { en: 'Blueprint', ar: 'مخطط هندسي' },
    note: { en: 'White lines on drafting blue.', ar: 'خطوط بيضاء على أزرق المخططات.' },
    outfit: '',
    colours: {
      shoe: 'ffffff',
      hood: '3a5fe0', hoodMid: '2f4fc4', hoodDark: '243e9e', seam: 'ffffff', seamDark: 'c3c6ed',
      mask: '1b2f86', maskNavy: '16276e', web: 'ffffff', webDark: '9db0f5', hair: '1f3392', hairMid: '2a41ad', hairLight: '6f8bf0', hairDeep: '16246a',
      shirt: '16276e', pants: '1b2f86',
    },
  },
  {
    id: 'handheld',
    name: { en: 'Pocket LCD', ar: 'شاشة الجيب' },
    note: { en: 'Four shades of green.', ar: 'أربع درجات من الأخضر.' },
    outfit: '',
    mono: ['1b2a12', '3f5a24', '86a03c', 'cbd96e'],
    trophy: 'arcade',
  },
  {
    id: 'amber',
    name: { en: 'Amber Terminal', ar: 'طرفية كهرمانية' },
    note: { en: 'One phosphor, all glow.', ar: 'فوسفور واحد وتوهج كامل.' },
    outfit: 'headphones',
    mono: ['1a0c00', '6b3a00', 'd98200', 'ffc14d'],
    trophy: 'bench',
  },
  {
    id: 'overclock',
    name: { en: 'Overclocked', ar: 'كسر السرعة' },
    note: { en: 'The golden hair stays on.', ar: 'الشعر الذهبي يبقى دائمًا.' },
    outfit: '',
    colours: {
      shoe: 'ffe55c',
      hair: 'd8a32a', hairMid: 'ffe55c', hairLight: 'fff6b8', hairDeep: '8a5a12',
      hood: '212cf4', hoodMid: '1a22c0', hoodDark: '141a90', seam: 'ffe55c', seamDark: 'd8a32a',
      web: 'ffe55c', webDark: 'd8a32a', eye: 'fff6b8', shirt: 'ffe55c', pants: '1a1922',
    },
    trophy: 'debugger',
  },
  {
    id: 'gold',
    name: { en: 'Gold Plated', ar: 'مطلي بالذهب' },
    note: { en: 'For finding every trophy.', ar: 'لمن يجمع كل الكؤوس.' },
    outfit: 'crown',
    colours: {
      shoe: 'ffd84a',
      hood: 'ffd84a', hoodMid: 'e0b02c', hoodDark: 'b58518', seam: '8a5a10', seamDark: '6b440a',
      mask: '2a1c06', maskNavy: '3b290c', web: 'ffd84a', webDark: 'b58518', eye: 'fff6cf', shirt: '2a1c06', pants: '3b290c',
    },
    trophy: 'collector',
  },
];

export const skinById = (id: string | undefined): Skin => SKINS.find((s) => s.id === id) ?? SKINS[0];
