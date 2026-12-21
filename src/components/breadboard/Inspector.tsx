'use client';

// The card that opens when a part is tapped: live readings, what they mean, and its settings.

import React from 'react';
import {
  BATTERIES,
  BUZZER,
  BatteryType,
  CAP_VALUES,
  LED_FULL_BRIGHT,
  LED_HOT,
  LED_SPECS,
  LedColor,
  POT_VALUES,
  Part,
  PartKind,
  RESISTOR_VALUES,
  WIRE_COLORS,
  WIRE_HEX,
  formatAmps,
  formatFarads,
  formatOhms,
  formatVolts,
  ldrOhms,
  potOhms,
} from '@/lib/circuit/parts';
import { DEFAULT_DELAY, MCU, MCU_DELAYS, MCU_PROGRAMS, hasDelay, sketchFor, type McuProgram } from '@/lib/circuit/mcu';
import { batteryName, holeName, ledName, partName, wireName } from '@/lib/circuit/strings';
import type { BBStrings, Lang } from '@/lib/circuit/strings';
import type { SolveResult } from '@/lib/circuit/solver';
import { Glyph } from './Glyph';

const field = 'win9x-box-recessed bg-base text-text px-1 py-1 text-[11px] font-mono';
// Parts where it matters which leg goes where.
const FLIPS: PartKind[] = ['led', 'buzzer', 'cap', 'meter', 'diode', 'motor'];
const roundTo2 = (v: number) => Number(v.toPrecision(2));

export const Inspector: React.FC<{
  part: Part;
  result: SolveResult;
  pressed: boolean;
  /** ESP32 pin level right now, 0..1. */
  level: number;
  mobile: boolean;
  lang: Lang;
  ui: BBStrings;
  onClose: () => void;
  onChange: (patch: Partial<Part>) => void;
  onDelete: () => void;
  onMove: () => void;
  onPress: (down: boolean) => void;
}> = ({ part, result, pressed, level, mobile, lang, ui, onClose, onChange, onDelete, onMove, onPress }) => {
  const R = ui.rows;
  const N = ui.notes;
  const r = result.parts[part.id];
  const current = r?.current ?? 0;
  const drop = r?.drop ?? 0;
  const rows: [string, string][] = [];
  let note: { text: string; tone: 'good' | 'warn' | 'info' } | null = null;

  if (part.kind === 'battery') {
    const spec = BATTERIES[part.battery ?? '9v'];
    rows.push([R.voltage, formatVolts(spec.volts)], [R.delivering, formatAmps(result.batteryCurrent)], [R.power, `${(Math.abs(result.batteryCurrent) * drop * 1000).toFixed(0)} mW`]);
    if (result.short) note = { text: N.battShort, tone: 'warn' };
    else if (part.on === false) note = { text: N.battOff, tone: 'info' };
  } else {
    rows.push([R.current, formatAmps(current)], [R.across, formatVolts(Math.abs(drop))]);
    if (part.kind === 'resistor') rows.push([R.power, `${((r?.power ?? 0) * 1000).toFixed(1)} mW`]);
    if (part.kind === 'led') {
      const spec = LED_SPECS[(part.color as LedColor) ?? 'red'];
      const bright = Math.min(100, Math.round(Math.sqrt(Math.max(0, current) / LED_FULL_BRIGHT) * 100));
      rows.push([R.brightness, part.burnt ? '—' : `${bright}%`], [R.needs, ui.toTurnOn(spec.vf.toFixed(1))]);
      if (part.burnt) note = { text: N.ledBurnt, tone: 'warn' };
      else if (current > LED_HOT) note = { text: N.ledHot, tone: 'warn' };
      else if (current > 1e-4) note = { text: N.ledLit, tone: 'good' };
      else if (drop < -0.3) note = { text: N.ledBack, tone: 'warn' };
      else if (drop > 0.1) note = { text: N.ledLow(spec.vf.toFixed(1), drop.toFixed(2)), tone: 'info' };
      else note = { text: N.ledNone, tone: 'info' };
    }
    if (part.kind === 'buzzer') {
      if (r?.on) note = { text: N.buzzOn, tone: 'good' };
      else if (drop < -0.3) note = { text: N.buzzBack, tone: 'warn' };
      else note = { text: N.buzzOff(BUZZER.vf + 0.6), tone: 'info' };
    }
    if (part.kind === 'button') note = { text: pressed ? N.pressed : N.released, tone: 'info' };
    if (part.kind === 'pot') {
      rows.push([R.resistanceNow, formatOhms(Math.round(potOhms(part)))], [R.knob, `${Math.round((part.pos ?? 0.5) * 100)}%`]);
      note = { text: N.pot, tone: 'info' };
    }
    if (part.kind === 'cap') {
      const v = result.capV[part.id] ?? drop;
      rows.splice(1, 1, [R.charge, formatVolts(v)]);
      if (part.burnt) note = { text: N.capVented, tone: 'warn' };
      else if (v < -0.3) note = { text: N.capBack, tone: 'warn' };
      else if (current > 1e-4) note = { text: N.capCharging, tone: 'good' };
      else if (current < -1e-4) note = { text: N.capDischarging, tone: 'good' };
      else note = { text: Math.abs(v) > 0.05 ? N.capHolding : N.capEmpty, tone: 'info' };
    }
    if (part.kind === 'meter') {
      rows.length = 0;
      rows.push([R.reading, formatVolts(drop)], [R.redProbe, holeName(part.pins[0], lang)], [R.blackProbe, holeName(part.pins[1], lang)]);
      note = { text: N.meter, tone: 'info' };
    }
    if (part.kind === 'diode') note = current > 1e-5 ? { text: N.diodeOn, tone: 'good' } : drop < -0.1 ? { text: N.diodeOff, tone: 'info' } : { text: N.diodeIdle, tone: 'info' };
    if (part.kind === 'switch') {
      rows.push([R.state, part.on ? ui.closed : ui.open]);
      note = { text: part.on ? N.swOn : N.swOff, tone: 'info' };
    }
    if (part.kind === 'ldr') {
      rows.push([R.resistanceNow, formatOhms(roundTo2(ldrOhms(part)))], [R.light, `${Math.round((part.light ?? 0.5) * 100)}%`]);
      note = { text: N.ldr, tone: 'info' };
    }
    if (part.kind === 'motor') {
      rows.push([R.speed, r?.on ? `${Math.min(100, Math.round((Math.abs(drop) / 9) * 100))}%` : '0%']);
      note = r?.on ? { text: N.motorOn, tone: 'good' } : { text: N.motorOff, tone: 'info' };
    }
    if (part.kind === 'fuse') note = part.burnt ? { text: N.fuseBlown, tone: 'warn' } : { text: N.fuseOk, tone: 'info' };
    if (part.kind === 'mcu') {
      rows.length = 0;
      rows.push([R.pin, level > 0 && level < 1 ? `PWM ${Math.round(level * 100)}%` : level > 0 ? ui.high : ui.low], [R.voltage, formatVolts(drop)], [R.delivering, formatAmps(-current)]);
      note = Math.abs(current) > MCU.maxCurrent ? { text: N.mcuHot, tone: 'warn' } : { text: N.mcu, tone: 'info' };
    }
    if (part.kind === 'wire' && Math.abs(current) > 0.5) note = { text: N.wireHot, tone: 'warn' };
  }

  return (
    <div
      className={`over-canvas absolute z-20 win9x-box-raised p-2 text-[10px] ${mobile ? 'start-1 end-1 bottom-1 max-h-[55%] overflow-y-auto' : 'end-2 top-2 w-64'}`}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-text leading-snug">{partName(part, lang)}</div>
        <button onClick={onClose} aria-label={ui.closeInspector} className="win9x-button w-5 h-5 leading-none shrink-0">
          ×
        </button>
      </div>
      <div className="font-mono text-[10px] text-lavender mt-0.5">
        {part.kind === 'battery' ? ui.leads : <bdi dir="ltr">{`${holeName(part.pins[0], lang)} → ${holeName(part.pins[1], lang)}`}</bdi>}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 mt-2 font-body text-[12px]">
        {rows.map(([k, v]) => (
          <React.Fragment key={k}>
            <dt className="text-textDim">{k}</dt>
            <dd className="text-text font-mono text-end">{v}</dd>
          </React.Fragment>
        ))}
      </dl>
      {note && <p className={`mt-2 font-body text-[12px] leading-snug ${note.tone === 'warn' ? 'text-red' : note.tone === 'good' ? 'text-green' : 'text-textDim'}`}>{note.text}</p>}

      {part.kind === 'mcu' && (
        <pre dir="ltr" tabIndex={0} aria-label={ui.sketch} className="win9x-box-recessed bg-base text-text font-mono text-[10px] leading-snug p-1.5 mt-1.5 max-h-40 overflow-auto select-text">
          {sketchFor(part.program ?? 'blink', part.delay)}
        </pre>
      )}

      <div className="flex flex-wrap items-center gap-1 mt-2">
        {part.kind === 'mcu' && (
          <>
            <select value={part.program ?? 'blink'} onChange={(e) => onChange({ program: e.target.value as McuProgram })} aria-label={ui.program} className={field}>
              {MCU_PROGRAMS.map((id) => (
                <option key={id} value={id}>
                  {ui.programs[id]}
                </option>
              ))}
            </select>
            {hasDelay(part.program ?? 'blink') && (
              <select value={part.delay ?? DEFAULT_DELAY} onChange={(e) => onChange({ delay: Number(e.target.value) })} aria-label={ui.delay} className={field}>
                {MCU_DELAYS.map((ms) => (
                  <option key={ms} value={ms}>
                    {ms} ms
                  </option>
                ))}
              </select>
            )}
          </>
        )}
        {part.kind === 'ldr' && (
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round((part.light ?? 0.5) * 100)}
            onChange={(e) => onChange({ light: Number(e.target.value) / 100 })}
            aria-label={ui.lightSlider}
            className="flex-1 min-w-[120px] accent-[rgb(var(--c-spidey))]"
          />
        )}
        {part.kind === 'switch' && (
          <button onClick={() => onChange({ on: !part.on })} aria-pressed={!!part.on} className={`win9x-button h-9 px-3 flex-1 ${part.on ? 'win9x-button-spidey' : ''}`}>
            {ui.toggle(!!part.on)}
          </button>
        )}
        {part.kind === 'resistor' && (
          <select
            value={part.ohms ?? 220}
            onChange={(e) => onChange({ ohms: Number(e.target.value) })}
            aria-label={ui.resistance}
            className={field}
          >
            {RESISTOR_VALUES.map((v) => (
              <option key={v} value={v}>
                {formatOhms(v)}
              </option>
            ))}
          </select>
        )}
        {part.kind === 'pot' && (
          <>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round((part.pos ?? 0.5) * 100)}
              onChange={(e) => onChange({ pos: Number(e.target.value) / 100 })}
              aria-label={ui.knobPos}
              className="flex-1 min-w-[120px] accent-[rgb(var(--c-spidey))]"
            />
            <select
              value={part.ohms ?? 10000}
              onChange={(e) => onChange({ ohms: Number(e.target.value) })}
              aria-label={ui.potValue}
              className={field}
            >
              {POT_VALUES.map((v) => (
                <option key={v} value={v}>
                  {formatOhms(v)}
                </option>
              ))}
            </select>
          </>
        )}
        {part.kind === 'cap' && (
          <select
            value={part.uf ?? 1000}
            onChange={(e) => onChange({ uf: Number(e.target.value) })}
            aria-label={ui.capacitance}
            className={field}
          >
            {CAP_VALUES.map((v) => (
              <option key={v} value={v}>
                {formatFarads(v)}
              </option>
            ))}
          </select>
        )}
        {part.kind === 'led' &&
          (Object.keys(LED_SPECS) as LedColor[]).map((c) => (
            <button
              key={c}
              onClick={() => onChange({ color: c })}
              aria-label={ledName(c, lang)}
              aria-pressed={part.color === c}
              className={`w-6 h-6 border-2 ${part.color === c ? 'border-text' : 'border-slate/60'}`}
              style={{ background: LED_SPECS[c].hex }}
            />
          ))}
        {part.kind === 'wire' &&
          WIRE_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => onChange({ color: c })}
              aria-label={wireName(c, lang)}
              aria-pressed={part.color === c}
              className={`w-6 h-6 border-2 ${part.color === c ? 'border-text' : 'border-slate/60'}`}
              style={{ background: WIRE_HEX[c] }}
            />
          ))}
        {part.kind === 'battery' && (
          <>
            <select
              value={part.battery ?? '9v'}
              onChange={(e) => onChange({ battery: e.target.value as BatteryType })}
              aria-label={ui.batteryType}
              className={field}
            >
              {(Object.keys(BATTERIES) as BatteryType[]).map((b) => (
                <option key={b} value={b}>
                  {batteryName(b, lang)}
                </option>
              ))}
            </select>
            <button onClick={() => onChange({ on: part.on === false })} className={`win9x-button h-7 px-2 ${part.on !== false ? 'win9x-button-spidey' : ''}`}>
              {part.on !== false ? ui.switchOff : ui.switchOn}
            </button>
          </>
        )}
      </div>

      <div className="flex flex-wrap gap-1 mt-2">
        {part.kind === 'button' && (
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              onPress(true);
            }}
            onPointerUp={() => onPress(false)}
            onPointerLeave={() => pressed && onPress(false)}
            className={`win9x-button h-9 px-3 flex-1 ${pressed ? 'win9x-button-spidey' : ''}`}
            style={{ touchAction: 'none' }}
          >
            {ui.hold}
          </button>
        )}
        {(part.kind === 'led' || part.kind === 'cap' || part.kind === 'fuse') && part.burnt && (
          <button onClick={() => onChange({ burnt: false })} className="win9x-button h-7 px-2 win9x-button-spidey">
            {ui.replace(part.kind)}
          </button>
        )}
        {part.kind !== 'battery' && (
          <>
            <button onClick={onMove} className="win9x-button h-7 px-2 flex items-center gap-1">
              <Glyph kind="move" /> {part.kind === 'meter' ? ui.moveProbes : ui.move}
            </button>
            {FLIPS.includes(part.kind) && (
              <button onClick={() => onChange({ pins: [part.pins[1], part.pins[0]] })} className="win9x-button h-7 px-2 flex items-center gap-1">
                <Glyph kind="flip" /> {ui.flip}
              </button>
            )}
            <button onClick={onDelete} className="win9x-button h-7 px-2 flex items-center gap-1">
              <Glyph kind="delete" /> {ui.del}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
