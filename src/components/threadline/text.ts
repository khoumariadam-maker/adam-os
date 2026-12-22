// Everything the game says, in both languages.

const ltr = (s: string) => `\u2066${s}\u2069`;

export const TEXT = {
  en: {
    canvas: 'Pixel Spider swinging through the inside of a computer',
    stage: 'Threadline.exe, full screen',
    story: 'Story', endless: 'Endless', mode: 'Game mode', skill: 'Difficulty', level: 'Level',
    easy: 'Easy', normal: 'Normal', hard: 'Hard', soon: 'Coming next', beaten: 'beaten', locked: 'locked',
    aboutStory: (boss: string) => `Swing 150 m, then beat the ${boss}.`,
    aboutEndless: 'No bosses. How far can you get?',
    start: 'Start', again: 'Again', resume: 'Resume', paused: 'Paused', menu: 'Menu',
    fight: 'Fight again', fromStart: 'From the start', toBoss: 'Straight to the boss',
    way: (p: number, boss: string) => `${p}% of the way to the ${boss}.`,
    fall: 'You ran out of thread.', crash: 'Straight into the hardware.', bunny: 'Taken out by a dust bunny.', boss: (n: string) => `The ${n} got you.`,
    won: (n: string) => `${n}: unplugged!`, wonNext: 'The next levels are on their way.',
    over: (m: number, s: number) => `${m} m, score ${s}.`,
    record: 'New record!',
    dist: 'Distance', bits: 'Bits', score: 'Score', best: 'Best', zone: 'Zone', hearts: 'Hearts',
    zones: 'Zones reached', from: (m: number) => `from ${m} m`,
    swing: 'Swing', shoot: 'Shoot', power: 'Overclock', emote: 'Emote', pause: 'Pause', full: 'Full screen', leave: 'Leave full screen',
    how: 'Hold to swing, let go to fly. Let go on the way up, when he glows, for a perfect release.',
    howMore: 'Red ceiling is too hot to hold. Keys throw you back up. Shoot dust bunnies and gifts.',
    keys: [['Space or left button', 'swing'], ['X or right button', 'shoot'], ['C', 'Overclock, when the meter is full'], ['1 to 4', 'emotes'], ['P', 'pause'], ['F', 'full screen']] as Array<[string, string]>,
    touch: 'Right side: hold to swing. Left side: tap to shoot. Turn your phone sideways for full screen.',
    say: {
      perfect: 'Perfect!', close: 'Close!', saved: 'Caught!', charged: 'Overclock ready!', overclock: 'OVERCLOCK', smash: 'Smash!', shield: 'Blocked!',
      heart: '+1 heart', shieldGift: 'Shield', magnet: 'Magnet', gloves: 'Heat gloves',
      dodge: 'Dodge!', open: 'Now! Shoot!', bound: 'Press on the beat!', pull: ['Pull!', 'Again!', 'Yes!'], slip: 'Too soon or too late', round: 'One round down', down: 'Unplugged!',
      combo: (n: number) => `Combo x${n}`, hurt: (n: number) => (n === 1 ? 'Last heart!' : `${n} hearts left`),
    },
  },
  ar: {
    canvas: 'العنكبوت يتأرجح داخل حاسوب',
    stage: 'الأرجوحة.exe، ملء الشاشة',
    story: 'القصة', endless: 'بلا نهاية', mode: 'نمط اللعب', skill: 'الصعوبة', level: 'المستوى',
    easy: 'سهل', normal: 'عادي', hard: 'صعب', soon: 'قريبًا', beaten: 'تم الفوز', locked: 'مقفل',
    aboutStory: (boss: string) => `تأرجح ${ltr('150 m')} ثم اهزم ${boss}.`,
    aboutEndless: 'بلا زعماء. إلى أي مسافة ستصل؟',
    start: 'ابدأ', again: 'مرة أخرى', resume: 'تابع', paused: 'متوقفة مؤقتًا', menu: 'القائمة',
    fight: 'أعد القتال', fromStart: 'من البداية', toBoss: 'إلى الزعيم مباشرة',
    way: (p: number, boss: string) => `قطعت ${ltr(`${p}%`)} من الطريق إلى ${boss}.`,
    fall: 'نفد منك الخيط.', crash: 'اصطدمت بالعتاد مباشرة.', bunny: 'أسقطك أرنب الغبار.', boss: (n: string) => `تغلّب عليك ${n}.`,
    won: (n: string) => `فصلتَ ${n} عن الشبكة!`, wonNext: 'المستويات التالية في الطريق.',
    over: (m: number, s: number) => `${ltr(`${m} m`)}، النقاط ${s}.`,
    record: 'رقم قياسي جديد!',
    dist: 'المسافة', bits: 'البتات', score: 'النقاط', best: 'الأفضل', zone: 'المنطقة', hearts: 'القلوب',
    zones: 'المناطق التي وصلت إليها', from: (m: number) => `من ${ltr(`${m} m`)}`,
    swing: 'تأرجح', shoot: 'أطلق', power: 'كسر السرعة', emote: 'تعبير', pause: 'إيقاف مؤقت', full: 'ملء الشاشة', leave: 'الخروج من ملء الشاشة',
    how: 'اضغط مطولًا لتتأرجح، وارفع يدك لتطير. ارفعها أثناء الصعود حين يلمع لتحصل على إفلات مثالي.',
    howMore: 'السقف الأحمر ساخن ولا يُمسك. أزرار لوحة المفاتيح ترميك إلى الأعلى. أطلق الشبكة على أرانب الغبار والهدايا.',
    keys: [['المسافة أو الزر الأيسر', 'تأرجح'], [`${ltr('X')} أو الزر الأيمن`, 'أطلق'], [ltr('C'), 'كسر السرعة عندما يمتلئ العداد'], [ltr('1 - 4'), 'تعابير'], [ltr('P'), 'إيقاف مؤقت'], [ltr('F'), 'ملء الشاشة']] as Array<[string, string]>,
    touch: 'الجهة اليمنى: اضغط مطولًا لتتأرجح. الجهة اليسرى: المس لتطلق. أدر هاتفك أفقيًا لملء الشاشة.',
    say: {
      perfect: 'مثالي!', close: 'بالكاد!', saved: 'أمسكتك الشبكة!', charged: 'كسر السرعة جاهز!', overclock: 'كسر السرعة!', smash: 'تحطيم!', shield: 'صددتها!',
      heart: 'قلب إضافي', shieldGift: 'درع', magnet: 'مغناطيس', gloves: 'قفازات حرارية',
      dodge: 'تفادَ!', open: 'الآن! أطلق!', bound: 'اضغط على الإيقاع!', pull: ['اسحب!', 'مرة أخرى!', 'نعم!'], slip: 'ليس في الوقت المناسب', round: 'انتهت جولة', down: 'تم الفصل!',
      combo: (n: number) => `تتابع ${ltr(`x${n}`)}`, hurt: (n: number) => (n === 1 ? 'آخر قلب!' : `بقي ${n} قلوب`),
    },
  },
} as const;

export type Text = (typeof TEXT)['en'] | (typeof TEXT)['ar'];
