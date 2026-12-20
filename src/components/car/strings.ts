// Car.exe text in both languages. Facts about the project come from Adam: ESP32-S3, an ELM327
// BLE OBD-II adapter, GPS, an IMU, a screen and voice. Everything the window shows is simulated.

import { HARSH_BRAKE_G, SHARP_TURN_G } from '@/lib/car/sim';
import type { PidKey } from '@/lib/car/obd';
import type { AlertKind } from '@/lib/car/sim';

// Latin snippets inside Arabic text are isolated so the bidi order stays right.
const L = (s: string) => `\u2066${s}\u2069`;

export type CarTab = 'dash' | 'codes' | 'how';

export const CAR_STR = {
  en: {
    badge: 'SIMULATION · demo data, not a live car',
    device: 'esp32s3-car-assist',
    tabs: { dash: 'Dashboard', codes: 'Fault codes', how: 'How it works' } as Record<CarTab, string>,
    pid: { speed: 'Speed', rpm: 'RPM', coolant: 'Coolant', battery: 'Battery' } as Record<PidKey, string>,
    request: 'Request',
    reply: 'Reply',
    gear: 'Gear',
    neutral: 'N',
    link: 'BLE link',
    connected: 'connected',
    connecting: 'connecting…',
    disconnected: 'disconnected',
    disconnect: 'Disconnect',
    reconnect: 'Reconnect',
    pause: 'Pause',
    resume: 'Resume',
    paused: 'PAUSED',
    noReply: 'no reply',
    offline: 'The adapter is not connected, so the car can’t be read.',
    imu: 'IMU · g-force',
    lateral: 'lateral',
    longitudinal: 'braking / accel',
    brake: 'Brake hard',
    turn: 'Sharp turn',
    waiting: 'Speeding up first…',
    thresholds: `Demo thresholds: ${HARSH_BRAKE_G} g braking, ${SHARP_TURN_G} g cornering`,
    alertsTitle: 'Alerts',
    noAlerts: 'No alerts yet. Try the buttons.',
    alert: { 'harsh-brake': 'Harsh braking', 'sharp-turn': 'Sharp turn' } as Record<AlertKind, string>,
    log: 'ELM327 log · BLE',
    // Fault codes
    codesIntro:
      'Mode 03 asks the engine computer for its stored trouble codes. Each code is two bytes: the top two bits pick the system (P, C, B or U), the other 14 bits are its four digits.',
    read: 'Read codes',
    clear: 'Clear codes',
    reading: 'Asking the ECU…',
    notRead: 'Press Read codes to ask the ECU.',
    none: 'No stored codes. Check-engine light off.',
    found: (n: number) => `${n} stored code${n === 1 ? '' : 's'}. Check-engine light on.`,
    cleared: 'Codes cleared (mode 04). The light is off until a fault comes back.',
    restore: 'Bring the sample codes back',
    bytes: 'Bytes',
    system: 'System',
    meaning: 'Meaning',
    sample: 'Sample codes with their generic SAE J2012 meaning; a real car’s codes depend on the car.',
    // How it works
    diagram:
      'Block diagram. The car’s OBD-II port feeds an ELM327 adapter, which talks to the ESP32-S3 over Bluetooth Low Energy. A GPS module and an IMU also feed the ESP32-S3, which drives a screen and voice output.',
    steps: [
      'The ELM327 adapter plugs into the car’s OBD-II port and talks to the engine computer.',
      'The ESP32-S3 connects to it over Bluetooth Low Energy, sends requests such as 01 0C and decodes the replies.',
      'A GPS module and an IMU add position and motion. The IMU is what catches harsh braking and sharp turns.',
      'A screen and voice give the driver the readings and the alerts.',
    ],
    simNote:
      'This window is a simulation: the replies are generated in your browser, in the same format the real adapter uses.',
    blocks: { obd: 'OBD-II port', elm: 'ELM327', esp: 'ESP32-S3', gps: 'GPS', imu: 'IMU', screen: 'Screen', voice: 'Voice', car: 'Car ECU' },
    // Spider
    spider: {
      'harsh-brake': 'Whoa! Harsh braking. (simulated)',
      'sharp-turn': 'Hold on! Sharp turn. (simulated)',
      cleared: 'Codes cleared. Engine light off!',
    } as Record<AlertKind | 'cleared', string>,
  },
  ar: {
    badge: 'محاكاة · بيانات تجريبية وليست سيارة حقيقية',
    device: 'esp32s3-car-assist',
    tabs: { dash: 'لوحة القيادة', codes: 'رموز الأعطال', how: 'كيف يعمل' } as Record<CarTab, string>,
    pid: { speed: 'السرعة', rpm: 'دورات المحرك', coolant: 'حرارة التبريد', battery: 'البطارية' } as Record<PidKey, string>,
    request: 'الطلب',
    reply: 'الرد',
    gear: 'الناقل',
    neutral: 'N',
    link: `رابط ${L('BLE')}`,
    connected: 'متصل',
    connecting: 'جارٍ الاتصال…',
    disconnected: 'غير متصل',
    disconnect: 'قطع الاتصال',
    reconnect: 'إعادة الاتصال',
    pause: 'إيقاف مؤقت',
    resume: 'استئناف',
    paused: 'متوقف',
    noReply: 'لا رد',
    offline: 'المحوّل غير متصل، لذا لا يمكن قراءة السيارة.',
    imu: `${L('IMU')} · قوة ${L('g')}`,
    lateral: 'جانبي',
    longitudinal: 'فرملة / تسارع',
    brake: 'فرملة قوية',
    turn: 'انعطاف حاد',
    waiting: 'تتسارع أولًا…',
    thresholds: `حدود تجريبية: ${L(`${HARSH_BRAKE_G} g`)} للفرملة و${L(`${SHARP_TURN_G} g`)} للانعطاف`,
    alertsTitle: 'التنبيهات',
    noAlerts: 'لا تنبيهات بعد. جرّب الأزرار.',
    alert: { 'harsh-brake': 'فرملة قوية', 'sharp-turn': 'انعطاف حاد' } as Record<AlertKind, string>,
    log: `سجل ${L('ELM327 · BLE')}`,
    codesIntro: `يطلب الوضع ${L('03')} من حاسوب المحرك رموز الأعطال المخزّنة. كل رمز بايتان: أعلى بتّين يحددان النظام (${L('P, C, B, U')})، والبتات الـ14 الباقية أرقامه الأربعة.`,
    read: 'قراءة الرموز',
    clear: 'مسح الرموز',
    reading: 'جارٍ سؤال وحدة التحكم…',
    notRead: 'اضغط «قراءة الرموز» لسؤال وحدة التحكم.',
    none: 'لا رموز مخزّنة. ضوء فحص المحرك مطفأ.',
    found: (n: number) => `${n} رموز مخزّنة. ضوء فحص المحرك مضاء.`,
    cleared: `تم مسح الرموز (الوضع ${L('04')}). يبقى الضوء مطفأ حتى يعود عطل.`,
    restore: 'أعِد الرموز التجريبية',
    bytes: 'البايتات',
    system: 'النظام',
    meaning: 'المعنى',
    sample: `رموز تجريبية بمعناها العام في ${L('SAE J2012')}؛ رموز السيارة الحقيقية تختلف حسب السيارة.`,
    diagram:
      'مخطط كتلي. منفذ OBD-II في السيارة يغذّي محوّل ELM327، الذي يتصل بـ ESP32-S3 عبر البلوتوث منخفض الطاقة. وحدة GPS ووحدة IMU تغذّيان ESP32-S3 أيضًا، وهو يشغّل الشاشة والصوت.',
    steps: [
      `يُوصَل محوّل ${L('ELM327')} بمنفذ ${L('OBD-II')} في السيارة ويتحدث مع حاسوب المحرك.`,
      `يتصل به ${L('ESP32-S3')} عبر البلوتوث منخفض الطاقة، ويرسل طلبات مثل ${L('01 0C')} ويفك الردود.`,
      `تضيف وحدتا ${L('GPS')} و${L('IMU')} الموقع والحركة. وحدة ${L('IMU')} هي التي تكتشف الفرملة القوية والانعطاف الحاد.`,
      'تعرض الشاشة والصوت القراءات والتنبيهات للسائق.',
    ],
    simNote: 'هذه النافذة محاكاة: الردود تُولَّد في متصفحك بنفس صيغة المحوّل الحقيقي.',
    blocks: { obd: 'منفذ OBD-II', elm: 'ELM327', esp: 'ESP32-S3', gps: 'GPS', imu: 'IMU', screen: 'الشاشة', voice: 'الصوت', car: 'حاسوب السيارة' },
    spider: {
      'harsh-brake': 'مهلًا! فرملة قوية. (محاكاة)',
      'sharp-turn': 'تمسّك! انعطاف حاد. (محاكاة)',
      cleared: 'تم مسح الرموز. انطفأ ضوء المحرك!',
    } as Record<AlertKind | 'cleared', string>,
  },
};

export type CarStrings = (typeof CAR_STR)['en'];
