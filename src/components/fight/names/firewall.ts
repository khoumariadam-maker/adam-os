// What this fighter and his moves are called. Every one of the 26 moves needs a short name in both languages, in the
// spirit of Adam OS: real computer words that also say what the blow feels like.
import type { Names } from './types';

export const FIREWALL_NAMES: Record<'en' | 'ar', Names> = {
  en: {
    name: 'Firewall', form: 'No Exceptions',
    about: 'A gate that learned to walk. Take a hit to give one back.',
    moves: {
      light1: 'Knock Knock', light2: 'Who Is It', light3: 'No Entry', light4: 'Slammed Door',
      heavy: 'First Course', heavy2: 'Second Course', heavy3: 'Load-Bearing', smash: 'Closing Time',
      launch: 'Backdraft', mixA: 'Rule One', mixB: 'Rule Set', mixC: 'Drop Packet', mixD: 'Blocklist',
      sweep: 'Doorstep', lunge: 'House Call', ram: 'Forced Entry',
      airLight: 'Loose Brick', airLight2: 'Falling Tile', airLight3: 'Raised Threshold', airHeavy: 'Cornerstone', airMix: 'Open Flue',
      shot: 'Hot Brick', special: 'Access Denied', beam: 'Open Port', super: 'Deny All', final: 'Total Lockdown',
    },
  },
  ar: {
    name: 'الجدار الناري', form: 'بلا استثناءات',
    about: 'بوابة تعلّمت المشي. يتلقى الضربة ليردّها.',
    moves: {
      light1: 'طرقٌ على الباب', light2: 'من الطارق؟', light3: 'ممنوع الدخول', light4: 'صفعة الباب',
      heavy: 'الصف الأول', heavy2: 'الصف الثاني', heavy3: 'جدار حامل', smash: 'انتهى الدوام',
      launch: 'ارتداد اللهب', mixA: 'القاعدة الأولى', mixB: 'مجموعة القواعد', mixC: 'إسقاط الحزمة', mixD: 'قائمة الحظر',
      sweep: 'عتبة الباب', lunge: 'زيارة منزلية', ram: 'اقتحام',
      airLight: 'طوبة سائبة', airLight2: 'قرميدة ساقطة', airLight3: 'رفع العتبة', airHeavy: 'حجر الأساس', airMix: 'فتحة المدخنة',
      shot: 'طوبة ساخنة', special: 'الوصول مرفوض', beam: 'منفذ مفتوح', super: 'رفض الجميع', final: 'إغلاق تام',
    },
  },
};
