// What this fighter and his moves are called. Every one of the 26 moves needs a short name in both languages, in the
// spirit of Adam OS: real computer words that also say what the blow feels like.
import type { Names } from './types';

export const NULL_NAMES: Record<'en' | 'ar', Names> = {
  en: {
    name: 'Null', form: 'Segfault',
    about: 'A process that should have exited. It vanishes when it dashes, and what it leaves behind goes off.',
    moves: {
      light1: 'Nibble', light2: 'Stray Bit', light3: 'Bad Read', light4: 'Exit Code',
      heavy: 'Overwrite', heavy2: 'Overrun', heavy3: 'Access Violation', smash: 'Stack Smash',
      launch: 'Overflow', mixA: 'Off by One', mixB: 'Race Condition', mixC: 'Double Free', mixD: 'Fork Bomb',
      sweep: 'Underflow', lunge: 'Wild Jump', ram: 'Page Fault',
      airLight: 'Floating Point', airLight2: 'Rounding Error', airLight3: 'Truncate', airHeavy: 'Divide by Zero', airMix: 'Unhandled',
      shot: 'Dangling Pointer', special: 'Use After Free', beam: 'Stack Trace', super: 'Kernel Panic', final: 'Core Dump',
    },
  },
  ar: {
    name: 'نَل', form: 'خطأ الذاكرة',
    about: 'عملية كان يجب أن تنتهي. يختفي حين يندفع، وما يتركه خلفه ينفجر.',
    moves: {
      light1: 'قضمة', light2: 'بِت شارد', light3: 'قراءة فاسدة', light4: 'رمز الخروج',
      heavy: 'كتابة فوقية', heavy2: 'تجاوز الحد', heavy3: 'دخول ممنوع', smash: 'تحطيم المكدّس',
      launch: 'فيضان', mixA: 'خطأ بواحد', mixB: 'سباق العمليات', mixC: 'تحرير مزدوج', mixD: 'قنبلة التفرّع',
      sweep: 'تحت الصفر', lunge: 'قفزة طائشة', ram: 'صفحة مفقودة',
      airLight: 'فاصلة عائمة', airLight2: 'خطأ تقريب', airLight3: 'اقتطاع', airHeavy: 'قسمة على صفر', airMix: 'خطأ بلا معالِج',
      shot: 'المؤشر التائه', special: 'استعمال بعد التحرير', beam: 'أثر الاستدعاءات', super: 'ذعر النواة', final: 'تفريغ الذاكرة',
    },
  },
};
