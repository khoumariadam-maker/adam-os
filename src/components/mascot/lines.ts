// Everything Pixel Spider says, in English and Arabic.
// Latin snippets inside Arabic lines (shortcuts, file names, commands) sit in Unicode
// isolates so the bidi algorithm can't reorder them: LTR = U+2066 … U+2069, FSI = U+2068 … U+2069.

import type { SpiderFrame } from './anims';

export type Lang = 'en' | 'ar';

const ltr = (s: string) => `\u2066${s}\u2069`;
/** Wraps text of unknown direction (an app title) so it can't flip the punctuation around it. */
export const isolate = (s: string) => `\u2068${s}\u2069`;

export const SPIDER_GREETING: Record<Lang, string> = {
  en: "Hey! I'm Pixel Spider. Double-click an icon, or press Ctrl+K to search.",
  ar: `مرحبًا! أنا العنكبوت. انقر مرتين على أيقونة، أو اضغط ${ltr('Ctrl+K')} للبحث.`,
};

export const SPIDER_TIPS: Array<{ frame: SpiderFrame; sound: 'swing' | 'fanfare' | 'click'; text: Record<Lang, string> }> = [
  {
    frame: 'swinging',
    sound: 'swing',
    text: { en: 'Thwip! Press Ctrl+K to jump to any app.', ar: `ثويب! اضغط ${ltr('Ctrl+K')} للانتقال إلى أي تطبيق.` },
  },
  {
    frame: 'celebrating',
    sound: 'fanfare',
    text: {
      en: 'Adam is in his third year as president of the Scientific Club Afaq at Bouira University.',
      ar: 'آدم في سنته الثالثة رئيسًا للنادي العلمي آفاق بجامعة البويرة.',
    },
  },
  {
    frame: 'typing',
    sound: 'click',
    text: {
      en: 'Open Lab.exe to watch a simulated feed from the ESP32 irrigation build.',
      ar: `افتح ${isolate('المختبر.exe')} لتشاهد بيانات محاكاة من مشروع الري بـ ${ltr('ESP32')}.`,
    },
  },
  {
    frame: 'celebrating',
    sound: 'fanfare',
    text: {
      en: 'Breadboard.exe is a real 3D circuit simulator. Try an LED without a resistor…',
      ar: `${isolate('لوحة التجارب.exe')} محاكي دوائر ثلاثي الأبعاد. جرّب مصباح ${ltr('LED')} بدون مقاومة…`,
    },
  },
  {
    frame: 'waving',
    sound: 'click',
    text: {
      en: 'Hiring? Resume.exe has the PDF, and /resume has a plain web version.',
      ar: `تبحث عن موظف؟ في ${isolate('السيرة.exe')} ملف PDF، وفي ${ltr('/resume')} نسخة ويب بسيطة.`,
    },
  },
  {
    frame: 'typing',
    sound: 'click',
    text: {
      en: "Try 'neofetch' or 'sudo hire-adam' in Terminal.exe.",
      ar: `جرّب ${ltr('neofetch')} أو ${ltr('sudo hire-adam')} في ${isolate('الطرفية.exe')}.`,
    },
  },
  {
    frame: 'love',
    sound: 'click',
    text: { en: 'Wiggle your cursor over me to pet me. I purr in 8-bit.', ar: 'حرّك المؤشر فوقي يمينًا ويسارًا لتداعبني. أخرخر بدقة 8-بت.' },
  },
  {
    frame: 'typing',
    sound: 'click',
    text: {
      en: 'Leave Adam a message in Message.exe. You can stay anonymous… I promise.',
      ar: `اترك لآدم رسالة في ${isolate('رسالة.exe')}. يمكنك أن تبقى مجهولًا… أعدك.`,
    },
  },
  {
    frame: 'dance',
    sound: 'click',
    text: { en: 'Grab me and throw me! I land on windows too.', ar: 'أمسكني وارمني! أهبط على النوافذ أيضًا.' },
  },
  {
    frame: 'surprised',
    sound: 'click',
    text: { en: 'Psst: ↑ ↑ ↓ ↓ ← → ← → B A', ar: `همسة: ${ltr('↑ ↑ ↓ ↓ ← → ← → B A')}` },
  },
  {
    frame: 'sleeping',
    sound: 'click',
    text: {
      en: 'Zzz… drag a window to the screen edge to snap it. Click me to wake up!',
      ar: 'زززز… اسحب نافذة إلى حافة الشاشة لتثبّتها. انقر عليّ لأستيقظ!',
    },
  },
];

/** Lines that MascotContext builds for other parts of the OS. */
export const OS_LINES = {
  en: {
    opening: (title: string) => `Opening ${title}…`,
    wallpaper: (name: string) => `Wallpaper changed to ${name.toLowerCase()}.`,
    fetching: (file: string) => `Fetching ${file}!`,
  },
  ar: {
    opening: (title: string) => `جارٍ فتح ${isolate(title)}…`,
    wallpaper: (name: string) => `تم تغيير الخلفية إلى ${name}.`,
    fetching: (file: string) => `جارٍ تنزيل ${ltr(file)}!`,
  },
} as const;

export type SpiderMenuCommand = 'pet' | 'dance' | 'nap' | 'hop' | 'flip' | 'skate' | 'hang' | 'follow' | 'home' | 'swing' | 'hide' | 'web';

/** Pixel Spider's own lines and labels (PixelSpider.tsx). */
export const SPIDER_LINES = {
  en: {
    pet: ['Hehe, that tickles!', 'Purr… in 8-bit.', 'Best. User. Ever.', 'Okay okay, I like you too.'],
    annoyed: ['Hey! Easy on the mouse.', 'I bruise easily, you know.', 'Click me one more time…'],
    dizzy: ['Too… many… clicks…', 'The room is spinning.', 'Who turned on the washing machine?'],
    wake: ['Huh?! I was just resting my eyes.', "I'm up! I'm up!", 'Zz— oh, hi!'],
    thrown: ['Wheee!', 'THWIP!', 'Again! Again!', 'I meant to do that.'],
    yanked: ['Whoa! Easy!', 'Not so fast!', 'AAAH!'],
    ow: 'Ow. Stars everywhere.',
    konami: 'Konami code accepted. Dance break!',
    nap: 'Zzz… wake me with a click.',
    follow: "Lead the way. I'm right behind you.",
    unfollow: 'Okay, I will stay around here.',
    hang: ['The desktop looks better this way up.', 'All the blood is in my pixels.'],
    trophy: (name: string) => `Trophy won: ${name}!`,
    trophySkin: (name: string) => `Trophy won: ${name}! There is a new skin in Spider.exe.`,
    wardrobe: 'Skins and emotes…',
    name: 'Pixel Spider',
    aria: 'Pixel Spider. Click for a tip, drag to throw, right-click for more.',
    menu: {
      pet: 'Pet',
      dance: 'Dance',
      hop: 'Jump',
      flip: 'Backflip',
      skate: 'Skateboard',
      hang: 'Hang upside down',
      follow: 'Follow my cursor',
      swing: 'Web-swing',
      web: 'Shoot web',
      nap: 'Nap',
      home: 'Go home',
      hide: 'Hide Pixel Spider',
    } as Record<SpiderMenuCommand, string>,
  },
  ar: {
    pet: ['هههه، هذا يدغدغ!', 'خرررر… بدقة 8-بت.', 'أفضل. زائر. على الإطلاق.', 'حسنًا حسنًا، وأنا أحبك أيضًا.'],
    annoyed: ['مهلًا! على مهلك بالفأرة.', 'أتألم بسهولة، أتعلم؟', 'انقر عليّ مرة أخرى فقط…'],
    dizzy: ['نقرات… كثيرة… جدًا…', 'الغرفة تدور.', 'من شغّل الغسالة؟'],
    wake: ['هاه؟! كنت أريح عينيّ فقط.', 'استيقظت! استيقظت!', 'زززز… أوه، مرحبًا!'],
    thrown: ['وييي!', 'ثويب!', 'مرة أخرى! مرة أخرى!', 'كنت أقصد ذلك.'],
    yanked: ['واو! على مهلك!', 'ليس بهذه السرعة!', 'آآآه!'],
    ow: 'آخ. نجوم في كل مكان.',
    konami: 'تم قبول رمز كونامي. استراحة رقص!',
    nap: 'زززز… أيقظني بنقرة.',
    follow: 'تقدّم، أنا خلفك مباشرة.',
    unfollow: 'حسنًا، سأبقى هنا.',
    hang: ['سطح المكتب أجمل من هذه الزاوية.', 'كل الدم نزل إلى بكسلاتي.'],
    trophy: (name: string) => `فزت بكأس: ${name}!`,
    trophySkin: (name: string) => `فزت بكأس: ${name}! يوجد مظهر جديد في ${isolate('العنكبوت.exe')}.`,
    wardrobe: 'المظاهر والحركات…',
    name: 'العنكبوت',
    aria: 'العنكبوت. انقر لنصيحة، اسحبه لترميه، وانقر بالزر الأيمن للمزيد.',
    menu: {
      pet: 'داعبه',
      dance: 'ارقص',
      hop: 'اقفز',
      flip: 'شقلبة خلفية',
      skate: 'تزلّج باللوح',
      hang: 'تعلّق مقلوبًا',
      follow: 'اتبع المؤشر',
      swing: 'تأرجح بالشبكة',
      web: 'أطلق شبكة',
      nap: 'قيلولة',
      home: 'عد إلى مكانك',
      hide: 'إخفاء العنكبوت',
    } as Record<SpiderMenuCommand, string>,
  },
} as const;
