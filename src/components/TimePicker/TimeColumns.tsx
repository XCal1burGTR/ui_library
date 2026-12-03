import { useEffect, useMemo, useRef, type KeyboardEvent } from 'react';
import { isTimeDisabled, localeUses12h, parseTime, toTime, type TimeRules } from '../../utils/date';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface TimeColumnsProps extends ScopeProps, TimeRules {
  /** 24h `HH:mm` or null. */
  value?: string | null;
  onChange?: (value: string) => void;
  /** Force 12h (AM/PM) or 24h. Defaults to the locale's habit. */
  hour12?: boolean;
  /** Minutes between choices: 1, 5, 10, 15, 30. Default 5. */
  minuteStep?: number;
  locale?: string;
  /** Accessible group label. Default "Time". */
  label?: string;
  className?: string;
}

interface Item { key: number; text: string; disabled?: boolean }

function Column({ label, items, selected, onPick }: { label: string; items: Item[]; selected: number | null; onPick: (k: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);

  // Keep the chosen row centred inside its own column (never scrolls the page).
  useEffect(() => {
    const col = ref.current;
    const el = col?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (col && el) col.scrollTop = el.offsetTop - col.clientHeight / 2 + el.clientHeight / 2;
  }, [selected]);

  const onKey = (e: KeyboardEvent) => {
    const opts = [...(ref.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? [])];
    const i = opts.indexOf(document.activeElement as HTMLButtonElement);
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: opts.length - 1 }[e.key];
    if (to === undefined || !opts[to]) return;
    e.preventDefault();
    opts[to].focus();
  };

  const firstOk = items.find((i) => !i.disabled)?.key;
  return (
    <div ref={ref} role="listbox" aria-label={label} onKeyDown={onKey} className="xu-scroll xu:flex xu:h-52 xu:w-16 xu:flex-col xu:gap-0.5 xu:overflow-y-auto xu:rounded-xl xu:bg-accent-soft/40 xu:p-1 xu:pointer-coarse:w-20">
      {items.map((it) => {
        const on = it.key === selected;
        return (
          <button
            key={it.key}
            type="button"
            role="option"
            aria-selected={on}
            // aria-disabled keeps blocked rows focusable so arrow keys can pass over them.
            aria-disabled={it.disabled || undefined}
            tabIndex={on || (selected === null && it.key === firstOk) ? 0 : -1}
            onClick={() => !it.disabled && onPick(it.key)}
            className={cx(
              'xu-focus xu:inline-flex xu:h-9 xu:shrink-0 xu:items-center xu:justify-center xu:rounded-lg xu:text-sm xu:tabular-nums xu:transition-[background-color,color,transform] xu:duration-150 xu:pointer-coarse:h-11',
              'xu:motion-safe:active:scale-95 xu:aria-disabled:cursor-not-allowed xu:aria-disabled:opacity-30 xu:aria-disabled:line-through xu:aria-disabled:hover:bg-transparent',
              on ? 'xu:bg-accent-solid xu:font-semibold xu:text-accent-solid-fg xu:shadow-xu-sm' : 'xu:text-fg xu:hover:bg-accent-soft',
            )}
          >
            {it.text}
          </button>
        );
      })}
    </div>
  );
}

/** Hour / minute (/ AM-PM) columns. Times that break a rule (min/max/after/before/disabledTimes) are shown struck through. */
export function TimeColumns(props: TimeColumnsProps) {
  const [scope, rest] = splitScope(props);
  const { value, onChange, hour12, minuteStep = 5, locale, label = 'Time', className, ...rules } = rest;
  const use12 = hour12 ?? localeUses12h(locale);
  const t = parseTime(value);
  const base = t ?? { h: 9, m: 0 };

  const periods = useMemo(() => {
    const part = (h: number) =>
      new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true }).formatToParts(new Date(2000, 0, 1, h)).find((p) => p.type === 'dayPeriod')?.value ?? (h < 12 ? 'AM' : 'PM');
    return [part(1), part(13)];
  }, [locale]);

  const minuteKeys = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => i * minuteStep);
  const ok = (h: number, m: number) => !isTimeDisabled(toTime({ h, m }), rules);
  const firstOkMinute = (h: number) => minuteKeys.find((m) => ok(h, m));
  const hourOk = (h: number) => firstOkMinute(h) !== undefined;

  const pm = base.h >= 12;
  const h24 = (k: number, isPm: boolean) => (use12 ? (k % 12) + (isPm ? 12 : 0) : k);

  const hours: Item[] = use12
    ? Array.from({ length: 12 }, (_, i) => ({ key: i + 1, text: String(i + 1).padStart(2, '0'), disabled: !hourOk(h24(i + 1, pm)) }))
    : Array.from({ length: 24 }, (_, i) => ({ key: i, text: String(i).padStart(2, '0'), disabled: !hourOk(i) }));
  const minutes: Item[] = minuteKeys.map((m) => ({ key: m, text: String(m).padStart(2, '0'), disabled: !ok(base.h, m) }));

  const emit = (h: number, m: number) => onChange?.(toTime({ h, m }));
  // Moving to an hour where the current minute is blocked jumps to the first allowed minute.
  const settle = (h: number, m: number) => emit(h, ok(h, m) ? m : (firstOkMinute(h) ?? m));
  const pickHour = (k: number) => settle(h24(k, pm), base.m);
  const pickPeriod = (k: number) => settle((base.h % 12) + (k === 1 ? 12 : 0), base.m);
  const periodItems: Item[] = periods.map((text, key) => {
    const hs = Array.from({ length: 12 }, (_, i) => i + (key === 1 ? 12 : 0));
    return { key, text, disabled: !hs.some(hourOk) };
  });
  // A time that isn't on the step grid (e.g. typed in as 10:07) highlights nothing until the user picks.
  const minuteSel = t && t.m % minuteStep === 0 ? t.m : null;

  return (
    <div role="group" aria-label={label} {...scopeAttrs(scope)} className={cx('xu:inline-flex xu:gap-2 xu:text-fg', className)}>
      <Column label="Hours" items={hours} selected={t ? (use12 ? base.h % 12 || 12 : base.h) : null} onPick={pickHour} />
      <Column label="Minutes" items={minutes} selected={minuteSel} onPick={(k) => emit(base.h, k)} />
      {use12 && <Column label="AM or PM" items={periodItems} selected={t ? (pm ? 1 : 0) : null} onPick={pickPeriod} />}
    </div>
  );
}
