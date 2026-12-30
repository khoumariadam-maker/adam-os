// What this fighter and his moves are called. Every one of the 26 moves needs a short name in both languages, in the
// spirit of Adam OS: real computer words that also say what the blow feels like.
import type { Names } from './types';

export const WATCHDOG_NAMES: Record<'en' | 'ar', Names> = {
  en: {
    name: 'Watchdog', form: 'Off the Leash',
    about: 'A watchdog timer that grew legs. Slow, stubborn, and it hurts. What it cannot reach, it fetches.',
    moves: {
      light1: 'Tick', light2: 'Tock', light3: 'Timeout', light4: 'Kick',
      heavy: 'Cold Boot', heavy2: 'Brownout', heavy3: 'Power Cycle', smash: 'Shutdown',
      launch: 'Up, Boy', mixA: 'Bark', mixB: 'Guard Duty', mixC: 'Heel', mixD: 'Stay Down',
      sweep: 'Roll Over', lunge: 'Bootstrap', ram: 'Heavy Load',
      airLight: 'Down Time', airLight2: 'Fall Back', airLight3: 'Latch', airHeavy: 'System Down', airMix: 'Go Get It',
      shot: 'Reset Pulse', special: 'Fetch', beam: 'Heartbeat', super: 'Hard Reset', final: 'Factory Reset',
    },
  },
  ar: {
    name: 'كلب الحراسة', form: 'بلا مقود',
    about: 'مؤقّت مراقبة نبتت له أرجل. بطيء وعنيد، وضربته موجعة. وما لا يصل إليه يجلبه إليه.',
    moves: {
      light1: 'تِك', light2: 'تَك', light3: 'انتهت المهلة', light4: 'ركلة المؤقّت',
      heavy: 'إقلاع بارد', heavy2: 'هبوط الجهد', heavy3: 'دورة الطاقة', smash: 'إيقاف التشغيل',
      launch: 'قف!', mixA: 'نباح', mixB: 'نوبة حراسة', mixC: 'إلى جانبي', mixD: 'ابقَ أرضًا',
      sweep: 'تدحرج', lunge: 'إقلاع ذاتي', ram: 'حمل ثقيل',
      airLight: 'وقت التوقّف', airLight2: 'خطة بديلة', airLight3: 'إحكام القفل', airHeavy: 'سقوط النظام', airMix: 'أحضِره!',
      shot: 'نبضة إعادة الضبط', special: 'جلب', beam: 'نبض القلب', super: 'إعادة تشغيل قسرية', final: 'ضبط المصنع',
    },
  },
};
