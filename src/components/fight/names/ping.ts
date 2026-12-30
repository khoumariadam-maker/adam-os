// What this fighter and her moves are called. Every one of the 26 moves needs a short name in both languages, in the
// spirit of Adam OS: real words of the network and of the post that also say what the blow feels like.
import type { Names } from './types';

export const PING_NAMES: Record<'en' | 'ar', Names> = {
  en: {
    name: 'Ping', form: 'Zero Latency',
    about: 'A courier on rocket skates. Throws a satellite dish, and it always comes back.',
    moves: {
      light1: 'Doorbell', light2: 'Knock Knock', light3: 'Special Delivery', light4: 'Round Trip', heavy: 'Dish Out', heavy2: 'Return to Sender', heavy3: 'This Side Down', smash: 'Oversize Load',
      launch: 'Uplift', mixA: 'Time to Live', mixB: 'Packet Burst', mixC: 'Loopback', mixD: 'Jitter', sweep: 'Skid Mark', lunge: 'Same Day', ram: 'Fast Lane',
      airLight: 'First Hop', airLight2: 'Second Hop', airLight3: 'Last Hop', airHeavy: 'Drop Off', airMix: 'Air Mail',
      shot: 'Echo Request', special: 'Traceroute', beam: 'Uplink', super: 'Ping Flood', final: 'Low Orbit',
    },
  },
  ar: {
    name: 'بينغ', form: 'تأخير صفري',
    about: 'ساعية بريد على زلاجات نفّاثة. ترمي طبق استقبال، ويعود إليها دائمًا.',
    moves: {
      light1: 'جرس الباب', light2: 'طق طق', light3: 'تسليم باليد', light4: 'ذهاب وإياب', heavy: 'الطبق الرئيسي', heavy2: 'يُعاد إلى المرسل', heavy3: 'اقلب الطرد', smash: 'شحنة ضخمة',
      launch: 'إلى فوق', mixA: 'العد التنازلي', mixB: 'وابل الحزم', mixC: 'عودة إلى المصدر', mixD: 'تذبذب', sweep: 'أثر الزلاجة', lunge: 'توصيل في اليوم نفسه', ram: 'المسار السريع',
      airLight: 'القفزة الأولى', airLight2: 'القفزة الثانية', airLight3: 'القفزة الأخيرة', airHeavy: 'إنزال الطرد', airMix: 'بريد جوي',
      shot: 'نداء الصدى', special: 'تتبّع المسار', beam: 'إلى القمر الصناعي', super: 'طوفان الطرود', final: 'المدار المنخفض',
    },
  },
};
