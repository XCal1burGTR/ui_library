import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { addDays, addMonths, fromISO, isDateDisabled, sameMonth, spanDays, startOfMonth, todayOf, toISO, type DateRules } from '../../utils/date';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Select } from '../Select/Select';

export { toISO, fromISO } from '../../utils/date';

export interface DateRange { start: string | null; end: string | null }

export interface CalendarProps extends ScopeProps, DateRules {
  /** `single` picks one day; `range` picks a start and an end. Default `single`. */
  selection?: 'single' | 'range';
  /** single: selected date, `YYYY-MM-DD`. */
  value?: string | null;
  onChange?: (value: string) => void;
  /** range: the selected range. */
  range?: DateRange;
  onRangeChange?: (range: DateRange) => void;
  /** Months side by side (2 suits range pickers on wide screens). Default 1. */
  months?: 1 | 2;
  /** range: shortest / longest range in days (both ends counted). Days that would break it are unavailable while picking the end. */
  minRangeDays?: number;
  maxRangeDays?: number;
  locale?: string;
  /** 0 = Sunday … 6 = Saturday. Default 1 (Monday). */
  weekStartsOn?: number;
  /** Move keyboard focus into the grid on mount (used when it opens in a popover). */
  autoFocus?: boolean;
  className?: string;
}

/** Month grid(s) with the WAI-ARIA date-picker keyboard model (arrows, Home/End, PageUp/PageDown). */
export function Calendar(props: CalendarProps) {
  const [scope, rest] = splitScope(props);
  const { selection = 'single', value, onChange, range, onRangeChange, months = 1, minRangeDays, maxRangeDays, locale, weekStartsOn = 1, autoFocus, className, ...rules } = rest;
  const anchor = selection === 'range' ? (range?.start ?? range?.end ?? null) : (value ?? null);
  const [focused, setFocused] = useState<Date>(() => fromISO(anchor ?? todayOf(rules)));
  const [view, setView] = useState<Date>(() => startOfMonth(fromISO(anchor ?? todayOf(rules))));
  const [hover, setHover] = useState<string | null>(null);
  const gridsRef = useRef<HTMLDivElement>(null);
  const moved = useRef(autoFocus ?? false);

  const weekdays = useMemo(() => {
    const base = new Date(2024, 0, 7 + weekStartsOn, 12); // 7 Jan 2024 is a Sunday
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(base, i);
      return {
        short: new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(d),
        long: new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(d),
      };
    });
  }, [locale, weekStartsOn]);

  // Keep the keyboard-focused day inside the visible months.
  useEffect(() => {
    const last = addMonths(view, months - 1);
    if (focused < view) setView(startOfMonth(focused));
    else if (focused > new Date(last.getFullYear(), last.getMonth() + 1, 0, 23)) setView(startOfMonth(addMonths(focused, -(months - 1))));
  }, [focused, view, months]);

  // The value changed from outside (typed in the field, a "Today" button…): jump to it. The effect above then scrolls the month into view.
  useEffect(() => {
    if (anchor) setFocused(fromISO(anchor));
  }, [anchor]);

  // Move keyboard focus to the focused day, but never steal it from somewhere else (e.g. the text box the user is typing in).
  const focusedOnce = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    const grid = gridsRef.current;
    const active = document.activeElement;
    const mayFocus = (autoFocus && !focusedOnce.current) || (active && grid?.contains(active));
    if (!mayFocus) return;
    focusedOnce.current = true;
    grid?.querySelector<HTMLButtonElement>(`[data-date="${toISO(focused)}"]`)?.focus();
  }, [focused, view, autoFocus]);

  const disabled = (d: Date) => {
    const iso = toISO(d);
    if (isDateDisabled(iso, rules)) return true;
    if (selection === 'range' && range?.start && !range.end) {
      const n = spanDays(range.start, iso);
      if ((minRangeDays && n < minRangeDays) || (maxRangeDays && n > maxRangeDays)) return true;
    }
    return false;
  };

  const select = (iso: string) => {
    moved.current = true;
    setFocused(fromISO(iso));
    if (selection === 'single') {
      onChange?.(iso);
      return;
    }
    const start = range?.start ?? null;
    const end = range?.end ?? null;
    if (!start || (start && end)) onRangeChange?.({ start: iso, end: null });
    else if (iso < start) onRangeChange?.({ start: iso, end: start });
    else onRangeChange?.({ start, end: iso });
    setHover(null);
  };

  const onKey = (e: KeyboardEvent) => {
    const lead = (focused.getDay() - weekStartsOn + 7) % 7;
    const next: Date | undefined = {
      ArrowLeft: addDays(focused, -1),
      ArrowRight: addDays(focused, 1),
      ArrowUp: addDays(focused, -7),
      ArrowDown: addDays(focused, 7),
      Home: addDays(focused, -lead),
      End: addDays(focused, 6 - lead),
      PageUp: addMonths(focused, e.shiftKey ? -12 : -1),
      PageDown: addMonths(focused, e.shiftKey ? 12 : 1),
    }[e.key];
    if (!next) return;
    e.preventDefault();
    moved.current = true;
    setFocused(next);
    if (selection === 'range' && range?.start && !range.end) setHover(toISO(next));
  };

  const shift = (n: number) => {
    moved.current = false;
    setView(addMonths(view, n));
    setFocused(addMonths(focused, n));
  };

  const monthNames = useMemo(() => Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2024, i, 1, 12))), [locale]);
  const years = useMemo(() => {
    const bound = (s?: string) => (s ? Number(s.slice(0, 4)) : undefined);
    const now = new Date().getFullYear();
    const from = Math.min(bound(rules.min) ?? bound(rules.after) ?? 1900, view.getFullYear());
    const to = Math.max(bound(rules.max) ?? bound(rules.before) ?? now + 20, view.getFullYear());
    return Array.from({ length: to - from + 1 }, (_, i) => to - i); // newest first: the current year is near the top, 1900 at the end
  }, [rules.min, rules.after, rules.max, rules.before, view]);
  const jump = (year: number, month: number) => shift((year - view.getFullYear()) * 12 + (month - view.getMonth()));
  const navBtn = 'xu-focus xu:absolute xu:top-0 xu:z-10 xu:inline-flex xu:size-9 xu:items-center xu:justify-center xu:rounded-lg xu:text-fg xu:transition-colors xu:hover:bg-accent-soft xu:pointer-coarse:size-11';
  const todayISO = todayOf(rules);
  const startISO = range?.start ?? null;
  const endISO = range?.end ?? (startISO && hover && hover >= startISO ? hover : null); // preview while choosing the end
  const shownMonths = Array.from({ length: months }, (_, i) => addMonths(view, i));

  return (
    <div {...scopeAttrs(scope)} className={cx('xu:relative xu:w-full xu:text-fg', months === 2 ? 'xu:max-w-xl' : 'xu:max-w-sm', className)}>
      <button type="button" className={cx(navBtn, 'xu:left-0')} aria-label="Previous month" onClick={() => shift(-1)}>
        <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m12 5-5 5 5 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button type="button" className={cx(navBtn, 'xu:right-0')} aria-label="Next month" onClick={() => shift(1)}>
        <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m8 5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div ref={gridsRef} className={cx('xu:grid xu:gap-x-6', months === 2 ? 'xu:grid-cols-2' : 'xu:grid-cols-1')} onMouseLeave={() => setHover(null)}>
        {shownMonths.map((m, mi) => {
          const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(m);
          const first = new Date(m.getFullYear(), m.getMonth(), 1, 12);
          const lead = (first.getDay() - weekStartsOn + 7) % 7;
          const start = addDays(first, -lead);
          const weeks = Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
          return (
            <div key={toISO(m)} className="xu:min-w-0">
              {months === 1 ? (
                <div className="xu:flex xu:h-9 xu:items-center xu:justify-center xu:gap-1 xu:pointer-coarse:h-11">
                  <h2 className="xu-sr-only" aria-live="polite">{title}</h2>
                  <Select variant="ghost" aria-label="Month" searchable={false} value={String(m.getMonth())} onValueChange={(v) => jump(m.getFullYear(), Number(v))} options={monthNames.map((n, i) => ({ value: String(i), label: n }))} />
                  <Select variant="ghost" aria-label="Year" searchable searchPlaceholder="Type a year" value={String(m.getFullYear())} onValueChange={(v) => jump(Number(v), m.getMonth())} options={years.map((y) => ({ value: String(y), label: String(y) }))} />
                </div>
              ) : (
                <h2 className="xu:m-0 xu:flex xu:h-9 xu:items-center xu:justify-center xu:text-sm xu:font-semibold xu:pointer-coarse:h-11" aria-live={mi === 0 ? 'polite' : undefined}>{title}</h2>
              )}
              <table role="grid" aria-label={title} onKeyDown={onKey} className="xu:mt-1 xu:w-full xu:border-collapse xu:text-center xu:text-sm">
                <thead>
                  <tr>
                    {weekdays.map((w) => (
                      <th key={w.long} scope="col" abbr={w.long} className="xu:pb-1 xu:text-xs xu:font-medium xu:text-muted">{w.short}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {weeks.map((week, wi) => (
                    <tr key={wi}>
                      {week.map((d) => {
                        const iso = toISO(d);
                        const inMonth = sameMonth(d, m);
                        // Two months side by side: only show each day once (in its own month).
                        if (months === 2 && !inMonth) return <td key={iso} role="gridcell" aria-hidden="true" />;
                        const isFocus = iso === toISO(focused);
                        const off = disabled(d);
                        const isStart = selection === 'range' ? iso === startISO : value === iso;
                        const isEnd = selection === 'range' && iso === endISO;
                        const inRange = selection === 'range' && startISO && endISO && iso > startISO && iso < endISO;
                        const selected = isStart || isEnd;
                        return (
                          <td
                            key={iso}
                            role="gridcell"
                            aria-selected={selected || undefined}
                            className={cx(
                              'xu:p-0 xu:transition-colors xu:duration-150',
                              inRange && 'xu:bg-accent-soft',
                              isStart && endISO && endISO !== startISO && 'xu:rounded-l-lg xu:bg-accent-soft',
                              isEnd && startISO !== endISO && 'xu:rounded-r-lg xu:bg-accent-soft',
                            )}
                            onMouseEnter={() => selection === 'range' && startISO && !range?.end && setHover(iso)}
                          >
                            <button
                              type="button"
                              data-date={iso}
                              tabIndex={isFocus ? 0 : -1}
                              // aria-disabled (not `disabled`) keeps the day focusable, so arrow keys never get stuck on a blocked day.
                              aria-disabled={off || undefined}
                              aria-current={iso === todayISO ? 'date' : undefined}
                              aria-label={new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(d) + (off ? ', unavailable' : '')}
                              aria-pressed={selected}
                              onClick={() => !off && select(iso)}
                              className={cx(
                                'xu-focus xu:mx-auto xu:my-0.5 xu:inline-flex xu:size-9 xu:items-center xu:justify-center xu:rounded-lg xu:transition-[background-color,color,transform] xu:duration-150 xu:pointer-coarse:size-11',
                                'xu:motion-safe:active:scale-95 xu:aria-disabled:cursor-not-allowed xu:aria-disabled:opacity-35 xu:aria-disabled:line-through xu:aria-disabled:hover:bg-transparent',
                                selected ? 'xu:bg-accent-solid xu:font-semibold xu:text-accent-solid-fg xu:shadow-xu-sm' : inMonth ? 'xu:text-fg xu:hover:bg-accent-soft' : 'xu:text-muted xu:hover:bg-accent-soft',
                                !selected && iso === todayISO && 'xu:ring-1 xu:ring-accent',
                              )}
                            >
                              <span aria-hidden="true">{d.getDate()}</span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </div>
  );
}
