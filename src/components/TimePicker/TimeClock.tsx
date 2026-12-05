import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { isTimeDisabled, localeUses12h, parseTime, toTime, type TimeRules } from '../../utils/date';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface TimeClockProps extends ScopeProps, TimeRules {
  /** 24h `HH:mm` or null. */
  value?: string | null;
  onChange?: (value: string) => void;
  /** Force 12h (AM/PM) or 24h. Defaults to the locale's habit. */
  hour12?: boolean;
  /** Minutes between choices: 1 (any minute, default), 5, 10, 15, 30. Dragging the hand snaps to this. */
  minuteStep?: number;
  locale?: string;
  /** Accessible group label. Default "Time". */
  label?: string;
  /** `sm` is a smaller dial for tight spaces (two clocks side by side). */
  size?: 'md' | 'sm';
  className?: string;
}

const C = 120; // dial centre in the 240 × 240 viewBox
const R_OUT = 92; // radius of the main number ring
const R_IN = 60; // inner ring (hours 13–00 on a 24h clock)
const BUBBLE = 19;

const polar = (k: number, total: number, r: number) => {
  const a = (k / total) * 2 * Math.PI - Math.PI / 2;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};
const two = (n: number) => String(n).padStart(2, '0');

/**
 * Round analog clock: pick the hour (the dial then moves on to minutes by itself), with AM/PM on 12h clocks.
 * Tap, or press-and-drag, anywhere on the dial. With a keyboard: ←/↓ ↑/→ step, PageUp/PageDown jump,
 * Home/End go to the ends, Enter moves from hours to minutes. Times that break a rule are dimmed and can't be picked.
 */
export function TimeClock(props: TimeClockProps) {
  const [scope, rest] = splitScope(props);
  const { value, onChange, hour12, minuteStep = 1, locale, label = 'Time', size = 'md', className, ...rules } = rest;
  const use12 = hour12 ?? localeUses12h(locale);
  const t = parseTime(value);
  const base = t ?? { h: 9, m: 0 };
  const [mode, setMode] = useState<'hour' | 'minute'>('hour');
  const dial = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const picked = useRef(false); // did this press land on a pickable hour?

  const periods = useMemo(() => {
    const part = (h: number) =>
      new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true }).formatToParts(new Date(2000, 0, 1, h)).find((p) => p.type === 'dayPeriod')?.value ?? (h < 12 ? 'AM' : 'PM');
    return [part(1), part(13)];
  }, [locale]);

  const step = Math.max(1, Math.min(30, Math.round(minuteStep)));
  const minuteKeys = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
  const ok = (h: number, m: number) => !isTimeDisabled(toTime({ h, m }), rules);
  const firstOkMinute = (h: number) => minuteKeys.find((m) => ok(h, m));
  const hourOk = (h: number) => firstOkMinute(h) !== undefined;

  const pm = base.h >= 12;
  const h24 = (k: number, isPm: boolean) => (use12 ? (k % 12) + (isPm ? 12 : 0) : k);
  const hourKeys = use12 ? Array.from({ length: 12 }, (_, i) => i + 1) : Array.from({ length: 24 }, (_, i) => i);
  const shownHour = t ? (use12 ? base.h % 12 || 12 : base.h) : null;

  const emit = (h: number, m: number) => onChange?.(toTime({ h, m }));
  // Moving to an hour where the current minute is blocked jumps to the first allowed minute.
  const settle = (h: number, m: number) => emit(h, ok(h, m) ? m : (firstOkMinute(h) ?? m));
  const pickHour = (k: number) => { if (hourOk(h24(k, pm))) { picked.current = true; settle(h24(k, pm), base.m); } };
  const pickMinute = (m: number) => { if (ok(base.h, m)) emit(base.h, m); };
  const pickPeriod = (isPm: boolean) => settle((base.h % 12) + (isPm ? 12 : 0), base.m);
  const periodOk = (isPm: boolean) => Array.from({ length: 12 }, (_, i) => i + (isPm ? 12 : 0)).some(hourOk);
  const hourDisabled = (k: number) => !hourOk(h24(k, pm));

  /* ----- pointer: angle (and distance, for the 24h inner ring) → value ----- */
  const fromPointer = (e: PointerEvent) => {
    const box = dial.current?.getBoundingClientRect();
    if (!box) return;
    const scale = 240 / box.width;
    const dx = (e.clientX - box.left) * scale - C;
    const dy = (e.clientY - box.top) * scale - C;
    const turn = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360; // 0° = 12 o'clock, clockwise
    if (mode === 'hour') {
      const k = Math.round(turn / 30) % 12;
      if (use12) pickHour(k === 0 ? 12 : k);
      else pickHour(Math.hypot(dx, dy) < (R_OUT + R_IN) / 2 ? (k === 0 ? 0 : 12 + k) : (k === 0 ? 12 : k));
    } else {
      pickMinute((Math.round(turn / 6 / step) * step) % 60);
    }
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    dial.current?.focus({ preventScroll: true });
    fromPointer(e);
  };
  const onMove = (e: PointerEvent) => { if (dragging.current) fromPointer(e); };
  const onUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    if (mode === 'hour' && picked.current) setMode('minute');
    picked.current = false;
  };

  /* ----- keyboard ----- */
  const cycle = (dir: 1 | -1, jump = 1) => {
    if (mode === 'hour') {
      const i = Math.max(hourKeys.indexOf(shownHour ?? hourKeys[0]), 0);
      for (let n = 1; n <= hourKeys.length; n++) {
        const k = hourKeys[(i + dir * n * jump + hourKeys.length * 2 * n) % hourKeys.length];
        if (!hourDisabled(k)) { pickHour(k); return; }
      }
    } else {
      const i = Math.max(minuteKeys.indexOf(Math.round(base.m / step) * step % 60), 0);
      for (let n = 1; n <= minuteKeys.length; n++) {
        const m = minuteKeys[(i + dir * n * jump + minuteKeys.length * 2 * n) % minuteKeys.length];
        if (ok(base.h, m)) { pickMinute(m); return; }
      }
    }
  };
  const onKey = (e: KeyboardEvent) => {
    const jump = mode === 'hour' ? 3 : Math.max(1, Math.round(15 / step));
    switch (e.key) {
      case 'ArrowRight': case 'ArrowUp': cycle(1); break;
      case 'ArrowLeft': case 'ArrowDown': cycle(-1); break;
      case 'PageUp': cycle(1, jump); break;
      case 'PageDown': cycle(-1, jump); break;
      case 'Home': { const f = mode === 'hour' ? hourKeys.find((k) => !hourDisabled(k)) : minuteKeys.find((m) => ok(base.h, m)); if (f !== undefined) (mode === 'hour' ? pickHour : pickMinute)(f); break; }
      case 'End': { const f = [...(mode === 'hour' ? hourKeys : minuteKeys)].reverse().find((k) => (mode === 'hour' ? !hourDisabled(k) : ok(base.h, k))); if (f !== undefined) (mode === 'hour' ? pickHour : pickMinute)(f); break; }
      case 'Enter': case ' ': if (mode === 'hour') setMode('minute'); break;
      default: return;
    }
    e.preventDefault();
  };

  /* ----- drawing ----- */
  const handEnd = (() => {
    if (!t) return null;
    if (mode === 'minute') return polar(t.m, 60, R_OUT);
    if (use12) return polar(base.h % 12, 12, R_OUT);
    return polar(base.h % 12, 12, base.h === 0 || base.h > 12 ? R_IN : R_OUT);
  })();
  const bubbleText = mode === 'minute' ? two(base.m) : two(shownHour ?? 0);

  const numbers = mode === 'hour'
    ? hourKeys.map((k) => {
        const inner = !use12 && (k === 0 || k > 12);
        const pos = polar(k % 12, 12, inner ? R_IN : R_OUT);
        return { key: k, text: use12 ? String(k) : two(k), ...pos, off: hourDisabled(k), on: shownHour === k, inner };
      })
    : Array.from({ length: 12 }, (_, i) => i * 5).map((m) => {
        const pos = polar(m, 60, R_OUT);
        const snapped = Math.round(m / step) * step % 60;
        return { key: m, text: two(m), ...pos, off: m % step !== 0 || !ok(base.h, snapped), on: t?.m === m, inner: false };
      });
  const bubbleOnLabel = numbers.some((n) => n.on);
  // A minute between two labels (27) puts the bubble on top of its neighbours: hide those labels instead of overprinting them.
  const underBubble = (k: number) => mode === 'minute' && t !== null && !bubbleOnLabel && Math.min(Math.abs(k - t.m), 60 - Math.abs(k - t.m)) <= 3;

  const segment = (m: 'hour' | 'minute') =>
    cx(
      'xu-focus xu:inline-flex xu:h-14 xu:min-w-[4.25rem] xu:items-center xu:justify-center xu:rounded-xl xu:text-4xl xu:font-medium xu:tabular-nums xu:transition-colors xu:motion-reduce:transition-none',
      size === 'sm' && 'xu:h-11 xu:min-w-14 xu:text-3xl',
      mode === m ? 'xu:bg-accent-soft xu:text-accent' : 'xu:bg-field xu:text-fg xu:hover:bg-accent-soft/60',
    );
  const periodBtn = (isPm: boolean) => {
    const on = t ? pm === isPm : false;
    return (
      <button
        key={String(isPm)}
        type="button"
        aria-pressed={on}
        disabled={!periodOk(isPm)}
        onClick={() => pickPeriod(isPm)}
        className={cx(
          'xu-focus xu:inline-flex xu:h-1/2 xu:min-h-7 xu:items-center xu:justify-center xu:rounded-lg xu:px-2.5 xu:text-xs xu:font-semibold xu:transition-colors xu:disabled:cursor-not-allowed xu:disabled:opacity-35 xu:motion-reduce:transition-none',
          on ? 'xu:bg-accent-solid xu:text-accent-solid-fg' : 'xu:text-muted xu:hover:bg-accent-soft',
        )}
      >
        {periods[isPm ? 1 : 0]}
      </button>
    );
  };

  const valueText = t ? `${mode === 'hour' ? 'Hour' : 'Minute'} ${mode === 'hour' ? (use12 ? shownHour : two(base.h)) : two(base.m)}${use12 && mode === 'hour' ? ` ${periods[pm ? 1 : 0]}` : ''}` : 'No time selected';

  return (
    <div role="group" aria-label={label} {...scopeAttrs(scope)} className={cx('xu:inline-flex xu:flex-col xu:items-center xu:gap-3 xu:text-fg', size === 'sm' ? 'xu:w-52' : 'xu:w-64', className)}>
      <div className="xu:flex xu:items-stretch xu:justify-center xu:gap-2">
        <div className="xu:flex xu:items-center xu:gap-1">
          <button type="button" aria-pressed={mode === 'hour'} aria-label={`Hours${t ? `, ${use12 ? shownHour : two(base.h)}` : ''}`} onClick={() => setMode('hour')} className={segment('hour')}>
            {t ? two(use12 ? base.h % 12 || 12 : base.h) : '--'}
          </button>
          <span aria-hidden="true" className="xu:text-3xl xu:font-medium xu:text-muted">:</span>
          <button type="button" aria-pressed={mode === 'minute'} aria-label={`Minutes${t ? `, ${two(base.m)}` : ''}`} onClick={() => setMode('minute')} className={segment('minute')}>
            {t ? two(base.m) : '--'}
          </button>
        </div>
        {use12 && <div className={cx('xu:flex xu:flex-col xu:justify-center xu:gap-1 xu:rounded-xl xu:bg-field xu:p-1', size === 'sm' ? 'xu:h-11' : 'xu:h-14')}>{periodBtn(false)}{periodBtn(true)}</div>}
      </div>

      <div
        ref={dial}
        role="slider"
        tabIndex={0}
        aria-label={mode === 'hour' ? 'Hours' : 'Minutes'}
        aria-orientation="horizontal"
        aria-valuemin={mode === 'hour' ? (use12 ? 1 : 0) : 0}
        aria-valuemax={mode === 'hour' ? (use12 ? 12 : 23) : 59}
        aria-valuenow={t ? (mode === 'hour' ? (shownHour ?? 0) : base.m) : undefined}
        aria-valuetext={valueText}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{ touchAction: 'none' }}
        className="xu-focus xu:aspect-square xu:w-full xu:cursor-pointer xu:select-none xu:rounded-full"
      >
        <svg viewBox="0 0 240 240" className="xu:block xu:size-full" aria-hidden="true">
          <circle cx={C} cy={C} r="116" className="xu:fill-accent-soft/50" />
          {mode === 'minute' && Array.from({ length: 60 }, (_, i) => {
            const a = polar(i, 60, 112);
            const b = polar(i, 60, i % 5 === 0 ? 105 : 108);
            const allowed = i % step === 0 && ok(base.h, i);
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={i % 5 === 0 ? 1.6 : 1} strokeLinecap="round" className={allowed ? 'xu:stroke-muted' : 'xu:stroke-line'} />;
          })}
          {!use12 && mode === 'hour' && <circle cx={C} cy={C} r={(R_OUT + R_IN) / 2} fill="none" className="xu:stroke-line" strokeWidth="1" strokeDasharray="2 4" />}
          {handEnd && (
            <g>
              <line x1={C} y1={C} x2={handEnd.x} y2={handEnd.y} className="xu:stroke-accent-solid" strokeWidth="2" strokeLinecap="round" />
              <circle cx={handEnd.x} cy={handEnd.y} r={BUBBLE} className="xu:fill-accent-solid" />
              {!bubbleOnLabel && <text x={handEnd.x} y={handEnd.y} textAnchor="middle" dominantBaseline="central" className="xu:fill-accent-solid-fg xu:tabular-nums" fontSize="15" fontWeight="600">{bubbleText}</text>}
            </g>
          )}
          <circle cx={C} cy={C} r="4" className="xu:fill-accent-solid" />
          {numbers.filter((n) => !underBubble(n.key)).map((n) => (
            <text
              key={n.key}
              x={n.x}
              y={n.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={n.inner ? 13 : 16}
              fontWeight={n.on ? 600 : 400}
              className={cx('xu:tabular-nums', n.on ? 'xu:fill-accent-solid-fg' : n.off ? 'xu:fill-muted xu:opacity-40' : 'xu:fill-fg')}
            >
              {n.text}
            </text>
          ))}
        </svg>
      </div>
      <p className="xu:m-0 xu:text-xs xu:text-muted" aria-hidden="true">{mode === 'hour' ? 'Tap or drag to pick the hour' : 'Drag the hand to any minute'}</p>
    </div>
  );
}
