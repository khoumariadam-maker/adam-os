// What this fighter and her moves are called. Every one of the 26 moves needs a short name in both languages, in the
// spirit of Adam OS: real words of the switchboard that also say what the blow feels like.
import { ltr, type Names } from './types';

export const BAUD_NAMES: Record<'en' | 'ar', Names> = {
  en: {
    name: 'Baud', form: 'Broadband',
    about: 'She ran the switchboard before there was a web. The cable reaches further than you think.',
    moves: {
      light1: 'Dial Tone', light2: 'Extension', light3: 'Crosstalk', light4: 'Disconnect', heavy: 'Trunk Call', heavy2: 'Party Whip', heavy3: 'Off the Hook', smash: 'Collect Call',
      launch: 'Pick Up', mixA: 'Busy Signal', mixB: 'Long Distance', mixC: 'Redial', mixD: 'Call Waiting', sweep: 'Ground Line', lunge: 'Please Hold', ram: 'Right of Way',
      airLight: 'Hello', airLight2: 'Hello Again', airLight3: 'Speak Up', airHeavy: 'Dropped Call', airMix: 'Long Haul',
      shot: 'Handshake', special: 'Party Line', beam: 'Carrier Tone', super: 'Hang Up', final: 'Full Bandwidth',
    },
  },
  ar: {
    name: 'بود', form: 'النطاق العريض',
    about: `كانت تدير مقسم الهاتف قبل أن توجد ${ltr('WWW')}. سلكها أطول مما تظن.`,
    moves: {
      light1: 'نغمة الطلب', light2: 'رقم داخلي', light3: 'تداخل الخطوط', light4: 'انقطع الاتصال', heavy: 'الخط الرئيسي', heavy2: 'لفة السلك', heavy3: 'السماعة مرفوعة', smash: 'على حساب المتلقي',
      launch: 'ارفع السماعة', mixA: 'الخط مشغول', mixB: 'مكالمة دولية', mixC: 'إعادة الاتصال', mixD: 'مكالمة في الانتظار', sweep: 'الخط الأرضي', lunge: 'انتظر من فضلك', ram: 'أفسح الطريق',
      airLight: 'ألو', airLight2: 'ألو، ألو', airLight3: 'ارفع صوتك', airHeavy: 'سقطت المكالمة', airMix: 'خط بعيد',
      shot: 'المصافحة', special: 'الخط المشترك', beam: 'النغمة الحاملة', super: 'إغلاق الخط', final: 'كامل النطاق',
    },
  },
};
