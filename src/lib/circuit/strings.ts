// English and Arabic text for Breadboard.exe. Numbers, units and hole names (a1, + rail) stay Latin in both.

import { describeHole, getHole, isRail } from './board';
import { BATTERIES, LED_SPECS, formatFarads, formatOhms, partTitle } from './parts';
import type { BatteryType, LedColor, Part, PartKind, WireColor } from './parts';
import { PRESETS } from './presets';

export type Lang = 'en' | 'ar';
type Tool = 'select' | 'delete' | Exclude<PartKind, 'battery'>;

const RAIL_AR: Record<string, string> = {
  tp: 'سكة + (أعلى)',
  tn: 'سكة − (أعلى)',
  bp: 'سكة + (أسفل)',
  bn: 'سكة − (أسفل)',
};

export const holeName = (id: string, lang: Lang) => {
  if (lang === 'en') return describeHole(id);
  const h = getHole(id);
  if (!h) return id;
  return isRail(h.row) ? `${RAIL_AR[h.row]} · ${h.col}` : `${h.row}${h.col}`;
};

const LED_AR: Record<LedColor, string> = { red: 'أحمر', yellow: 'أصفر', green: 'أخضر', blue: 'أزرق', white: 'أبيض' };
const WIRE_AR: Record<WireColor, string> = {
  red: 'أحمر',
  black: 'أسود',
  blue: 'أزرق',
  green: 'أخضر',
  yellow: 'أصفر',
  orange: 'برتقالي',
  white: 'أبيض',
};
const BATTERY_AR: Record<BatteryType, string> = { aa2: '2 × AA (3 V)', aa3: '3 × AA (4.5 V)', '9v': 'بطارية 9 V' };

export const batteryName = (b: BatteryType, lang: Lang) => (lang === 'ar' ? BATTERY_AR[b] : BATTERIES[b].label);
export const ledName = (c: LedColor, lang: Lang) => (lang === 'ar' ? `LED ${LED_AR[c]}` : `${LED_SPECS[c].label} LED`);
export const wireName = (c: WireColor, lang: Lang) => (lang === 'ar' ? `سلك ${WIRE_AR[c]}` : `${c} wire`);

const KIND_AR: Record<PartKind, string> = {
  battery: 'البطارية',
  resistor: 'المقاومة',
  led: 'LED',
  button: 'الزر',
  buzzer: 'الطنّان',
  wire: 'السلك',
  pot: 'المقاومة المتغيرة',
  cap: 'المكثف',
  meter: 'الملتيمتر',
};

export const partName = (p: Part, lang: Lang) => {
  if (lang === 'en') return partTitle(p);
  switch (p.kind) {
    case 'resistor':
      return `مقاومة ${formatOhms(p.ohms ?? 220)}`;
    case 'led':
      return `${ledName((p.color as LedColor) ?? 'red', lang)}${p.burnt ? ' (محترق)' : ''}`;
    case 'battery':
      return batteryName(p.battery ?? '9v', lang);
    case 'wire':
      return `سلك توصيل ${WIRE_AR[(p.color as WireColor) ?? 'red']}`;
    case 'pot':
      return `مقاومة متغيرة ${formatOhms(p.ohms ?? 10000)}`;
    case 'cap':
      return `مكثف ${formatFarads(p.uf ?? 1000)}${p.burnt ? ' (انفجر!)' : ''}`;
    case 'meter':
      return 'ملتيمتر (فولت)';
    default:
      return KIND_AR[p.kind];
  }
};

const PRESETS_AR: Record<string, { title: string; blurb: string }> = {
  'first-led': {
    title: 'أول LED',
    blurb: 'البطارية ← مقاومة 330 Ω ← LED أحمر ← العودة إلى −. المقاومة تُبقي التيار قرب 20 mA.',
  },
  doorbell: {
    title: 'جرس الباب',
    blurb: 'اضغط الزر مطوّلًا: يرنّ الطنّان ويضيء الـLED الأصفر. اتركه فتنفتح الدارة.',
  },
  series: {
    title: 'LED على التوالي',
    blurb: 'مصباحا LED أخضران على مسار واحد، فيمرّ فيهما التيار نفسه. كل واحد يأخذ نحو 2 V.',
  },
  parallel: {
    title: 'LED على التوازي',
    blurb: 'LED أحمر وآخر أصفر جنبًا إلى جنب. الأحمر يحتاج جهدًا أقل، فيأخذ حصة أكبر من التيار.',
  },
  dimmer: {
    title: 'مقبض التعتيم',
    blurb: 'المقاومة المتغيرة مقاومة يمكنك تدويرها. اسحب مقبضها (أو انقر عليها واستخدم المنزلق) لتعتيم الـLED. مقاومة 220 Ω تحميه عند أقصى سطوع.',
  },
  fade: {
    title: 'الخفوت (مكثف)',
    blurb: 'اضغط الزر مطوّلًا: يشحن المكثف ويضيء الـLED. اتركه: يُبقي المكثف الـLED مضيئًا ثم يخفت ببطء مع نفاد الشحنة.',
  },
  meter: {
    title: 'قِسها',
    blurb: 'مقاومتان متساويتان تقسمان 9 V إلى نصفين. المجس الأحمر في المنتصف والأسود على −، فيقرأ نحو 4.5 V. غيّر مقاومة وراقب القراءة.',
  },
  'no-resistor': {
    title: 'بلا مقاومة؟!',
    blurb: 'LED موصول مباشرة على 9 V. يمرّ أكثر من نصف أمبير: يتوهج ويرتعش ثم يحترق. لهذا نستعمل المقاومات.',
  },
};

export const presetText = (i: number, lang: Lang) => {
  const p = PRESETS[i];
  const ar = lang === 'ar' ? PRESETS_AR[p.id] : undefined;
  return ar ?? { title: p.title, blurb: p.blurb };
};

export const BB_UI = {
  en: {
    loading: 'Warming up the soldering iron…',
    tools: {
      select: 'Select',
      delete: 'Delete',
      wire: 'Wire',
      resistor: 'Resistor',
      led: 'LED',
      button: 'Button',
      buzzer: 'Buzzer',
      pot: 'Pot',
      cap: 'Capacitor',
      meter: 'Meter',
    } as Record<Tool, string>,
    kind: (k: PartKind) =>
      ({ battery: 'battery', resistor: 'resistor', led: 'LED', button: 'push button', buzzer: 'buzzer', wire: 'jumper wire', pot: 'potentiometer', cap: 'capacitor', meter: 'multimeter' })[k],
    meterHelp: 'Meter: tap where the red probe goes, then where the black probe goes. It shows the voltage between them.',
    toolHelp: (t: string) => `${t}: tap the hole for the first leg, then the hole for the second.`,
    deleteHelp: 'Delete: tap a part to remove it.',
    occupied: 'That hole already has a leg in it.',
    tooFar: (kind: string, n: number) => `The ${kind}'s legs only reach about ${n} holes.`,
    batteryStays: 'The battery stays. Use its switch to turn it off.',
    removed: (name: string) => `Removed the ${name}.`,
    probesPlaced: 'Probes placed. The meter shows the red probe’s voltage minus the black probe’s.',
    shorted: (kind: string) => `Both legs are in the same strip, so the ${kind} is shorted out. Move one leg to another column.`,
    placed: (name: string) => `${name} placed. Tap two more holes for another, or pick Select.`,
    nothingToUndo: 'Nothing to undo.',
    undone: 'Undone.',
    moving: (name: string) => `Moving the ${name}: tap the two new holes.`,
    cleared: 'Board cleared. Pick a part and tap two holes to place it.',
    capBang: 'Bang! The capacitor was in backwards. Electrolytic capacitors have a + leg and a − leg (the striped side). Tap it to flip and replace it.',
    sayCapBang: 'Bang! That capacitor was backwards.',
    ledPop: 'Pop! Too much current burnt out the LED. Add a resistor in series, then tap it and press Replace.',
    sayLedPop: 'Pop! That LED needed a resistor.',
    sayShort: 'Short circuit! + is wired straight to −.',
    sayLit: ['It lights up!', 'Nice circuit!', 'Electrons go brrr', 'Look at it glow!'],
    railConnected: 'Whole rail is connected',
    stripConnected: (col: number, half: string) => `Strip ${col} (${half}) is connected`,
    notConnected: 'Not connected to anything',
    floating: 'Floating: no path to the battery',
    vsMinus: (v: string) => `${v} vs battery −`,
    legOf: (name: string) => `Leg of: ${name}`,
    blackProbe: (h: string) => `Now tap where the black probe goes (red is on ${h}).`,
    redProbe: 'Tap where the red probe goes.',
    secondLeg: (h: string) => `Now tap the hole for the second leg (from ${h}). Esc cancels.`,
    placing: (t: string) => `Placing ${t.toLowerCase()}: tap the first hole.`,
    tapDelete: 'Tap a part to delete it.',
    idleTouch: 'Tap a part to inspect it. Hold a button to press it.',
    idleMouse: 'Click a part to inspect it, hold a button to press it, drag to orbit, scroll to zoom.',
    value: 'VALUE',
    stripe: 'Stripe = − leg',
    colour: 'COLOUR',
    undoTip: 'Undo (Ctrl+Z)',
    undo: 'Undo',
    examples: 'Examples ▾',
    battery: 'Battery',
    on: 'ON',
    off: 'OFF',
    viewTip: 'Switch between 3D and top view',
    topView: 'Top view',
    view3d: '3D view',
    currentTip: 'Show current flow',
    current: 'Current',
    pixelTip: 'Retro pixel rendering',
    pixel: 'Pixel',
    meterTip: 'Multimeter reading',
    shortBanner: (a: string) => `SHORT CIRCUIT! ${a} straight from + to −. The battery is getting hot.`,
    clearBoard: 'Clear the board (start from scratch)',
    closeLesson: 'Close lesson',
    batteryOff: 'Battery off',
    // Inspector
    rows: {
      voltage: 'Voltage',
      delivering: 'Delivering',
      power: 'Power',
      current: 'Current',
      across: 'Voltage across',
      brightness: 'Brightness',
      needs: 'Needs',
      resistanceNow: 'Resistance now',
      knob: 'Knob',
      charge: 'Charge',
      reading: 'Reading',
      redProbe: 'Red probe',
      blackProbe: 'Black probe',
    },
    toTurnOn: (v: string) => `${v} V to turn on`,
    notes: {
      battShort: 'Short circuit! Something connects + straight to −.',
      battOff: 'Switched off. Nothing will flow.',
      ledBurnt: 'Burnt out. Too much current flowed. Add a resistor before replacing it.',
      ledHot: 'Too much current! It will burn out. Use a bigger resistor.',
      ledLit: 'Lit. 5–20 mA is the happy range for an LED.',
      ledBack: "It's backwards. LEDs only conduct one way: flip it so the anode (+) faces the battery's +.",
      ledLow: (need: string, got: string) => `Not enough voltage: it needs ${need} V but gets ${got} V.`,
      ledNone: 'No current. Is the circuit a complete loop back to −?',
      buzzOn: 'Beeping! Active buzzers have their own oscillator inside.',
      buzzBack: "It's backwards. The + leg must face the battery's +.",
      buzzOff: (v: number) => `Silent. It needs about ${v} V and a complete loop.`,
      pressed: 'Pressed: the switch is closed, current can flow.',
      released: 'Released: the switch is open, nothing flows through it.',
      pot: 'Drag the knob in 3D (or use the slider) to change its resistance. Less resistance, more current.',
      capVented: 'Vented! It was connected backwards. The striped leg must go to the lower voltage (−).',
      capBack: 'Backwards! The striped (−) leg is at the higher voltage. Flip it before it pops.',
      capCharging: 'Charging: it stores energy like a tiny bucket of electrons.',
      capDischarging: 'Discharging: it is giving its stored energy back to the circuit.',
      capHolding: 'Holding its charge.',
      capEmpty: 'Empty. Connect it to a voltage to charge it.',
      meter: 'A voltmeter shows the difference between its probes and draws no current. Put black on − to measure any point.',
      wireHot: 'Lots of current in this wire. Check for a short.',
    },
    closeInspector: 'Close inspector',
    leads: 'Leads: + rail / − rail (top)',
    resistance: 'Resistance',
    knobPos: 'Knob position',
    potValue: 'Potentiometer value',
    capacitance: 'Capacitance',
    batteryType: 'Battery type',
    switchOff: 'Switch off',
    switchOn: 'Switch on',
    hold: 'Hold to press',
    replace: (kind: PartKind) => `Replace ${kind === 'led' ? 'LED' : 'capacitor'}`,
    moveProbes: 'Move probes',
    move: 'Move',
    flip: 'Flip',
    del: 'Delete',
  },
  ar: {
    loading: 'تسخين كاوية اللحام…',
    tools: {
      select: 'تحديد',
      delete: 'حذف',
      wire: 'سلك',
      resistor: 'مقاومة',
      led: 'LED',
      button: 'زر',
      buzzer: 'طنّان',
      pot: 'متغيرة',
      cap: 'مكثف',
      meter: 'مقياس',
    } as Record<Tool, string>,
    kind: (k: PartKind) => KIND_AR[k],
    meterHelp: 'المقياس: انقر مكان المجس الأحمر، ثم مكان المجس الأسود. يعرض الجهد بينهما.',
    toolHelp: (t: string) => `${t}: انقر الثقب للساق الأولى، ثم الثقب للساق الثانية.`,
    deleteHelp: 'حذف: انقر قطعة لإزالتها.',
    occupied: 'في هذا الثقب ساق بالفعل.',
    tooFar: (kind: string, n: number) => `ساقا ${kind} تصلان إلى نحو ${n} ثقوب فقط.`,
    batteryStays: 'البطارية تبقى. استعمل مفتاحها لإطفائها.',
    removed: (name: string) => `أُزيلت القطعة: ${name}.`,
    probesPlaced: 'وُضع المجسّان. يعرض المقياس جهد المجس الأحمر ناقص جهد الأسود.',
    shorted: (kind: string) => `الساقان في الشريط نفسه، فـ${kind} في دارة قصيرة. انقل ساقًا إلى عمود آخر.`,
    placed: (name: string) => `وُضعت ${name}. انقر ثقبين آخرين لقطعة أخرى، أو اختر «تحديد».`,
    nothingToUndo: 'لا شيء للتراجع عنه.',
    undone: 'تم التراجع.',
    moving: (name: string) => `نقل ${name}: انقر الثقبين الجديدين.`,
    cleared: 'مُسحت اللوحة. اختر قطعة وانقر ثقبين لوضعها.',
    capBang: 'بوم! كان المكثف معكوسًا. للمكثفات الكيميائية ساق + وساق − (الجهة المخطّطة). انقر عليه لقلبه واستبداله.',
    sayCapBang: 'بوم! كان المكثف معكوسًا.',
    ledPop: 'طق! احترق الـLED من كثرة التيار. أضف مقاومة على التوالي، ثم انقر عليه واضغط «استبدال».',
    sayLedPop: 'طق! كان الـLED يحتاج مقاومة.',
    sayShort: 'دارة قصيرة! + موصول مباشرة بـ −.',
    sayLit: ['إنه يضيء!', 'دارة رائعة!', 'الإلكترونات تجري!', 'انظر إلى توهجه!'],
    railConnected: 'السكة كلها موصولة',
    stripConnected: (col: number, half: string) => `الشريط ${col} (${half}) موصول`,
    notConnected: 'غير موصول بأي شيء',
    floating: 'عائم: لا مسار إلى البطارية',
    vsMinus: (v: string) => `${v} مقارنة بـ − البطارية`,
    legOf: (name: string) => `ساق: ${name}`,
    blackProbe: (h: string) => `انقر الآن مكان المجس الأسود (الأحمر على ${h}).`,
    redProbe: 'انقر مكان المجس الأحمر.',
    secondLeg: (h: string) => `انقر الآن ثقب الساق الثانية (من ${h}). Esc للإلغاء.`,
    placing: (t: string) => `وضع ${t}: انقر الثقب الأول.`,
    tapDelete: 'انقر قطعة لحذفها.',
    idleTouch: 'انقر قطعة لفحصها. اضغط زرًا مطوّلًا لتشغيله.',
    idleMouse: 'انقر قطعة لفحصها، اضغط زرًا مطوّلًا لتشغيله، اسحب للتدوير، مرّر للتكبير.',
    value: 'القيمة',
    stripe: 'الخط = الساق −',
    colour: 'اللون',
    undoTip: 'تراجع (Ctrl+Z)',
    undo: 'تراجع',
    examples: 'أمثلة ▾',
    battery: 'البطارية',
    on: 'تشغيل',
    off: 'إطفاء',
    viewTip: 'التبديل بين العرض ثلاثي الأبعاد والعرض العلوي',
    topView: 'عرض علوي',
    view3d: 'عرض 3D',
    currentTip: 'إظهار سريان التيار',
    current: 'التيار',
    pixelTip: 'عرض بكسل قديم',
    pixel: 'بكسل',
    meterTip: 'قراءة الملتيمتر',
    shortBanner: (a: string) => `دارة قصيرة! ${a} مباشرة من + إلى −. البطارية تسخن.`,
    clearBoard: 'مسح اللوحة (البدء من الصفر)',
    closeLesson: 'إغلاق الدرس',
    batteryOff: 'البطارية مطفأة',
    rows: {
      voltage: 'الجهد',
      delivering: 'تُعطي',
      power: 'القدرة',
      current: 'التيار',
      across: 'الجهد عبرها',
      brightness: 'السطوع',
      needs: 'يحتاج',
      resistanceNow: 'المقاومة الآن',
      knob: 'المقبض',
      charge: 'الشحنة',
      reading: 'القراءة',
      redProbe: 'المجس الأحمر',
      blackProbe: 'المجس الأسود',
    },
    toTurnOn: (v: string) => `${v} V ليضيء`,
    notes: {
      battShort: 'دارة قصيرة! شيء ما يوصل + مباشرة بـ −.',
      battOff: 'مطفأة. لن يسري شيء.',
      ledBurnt: 'محترق. سرى تيار كبير. أضف مقاومة قبل استبداله.',
      ledHot: 'تيار كبير جدًا! سيحترق. استعمل مقاومة أكبر.',
      ledLit: 'مضيء. من 5 إلى 20 mA هو المجال المريح للـLED.',
      ledBack: 'إنه معكوس. الـLED يمرّر في اتجاه واحد: اقلبه ليواجه المصعد (+) قطب + البطارية.',
      ledLow: (need: string, got: string) => `جهد غير كافٍ: يحتاج ${need} V ويحصل على ${got} V.`,
      ledNone: 'لا تيار. هل الدارة حلقة كاملة تعود إلى −؟',
      buzzOn: 'يطنّ! للطنّانات النشطة مذبذب داخلي خاص بها.',
      buzzBack: 'إنه معكوس. يجب أن تواجه الساق + قطب + البطارية.',
      buzzOff: (v: number) => `صامت. يحتاج نحو ${v} V وحلقة كاملة.`,
      pressed: 'مضغوط: المفتاح مغلق، يمكن للتيار أن يسري.',
      released: 'محرَّر: المفتاح مفتوح، لا يسري عبره شيء.',
      pot: 'اسحب المقبض في العرض 3D (أو استعمل المنزلق) لتغيير مقاومتها. مقاومة أقل، تيار أكبر.',
      capVented: 'انفجر! كان موصولًا بالعكس. يجب أن تذهب الساق المخطّطة إلى الجهد الأدنى (−).',
      capBack: 'معكوس! الساق المخطّطة (−) على الجهد الأعلى. اقلبه قبل أن ينفجر.',
      capCharging: 'يشحن: يخزّن الطاقة كدلو صغير من الإلكترونات.',
      capDischarging: 'يفرّغ: يعيد طاقته المخزّنة إلى الدارة.',
      capHolding: 'يحتفظ بشحنته.',
      capEmpty: 'فارغ. صِله بجهد لشحنه.',
      meter: 'الفولتميتر يعرض الفرق بين مجسّيه ولا يسحب تيارًا. ضع الأسود على − لقياس أي نقطة.',
      wireHot: 'تيار كبير في هذا السلك. تحقّق من وجود دارة قصيرة.',
    },
    closeInspector: 'إغلاق الفاحص',
    leads: 'الأطراف: سكة + / سكة − (أعلى)',
    resistance: 'المقاومة',
    knobPos: 'موضع المقبض',
    potValue: 'قيمة المقاومة المتغيرة',
    capacitance: 'السعة',
    batteryType: 'نوع البطارية',
    switchOff: 'إطفاء',
    switchOn: 'تشغيل',
    hold: 'اضغط مطوّلًا',
    replace: (kind: PartKind) => (kind === 'led' ? 'استبدال الـLED' : 'استبدال المكثف'),
    moveProbes: 'نقل المجسّين',
    move: 'نقل',
    flip: 'قلب',
    del: 'حذف',
  },
} as const;

export type BBStrings = (typeof BB_UI)[Lang];
