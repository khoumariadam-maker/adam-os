// What this fighter and his moves are called. Every one of the 26 moves needs a short name in both languages, in the
// spirit of Adam OS: real computer words that also say what the blow feels like.
import type { Names } from './types';

export const CRON_NAMES: Record<'en' | 'ar', Names> = {
  en: {
    name: 'Cron', form: 'Leap Second',
    about: 'A swordsman who fights on a schedule. Some of his cuts land a second later.',
    moves: {
      light1: 'On the Dot', light2: 'Second Hand', light3: 'Double Booked', light4: 'Round the Clock',
      heavy: 'Minute Hand', heavy2: 'Hour Hand', heavy3: 'Full Rotation', smash: 'Mainspring',
      launch: 'High Noon', mixA: 'Quarter Past', mixB: 'Five to Twelve', mixC: 'Half Past', mixD: 'Overtime',
      sweep: 'Low Tick', lunge: 'Early Arrival', ram: 'Rush Hour',
      airLight: 'Split Second', airLight2: 'Time Flies', airLight3: 'Wind Up', airHeavy: 'Deadline', airMix: 'Fast Forward',
      shot: 'Tick', special: 'Scheduled Task', beam: 'Time Slice', super: 'Midnight', final: 'Year 2038',
    },
  },
  ar: {
    name: 'كرون', form: 'الثانية الكبيسة',
    about: 'مبارز يقاتل حسب الجدول. بعض ضرباته تصل بعد ثانية.',
    moves: {
      light1: 'في الموعد تمامًا', light2: 'عقرب الثواني', light3: 'موعدان معًا', light4: 'على مدار الساعة',
      heavy: 'عقرب الدقائق', heavy2: 'عقرب الساعات', heavy3: 'دورة كاملة', smash: 'النابض الرئيسي',
      launch: 'عزّ الظهيرة', mixA: 'والربع', mixB: 'الثانية عشرة إلا خمسًا', mixC: 'والنصف', mixD: 'وقت إضافي',
      sweep: 'تكّة منخفضة', lunge: 'وصول مبكر', ram: 'ساعة الذروة',
      airLight: 'جزء من الثانية', airLight2: 'الوقت يطير', airLight3: 'شدّ النابض', airHeavy: 'الموعد النهائي', airMix: 'تقديم سريع',
      shot: 'تكّة', special: 'مهمة مجدولة', beam: 'شريحة زمنية', super: 'منتصف الليل', final: 'عام 2038',
    },
  },
};
