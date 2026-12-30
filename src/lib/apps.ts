// Registry of every app window in Adam OS. The window manager, desktop, start menu,
// taskbar and command palette are all built from this list.

import type { IconName } from './pixel-icons';

export type WindowId =
  | 'about'
  | 'projects'
  | 'skills'
  | 'lab'
  | 'car'
  | 'terminal'
  | 'downloads'
  | 'contact'
  | 'message'
  | 'github'
  | 'explorer'
  | 'jukebox'
  | 'snake'
  | 'minesweeper'
  | 'paint'
  | 'breadboard'
  | 'controlpanel'
  | 'linebot'
  | 'router'
  | 'threadline'
  | 'fight'
  | 'spider';

export type AppGroup = 'portfolio' | 'tools' | 'games';

export interface AppDef {
  id: WindowId;
  title: string;
  // Name shown in Arabic (icons, title bars, taskbar, menus).
  titleAr: string;
  icon: string;
  // Small pixel icon used in menus, the taskbar and the command palette.
  glyph: IconName;
  group: AppGroup;
  size: { width: number; height: number };
  keywords: string;
  onDesktop: boolean;
}

export const APPS: AppDef[] = [
  { id: 'about', title: 'About.exe', titleAr: 'نبذة.exe', icon: '/icons/app-about.png', glyph: 'about', group: 'portfolio', size: { width: 620, height: 480 }, keywords: 'bio story me who adam', onDesktop: true },
  { id: 'projects', title: 'Projects.exe', titleAr: 'المشاريع.exe', icon: '/icons/app-projects.png', glyph: 'projects', group: 'portfolio', size: { width: 760, height: 520 }, keywords: 'work builds portfolio case study', onDesktop: true },
  { id: 'skills', title: 'Skills.exe', titleAr: 'مهارات.exe', icon: '/icons/app-skills.png', glyph: 'skills', group: 'portfolio', size: { width: 600, height: 480 }, keywords: 'stack tools tech languages', onDesktop: true },
  { id: 'lab', title: 'Lab.exe', titleAr: 'المختبر.exe', icon: '/icons/app-lab.png', glyph: 'lab', group: 'portfolio', size: { width: 700, height: 580 }, keywords: 'esp32 telemetry irrigation sensor live demo hardware', onDesktop: true },
  { id: 'car', title: 'Car.exe', titleAr: 'السيارة.exe', icon: '/icons/app-car.png', glyph: 'car', group: 'portfolio', size: { width: 800, height: 640 }, keywords: 'car obd obd-ii elm327 esp32-s3 driver assistant gps imu final year project dashboard gauges fault codes dtc', onDesktop: true },
  { id: 'breadboard', title: 'Breadboard.exe', titleAr: 'لوحة التجارب.exe', icon: '/icons/app-breadboard.png', glyph: 'breadboard', group: 'portfolio', size: { width: 900, height: 640 }, keywords: 'circuit simulator 3d breadboard led resistor buzzer battery button electronics arduino', onDesktop: true },
  { id: 'downloads', title: 'Resume.exe', titleAr: 'السيرة.exe', icon: '/icons/app-resume.png', glyph: 'resume', group: 'portfolio', size: { width: 540, height: 420 }, keywords: 'cv resume pdf download', onDesktop: true },
  { id: 'contact', title: 'Contact.exe', titleAr: 'الاتصال.exe', icon: '/icons/app-contact.png', glyph: 'contact', group: 'portfolio', size: { width: 500, height: 460 }, keywords: 'email github hire message reach', onDesktop: true },
  { id: 'message', title: 'Message.exe', titleAr: 'رسالة.exe', icon: '/icons/app-message.png', glyph: 'message', group: 'portfolio', size: { width: 520, height: 560 }, keywords: 'message note letter anonymous guestbook secret write feedback', onDesktop: true },
  { id: 'github', title: 'GitHub.exe', titleAr: 'GitHub.exe', icon: '/icons/app-github.png', glyph: 'github', group: 'portfolio', size: { width: 640, height: 520 }, keywords: 'github code repos commits activity open source git', onDesktop: false },
  { id: 'terminal', title: 'Terminal.exe', titleAr: 'الطرفية.exe', icon: '/icons/app-terminal.png', glyph: 'terminal', group: 'tools', size: { width: 640, height: 440 }, keywords: 'cli shell command console', onDesktop: true },
  { id: 'explorer', title: 'Explorer.exe', titleAr: 'المستكشف.exe', icon: '/icons/app-explorer.png', glyph: 'explorer', group: 'tools', size: { width: 640, height: 460 }, keywords: 'files folders browse', onDesktop: true },
  { id: 'jukebox', title: 'Jukebox.exe', titleAr: 'الموسيقى.exe', icon: '/icons/app-jukebox.png', glyph: 'jukebox', group: 'tools', size: { width: 480, height: 400 }, keywords: 'music sound audio', onDesktop: false },
  { id: 'paint', title: 'Paint.exe', titleAr: 'الرسام.exe', icon: '/icons/app-paint.png', glyph: 'paint', group: 'tools', size: { width: 500, height: 480 }, keywords: 'draw pixel art', onDesktop: false },
  { id: 'controlpanel', title: 'Settings.exe', titleAr: 'الإعدادات.exe', icon: '/icons/app-settings.png', glyph: 'settings', group: 'tools', size: { width: 540, height: 440 }, keywords: 'control panel wallpaper crt theme sound settings', onDesktop: false },
  { id: 'snake', title: 'SpiderSnake.exe', titleAr: 'ثعبان العنكبوت.exe', icon: '/icons/app-snake.png', glyph: 'snake', group: 'games', size: { width: 480, height: 470 }, keywords: 'game snake play', onDesktop: true },
  { id: 'minesweeper', title: 'Minesweeper.exe', titleAr: 'كاسحة الألغام.exe', icon: '/icons/app-minesweeper.png', glyph: 'minesweeper', group: 'games', size: { width: 380, height: 470 }, keywords: 'game mines play', onDesktop: true },
  { id: 'linebot', title: 'LineBot.exe', titleAr: 'متتبع الخط.exe', icon: '/icons/app-linebot.png', glyph: 'linebot', group: 'games', size: { width: 880, height: 600 }, keywords: 'game line follower robot pid tuning race track kp ki kd control', onDesktop: true },
  { id: 'router', title: 'Router.exe', titleAr: 'الموصّل.exe', icon: '/icons/app-router.png', glyph: 'router', group: 'games', size: { width: 460, height: 640 }, keywords: 'game puzzle pcb trace routing connect daily', onDesktop: true },
  { id: 'threadline', title: 'Threadline.exe', titleAr: 'الأرجوحة.exe', icon: '/icons/app-threadline.png', glyph: 'threadline', group: 'games', size: { width: 760, height: 736 }, keywords: 'game swing rope endless runner spider', onDesktop: true },
  { id: 'fight', title: 'Fight.exe', titleAr: 'النزال.exe', icon: '/icons/app-fight.png', glyph: 'fight', group: 'games', size: { width: 968, height: 724 }, keywords: 'game fight fighting fighter arcade arena brawl versus vs two players duel combo watchdog null baud ping firewall cron', onDesktop: true },
  { id: 'spider', title: 'Spider.exe', titleAr: 'العنكبوت.exe', icon: '/icons/app-wardrobe.png', glyph: 'wardrobe', group: 'tools', size: { width: 660, height: 540 }, keywords: 'mascot spider skins emotes wardrobe outfit trophies achievements costume', onDesktop: true },
];

/** One-line description for desktop-icon tooltips, in both languages. Facts only. */
export const APP_BLURB: Record<WindowId, { en: string; ar: string }> = {
  about: { en: 'Who I am, what I study and what I build', ar: 'من أنا، ماذا أدرس وماذا أبني' },
  projects: { en: 'Case studies of the things I built', ar: 'دراسات حالة لما بنيته' },
  skills: { en: 'The tools and tech I work with', ar: 'الأدوات والتقنيات التي أعمل بها' },
  lab: { en: 'A simulated ESP32 irrigation dashboard', ar: 'لوحة ري بـ ESP32 (محاكاة)' },
  car: { en: 'My final-year project: a simulated in-car driver assistant (OBD-II)', ar: 'مشروع تخرجي: مساعد قيادة داخل السيارة (OBD-II، محاكاة)' },
  breadboard: { en: 'Wire LEDs, buttons and resistors on a 3D breadboard', ar: 'وصّل المصابيح والأزرار والمقاومات على لوحة تجارب ثلاثية الأبعاد' },
  downloads: { en: 'Résumé PDFs in English and Arabic', ar: 'السيرة الذاتية PDF بالعربية والإنجليزية' },
  contact: { en: 'Email me or write a message', ar: 'راسلني أو اكتب رسالة' },
  message: { en: 'Leave me a message, signed or anonymous', ar: 'اترك لي رسالة، باسمك أو دون اسم' },
  github: { en: 'My public GitHub activity', ar: 'نشاطي العام على GitHub' },
  terminal: { en: 'A command line. Type help to start', ar: 'سطر أوامر. اكتب help للبدء' },
  explorer: { en: 'Browse the files of Adam OS', ar: 'تصفّح ملفات Adam OS' },
  jukebox: { en: 'Chiptune music player', ar: 'مشغّل موسيقى إلكترونية' },
  paint: { en: 'Draw pixel art', ar: 'ارسم بالبكسل' },
  controlpanel: { en: 'Theme, wallpaper, sound and effects', ar: 'المظهر والخلفية والصوت والمؤثرات' },
  snake: { en: 'Snake, with the spider', ar: 'لعبة الثعبان مع العنكبوت' },
  minesweeper: { en: 'Classic Minesweeper', ar: 'كاسحة الألغام الكلاسيكية' },
  linebot: { en: 'Tune a PID controller and race a line-following robot', ar: 'اضبط متحكم PID وسابق بروبوت يتبع الخط' },
  router: { en: 'Route the traces of a circuit board without crossing them', ar: 'وصّل مسارات اللوحة دون أن تتقاطع' },
  threadline: { en: 'Swing through a PC on a thread, shoot webs and beat the boss', ar: 'تأرجح بالخيط داخل حاسوب، وأطلق الشبكة، واهزم الزعيم' },
  fight: { en: 'A one-on-one fighting game inside a PC, against the CPU or a friend', ar: 'لعبة قتال فردي داخل الحاسوب، ضد الحاسوب أو صديق' },
  spider: { en: 'Skins, emotes and trophies for Pixel Spider', ar: 'مظاهر وحركات وكؤوس العنكبوت' },
};

export const APP_BY_ID = Object.fromEntries(APPS.map((a) => [a.id, a])) as Record<WindowId, AppDef>;

/** The app's name in the visitor's language. */
export const appTitle = (id: WindowId, lang: 'en' | 'ar'): string =>
  lang === 'ar' ? APP_BY_ID[id].titleAr : APP_BY_ID[id].title;
