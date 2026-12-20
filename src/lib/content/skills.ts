// Skills shown in Skills.exe and printed by the terminal `skills` command.
// No self-rated percentages: every skill points at where it was actually used.
import type { IconName } from '@/lib/pixel-icons';

export type L10n = { en: string; ar: string };

export interface SkillGroup {
  glyph: IconName;
  title: L10n;
  skills: Array<{ name: string; usedIn: L10n }>;
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    glyph: 'chip',
    title: { en: 'Embedded & Hardware', ar: 'الأنظمة المدمجة والعتاد' },
    skills: [
      { name: 'ESP32', usedIn: { en: 'Smart Irrigation · Race Challenge cars', ar: 'الري الذكي · سيارات تحدي السباق' } },
      { name: 'Embedded C / C++', usedIn: { en: 'Firmware for sensors, motors & Bluetooth control', ar: 'برمجيات المستشعرات والمحركات والتحكم بالبلوتوث' } },
      { name: 'Arduino', usedIn: { en: 'Taught kids 10–16 at CLS Bouira', ar: 'درّستُ الأطفال 10–16 سنة في CLS البويرة' } },
      { name: 'Sensors & motor drivers', usedIn: { en: 'DHT22, soil moisture, PID line-following, PWM', ar: 'DHT22، رطوبة التربة، تتبع الخط بمتحكم PID، PWM' } },
      { name: 'Raspberry Pi', usedIn: { en: 'Self-hosted 24/7 home server', ar: 'خادم منزلي يعمل 24/7' } },
    ],
  },
  {
    glyph: 'skills',
    title: { en: 'Software', ar: 'البرمجيات' },
    skills: [
      { name: 'React / Next.js', usedIn: { en: 'School management software · this site', ar: 'برنامج تسيير المدارس · هذا الموقع' } },
      { name: 'TypeScript', usedIn: { en: 'Web apps and dashboards', ar: 'تطبيقات ولوحات ويب' } },
      { name: 'Python', usedIn: { en: 'ML model · automation scripts', ar: 'نموذج التعلم الآلي · سكربتات الأتمتة' } },
      { name: 'Tailwind CSS', usedIn: { en: 'Client web apps · this site', ar: 'تطبيقات العملاء · هذا الموقع' } },
    ],
  },
  {
    glyph: 'web',
    title: { en: 'Cloud & Systems', ar: 'السحابة والأنظمة' },
    skills: [
      { name: 'Firebase', usedIn: { en: 'Real-time sensor data for Smart Irrigation', ar: 'بيانات المستشعرات الآنية للري الذكي' } },
      { name: 'Linux / SSH', usedIn: { en: 'Headless Raspberry Pi server', ar: 'خادم Raspberry Pi بدون شاشة' } },
      { name: 'Docker', usedIn: { en: 'Side projects on the home lab', ar: 'مشاريع جانبية على المختبر المنزلي' } },
      { name: 'Cron', usedIn: { en: 'Scheduled automation jobs', ar: 'مهام أتمتة مجدولة' } },
    ],
  },
  {
    glyph: 'spider',
    title: { en: 'AI', ar: 'الذكاء الاصطناعي' },
    skills: [
      { name: 'Agentic workflows', usedIn: { en: 'Multi-agent dev team', ar: 'فريق تطوير متعدد الوكلاء' } },
      { name: 'LangChain', usedIn: { en: 'Agent orchestration', ar: 'تنسيق الوكلاء' } },
      { name: 'Prompt engineering', usedIn: { en: 'Agent roles · AI-assisted builds', ar: 'أدوار الوكلاء · البناء بمساعدة الذكاء الاصطناعي' } },
    ],
  },
  {
    glyph: 'star',
    title: { en: 'People', ar: 'العمل مع الناس' },
    skills: [
      { name: 'Teaching', usedIn: { en: 'Robotics instructor · CLS Bouira (2024–2025)', ar: 'مدرّب روبوتيك · CLS البويرة (2024–2025)' } },
      { name: 'Workshop design', usedIn: { en: '4-day Race Challenge, 30+ participants', ar: 'تحدي السباق 4 أيام، أكثر من 30 مشاركاً' } },
      { name: 'Leadership', usedIn: { en: 'President, Scientific Club Afaq', ar: 'رئيس النادي العلمي آفاق' } },
    ],
  },
];

export const LANGUAGES: Array<{ name: L10n; level: L10n }> = [
  { name: { en: 'Arabic', ar: 'العربية' }, level: { en: 'Native', ar: 'اللغة الأم' } },
  { name: { en: 'English', ar: 'الإنجليزية' }, level: { en: 'Fluent', ar: 'بطلاقة' } },
  { name: { en: 'French', ar: 'الفرنسية' }, level: { en: 'Working proficiency', ar: 'مستوى عملي' } },
];
