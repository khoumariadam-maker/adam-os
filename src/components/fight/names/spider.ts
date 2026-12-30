// What this fighter and his moves are called. Every one of the 26 moves needs a short name in both languages, in the
// spirit of Adam OS: real computer words that also say what the blow feels like.
import type { Names } from './types';

export const SPIDER_NAMES: Record<'en' | 'ar', Names> = {
  en: {
    name: 'Pixel Spider', form: 'Webmaster',
    about: 'The mascot. Fast, light, never where you just hit.',
    moves: {
      light1: 'Click', light2: 'Double Click', light3: 'Right Click', light4: 'Hard Refresh',
      heavy: 'Scroll Wheel', heavy2: 'Hyperlink', heavy3: 'Redirect', smash: '404',
      launch: 'Scroll Up', mixA: 'Back Button', mixB: 'Infinite Scroll', mixC: 'Pop-Up', mixD: 'Drag and Drop',
      sweep: 'Dead Link', lunge: 'Quick Link', ram: 'Traffic Spike',
      airLight: 'Hover', airLight2: 'Tap', airLight3: 'Swipe', airHeavy: 'Drop-Down', airMix: 'New Tab',
      shot: 'Sticky Packet', special: 'Trip Wire', beam: 'Thread Pool', super: 'World Wide Wrap', final: 'Site Takedown',
    },
  },
  ar: {
    name: 'العنكبوت', form: 'سيّد الشبكة',
    about: 'تميمة النظام. سريع وخفيف، ولا يبقى حيث ضربته.',
    moves: {
      light1: 'نقرة', light2: 'نقرة مزدوجة', light3: 'نقرة يمنى', light4: 'تحديث إجباري',
      heavy: 'عجلة التمرير', heavy2: 'رابط تشعّبي', heavy3: 'إعادة توجيه', smash: 'خطأ 404',
      launch: 'تمرير لأعلى', mixA: 'زر الرجوع', mixB: 'تمرير بلا نهاية', mixC: 'نافذة منبثقة', mixD: 'سحب وإفلات',
      sweep: 'رابط معطّل', lunge: 'رابط سريع', ram: 'ذروة الزيارات',
      airLight: 'تحويم', airLight2: 'لمسة', airLight3: 'سحبة', airHeavy: 'قائمة منسدلة', airMix: 'تبويب جديد',
      shot: 'الحزمة اللاصقة', special: 'سلك التعثّر', beam: 'حزمة الخيوط', super: 'اللفّة العنكبوتية', final: 'إسقاط الموقع',
    },
  },
};
