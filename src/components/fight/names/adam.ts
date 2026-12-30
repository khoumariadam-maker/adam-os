// What this fighter and his moves are called. Every one of the 26 moves needs a short name in both languages, in the
// spirit of Adam OS: real computer words that also say what the blow feels like.
import { ltr, type Names } from './types';

export const ADAM_NAMES: Record<'en' | 'ar', Names> = {
  en: {
    name: 'Adam', form: 'Root',
    about: 'Embedded engineer. ESP32 glove, hot soldering iron. Good at everything except going to bed.',
    moves: {
      light1: 'Probe', light2: 'Hot Tip', light3: 'Interrupt', light4: 'Reboot',
      heavy: 'Breakpoint', heavy2: 'Heat Sink', heavy3: 'Force Push', smash: 'Hard Fault',
      launch: 'Pull-Up', mixA: 'Short Circuit', mixB: 'Full Bridge', mixC: 'Cold Joint', mixD: 'Reflow',
      sweep: 'Ground Loop', lunge: 'Fast Boot', ram: 'Bus Crash',
      airLight: 'Hot Swap', airLight2: 'Jumper Wire', airLight3: 'Debounce', airHeavy: 'Pull-Down', airMix: 'Flyback',
      shot: 'Solder Shot', special: 'Flux Trap', beam: 'Serial Burst', super: 'Ground Fault', final: 'Mains Voltage',
    },
  },
  ar: {
    name: 'آدم', form: 'صلاحيات الجذر',
    about: `مهندس أنظمة مدمجة. قفاز ${ltr('ESP32')} وكاوية لحام ساخنة. يجيد كل شيء إلا النوم باكرًا.`,
    moves: {
      light1: 'مجسّ', light2: 'رأس الكاوية', light3: 'مقاطعة', light4: 'إعادة إقلاع',
      heavy: 'نقطة توقّف', heavy2: 'مشتّت الحرارة', heavy3: 'دفع بالقوة', smash: 'عطل فادح',
      launch: 'مقاومة الرفع', mixA: 'ماس كهربائي', mixB: 'الجسر الكامل', mixC: 'لحام بارد', mixD: 'إعادة الصهر',
      sweep: 'حلقة أرضية', lunge: 'إقلاع سريع', ram: 'تصادم الناقل',
      airLight: 'تبديل ساخن', airLight2: 'سلك توصيل', airLight3: 'منع الارتداد', airHeavy: 'مقاومة الخفض', airMix: 'جهد عكسي',
      shot: 'طلقة القصدير', special: 'فخ معجون اللحام', beam: 'دفقة تسلسلية', super: 'العطل الأرضي', final: 'جهد الشبكة',
    },
  },
};
