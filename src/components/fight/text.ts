// Everything Fight.exe says, in both languages. Kept here and not in lib/i18n, so it loads with the game.

import type { FighterId, MoveId } from '@/lib/games/fight';

/** Keeps a Latin name or number in order inside an Arabic sentence. */
const ltr = (s: string | number) => `\u2066${s}\u2069`;

/** Arabic counts in four shapes: one, two, 3 to 10, and the rest. */
const hitsAr = (n: number) => {
  if (n === 1) return 'ضربة';
  if (n === 2) return 'ضربتان';
  const last = n % 100;
  return `${ltr(n)} ${last >= 3 && last <= 10 ? 'ضربات' : 'ضربة'}`;
};

export interface Text {
  canvas: string;
  names: Record<FighterId, string>;
  /** One line for the select screen. */
  about: Record<FighterId, string>;
  /** Names of the moves that have one. */
  moves: Record<FighterId, Partial<Record<MoveId, string>>>;
  ladder: string; versus: string; mode: string;
  you: string; opponent: string; cpu: string; friend: string; player: (n: number) => string;
  skill: string; easy: string; normal: string; hard: string;
  fight: string; again: string; next: string; menu: string; resume: string; rematch: string; retry: string;
  paused: string; pause: string; full: string; leave: string; mute: string; unmute: string; help: string; close: string;
  /** Asked once per second or less by screen readers. */
  health: string; charge: string; guard: string; time: string; rounds: string;
  roundN: (n: number) => string; lastRound: string; sudden: string; go: string;
  ko: string; timeUp: string; draw: string; perfectRound: string;
  wins: (name: string) => string; youWin: string; youLose: string;
  ladderStep: (n: number, of: number) => string; ladderDone: string; ladderDoneText: (name: string) => string;
  perfect: string; guardBreak: string; full100: string; overclock: string; noCharge: string; clash: string;
  hits: (n: number) => string; damage: (n: number) => string;
  buttons: Record<'light' | 'heavy' | 'block' | 'dash' | 'shot' | 'super' | 'move' | 'jump' | 'charge', string>;
  helpTitle: string; helpTips: string;
  /** Short how-to lines for the help dialog. */
  tips: string[];
  touchTips: string[];
  keyMouse: { space: string; shift: string; or: string; twice: string; left: string; right: string };
  /** Under the menu on a first visit. */
  quick: string; quickTouch: string;
  /** On the menu: how many fights he has won, and that a fighter has finished the ladder. */
  won: (n: number) => string; cleared: (name: string, skill: string) => string;
  /** In the help dialog: whose keys, and the column of what they do. */
  onePlayer: string; action: string;
}

export const TEXT: Record<'en' | 'ar', Text> = {
  en: {
    canvas: 'Two pixel-art fighters on a motherboard at night',
    names: { adam: 'Adam', spider: 'Pixel Spider', watchdog: 'Watchdog', null: 'Null' },
    about: {
      adam: 'Embedded engineer. ESP32 glove, hot soldering iron. Good at everything except going to bed.',
      spider: 'The mascot. Fast, light, never where you just hit.',
      watchdog: 'A watchdog timer that grew legs. Slow, and it hurts.',
      null: 'A process that should have exited. Vanishes when it dashes.',
    },
    moves: {
      adam: { shot: 'Solder Shot', super: 'Ground Fault' },
      spider: { shot: 'Sticky Packet', super: 'World Wide Wrap' },
      watchdog: { shot: 'Reset Pulse', super: 'Hard Reset' },
      null: { shot: 'Dangling Pointer', super: 'Kernel Panic' },
    },
    ladder: 'Ladder', versus: 'Versus', mode: 'Mode',
    you: 'You', opponent: 'Opponent', cpu: 'CPU', friend: 'A friend, same keyboard', player: (n) => `Player ${n}`,
    skill: 'Difficulty', easy: 'Easy', normal: 'Normal', hard: 'Hard',
    fight: 'Fight', again: 'Again', next: 'Next fight', menu: 'Menu', resume: 'Resume', rematch: 'Rematch', retry: 'Try again',
    paused: 'Paused', pause: 'Pause', full: 'Full screen', leave: 'Leave full screen', mute: 'Mute', unmute: 'Turn sound on', help: 'Controls', close: 'Close',
    health: 'Health', charge: 'Charge', guard: 'Guard', time: 'Time left', rounds: 'Rounds won',
    roundN: (n) => `Round ${n}`, lastRound: 'Last round', sudden: 'Next hit wins', go: 'Fight!',
    ko: 'Shut down!', timeUp: 'Timeout', draw: 'Draw', perfectRound: 'Not a scratch',
    wins: (name) => `${name} wins`, youWin: 'You win', youLose: 'You lose',
    ladderStep: (n, of) => `Fight ${n} of ${of}`, ladderDone: 'All three are down', ladderDoneText: (name) => `${name} is the last process running.`,
    perfect: 'Perfect block', guardBreak: 'Guard broken', full100: 'Charged!', overclock: 'Overclock Burst', noCharge: 'Not enough charge', clash: 'Clash',
    hits: (n) => (n === 1 ? '1 hit' : `${n} hits`), damage: (n) => `${n} damage`,
    buttons: { light: 'Light', heavy: 'Heavy', block: 'Block', dash: 'Dash', shot: 'Shot', super: 'Super', move: 'Move', jump: 'Jump', charge: 'Charge (hold)' },
    helpTitle: 'Controls', helpTips: 'Good to know',
    tips: [
      'Tap Light three times for a combo.',
      'Light, then Heavy, sends them up. Jump after them.',
      'Block right before a hit lands and it costs you nothing. Block all day and your guard breaks.',
      'Hold Charge to fill the meter. Full means one Super. Or keep holding, and you Overclock.',
      'Attack in the middle of a dash to close the gap.',
    ],
    touchTips: ['Left thumb: move. Up jumps, down charges, a quick flick dashes.', 'Turn the phone sideways for full screen.'],
    keyMouse: { space: 'Space', shift: 'Shift', or: 'or', twice: 'twice', left: 'left', right: 'right' },
    quick: 'A D to move, J to hit, Space to dash.', quickTouch: 'Left thumb moves, right thumb hits.',
    won: (n) => `Fights won: ${n}`, cleared: (name, skill) => `${name}, ladder finished on ${skill}`,
    onePlayer: 'One player', action: 'What it does',
  },
  ar: {
    canvas: 'مقاتلان بفن البكسل فوق لوحة أم ليلًا',
    names: { adam: 'آدم', spider: 'العنكبوت', watchdog: 'كلب الحراسة', null: 'نَل' },
    about: {
      adam: `مهندس أنظمة مدمجة. قفاز ${ltr('ESP32')} وكاوية لحام ساخنة. يجيد كل شيء إلا النوم باكرًا.`,
      spider: 'تميمة النظام. سريع وخفيف، ولا يبقى حيث ضربته.',
      watchdog: 'مؤقّت مراقبة نبتت له أرجل. بطيء، لكن ضربته موجعة.',
      null: 'عملية كان يجب أن تنتهي. يختفي حين يندفع.',
    },
    moves: {
      adam: { shot: 'طلقة القصدير', super: 'العطل الأرضي' },
      spider: { shot: 'الحزمة اللاصقة', super: 'اللفّة العنكبوتية' },
      watchdog: { shot: 'نبضة إعادة الضبط', super: 'إعادة تشغيل قسرية' },
      null: { shot: 'المؤشر التائه', super: 'ذعر النواة' },
    },
    ladder: 'السلّم', versus: 'مواجهة', mode: 'نمط اللعب',
    you: 'أنت', opponent: 'الخصم', cpu: 'الحاسوب', friend: 'صديق على لوحة المفاتيح نفسها', player: (n) => `اللاعب ${ltr(n)}`,
    skill: 'الصعوبة', easy: 'سهل', normal: 'عادي', hard: 'صعب',
    fight: 'ابدأ النزال', again: 'مرة أخرى', next: 'النزال التالي', menu: 'القائمة', resume: 'تابع', rematch: 'إعادة النزال', retry: 'حاول مجددًا',
    paused: 'متوقفة مؤقتًا', pause: 'إيقاف مؤقت', full: 'ملء الشاشة', leave: 'الخروج من ملء الشاشة', mute: 'كتم الصوت', unmute: 'تشغيل الصوت', help: 'التحكم', close: 'إغلاق',
    health: 'الصحة', charge: 'الشحنة', guard: 'الدفاع', time: 'الوقت المتبقي', rounds: 'الجولات المكسوبة',
    roundN: (n) => `الجولة ${ltr(n)}`, lastRound: 'الجولة الأخيرة', sudden: 'الضربة القادمة تحسم', go: 'هيّا!',
    ko: 'انطفأ!', timeUp: 'انتهى الوقت', draw: 'تعادل', perfectRound: 'دون خدش',
    wins: (name) => `فاز ${name}`, youWin: 'فزت', youLose: 'خسرت',
    ladderStep: (n, of) => `النزال ${ltr(n)} من ${ltr(of)}`, ladderDone: 'سقط الثلاثة', ladderDoneText: (name) => `${name}: آخر عملية ما زالت تعمل.`,
    perfect: 'صدّ مثالي', guardBreak: 'انكسر الدفاع', full100: 'اكتملت الشحنة!', overclock: 'انفجار كسر السرعة', noCharge: 'الشحنة لا تكفي', clash: 'تصادم',
    hits: hitsAr, damage: (n) => `الضرر ${ltr(n)}`,
    buttons: { light: 'خفيفة', heavy: 'قوية', block: 'صدّ', dash: 'اندفاع', shot: 'طلقة', super: 'خارقة', move: 'تحرّك', jump: 'قفز', charge: 'شحن (اضغط مطولًا)' },
    helpTitle: 'التحكم', helpTips: 'من المفيد أن تعرف',
    tips: [
      'اضغط الضربة الخفيفة ثلاث مرات لسلسلة ضربات.',
      'خفيفة ثم قوية ترفع الخصم في الهواء. اقفز والحق به.',
      'صُدّ قبل وصول الضربة مباشرة ولن تخسر شيئًا. أما الصدّ المستمر فيكسر دفاعك.',
      'اضغط الشحن مطولًا لملء العداد. إن امتلأ فلك ضربة خارقة، أو واصل الضغط لكسر السرعة.',
      'اضرب أثناء الاندفاع لتقترب بسرعة.',
    ],
    touchTips: ['الإبهام الأيسر: حركة. إلى الأعلى قفز، وإلى الأسفل شحن، وحركة خاطفة جانبًا اندفاع.', 'أدر الهاتف أفقيًا لملء الشاشة.'],
    keyMouse: { space: 'المسافة', shift: 'Shift', or: 'أو', twice: 'مرتين', left: 'الأيسر', right: 'الأيمن' },
    quick: `${ltr('A D')} للحركة، ${ltr('J')} للضرب، والمسافة للاندفاع.`, quickTouch: 'الإبهام الأيسر للحركة، والأيمن للضرب.',
    won: (n) => `نزالات ربحتها: ${ltr(n)}`, cleared: (name, skill) => `${name}، أنهى السلّم على مستوى ${skill}`,
    onePlayer: 'لاعب واحد', action: 'الوظيفة',
  },
};
