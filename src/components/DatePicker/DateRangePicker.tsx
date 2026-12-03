import { useState } from 'react';
import { useControllableState, useIsDesktop } from '../../hooks';
import { addDays, dateViolation, formatDate, spanDays, toISO, todayOf, type DateRules } from '../../utils/date';
import { splitScope, type ScopeProps } from '../../utils/scope';
import { Button } from '../Button/Button';
import { useFieldProps } from '../FormField/FormField';
import { Calendar, type DateRange } from './Calendar';
import { PickerShell, useReportValidity } from './PickerShell';

export interface RangePreset {
  label: string;
  range: () => DateRange;
}

export interface DateRangePickerProps extends ScopeProps, DateRules {
  /** `{ start, end }` as `YYYY-MM-DD`. */
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (value: DateRange) => void;
  /** Shortest / longest range in days, counting both ends (a single day = 1). Days that would break it are unavailable while picking the end. */
  minDays?: number;
  maxDays?: number;
  /** Called with a message when the range breaks a rule (min, max, after, before, blocked days, length), and with null when fine. */
  onValidityChange?: (error: string | null) => void;
  locale?: string;
  /** Quick ranges shown above the calendar. `true` uses Today / Last 7 days / Last 30 days / This month. Presets that break a rule are disabled. */
  presets?: boolean | RangePreset[];
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  invalid?: boolean;
  success?: boolean;
  required?: boolean;
  id?: string;
  name?: string;
  'aria-describedby'?: string;
  className?: string;
}

const EMPTY: DateRange = { start: null, end: null };

const defaultPresets = (rules: DateRules): RangePreset[] => {
  const t = () => fromTodayISO(rules);
  return [
    { label: 'Today', range: () => ({ start: t(), end: t() }) },
    { label: 'Last 7 days', range: () => ({ start: toISO(addDays(new Date(t() + 'T12:00'), -6)), end: t() }) },
    { label: 'Last 30 days', range: () => ({ start: toISO(addDays(new Date(t() + 'T12:00'), -29)), end: t() }) },
    {
      label: 'This month',
      range: () => {
        const n = new Date(t() + 'T12:00');
        return { start: toISO(new Date(n.getFullYear(), n.getMonth(), 1)), end: toISO(new Date(n.getFullYear(), n.getMonth() + 1, 0)) };
      },
    },
  ];
};
const fromTodayISO = (rules: DateRules) => todayOf(rules);

export function formatRange(r: DateRange, locale?: string) {
  if (!r.start) return null;
  if (!r.end) return `${formatDate(r.start, locale)} – …`;
  return `${formatDate(r.start, locale)} – ${formatDate(r.end, locale)}`;
}

/** The first rule a range breaks, as a message (null when fine). */
export function rangeViolation(r: DateRange, rules: DateRules, locale?: string, minDays?: number, maxDays?: number): string | null {
  for (const d of [r.start, r.end]) {
    const v = d ? dateViolation(d, rules, locale) : null;
    if (v) return v;
  }
  if (r.start && r.end) {
    const n = spanDays(r.start, r.end);
    if (minDays && n < minDays) return `Pick at least ${minDays} day${minDays === 1 ? '' : 's'}.`;
    if (maxDays && n > maxDays) return `Pick at most ${maxDays} day${maxDays === 1 ? '' : 's'}.`;
  }
  return null;
}

/** Pick a start and an end day. Two months side by side on desktop, one on tablets and phones. */
export function DateRangePicker(props: DateRangePickerProps) {
  const [scope, rest] = splitScope(props);
  const {
    value, defaultValue = EMPTY, onValueChange, onValidityChange, minDays, maxDays, locale, presets, placeholder = 'Select a date range', size = 'md', name, className,
    min, max, after, before, disablePast, disableFuture, disabledDates, disabledWeekdays, today,
  } = rest;
  const rules: DateRules = { min, max, after, before, disablePast, disableFuture, disabledDates, disabledWeekdays, today };
  const { invalid: fieldInvalid, success, ...fieldAttrs } = useFieldProps(rest);
  const [range, setRange] = useControllableState<DateRange>(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const list = presets === true ? defaultPresets(rules) : presets || null;

  const error = rangeViolation(range, rules, locale, minDays, maxDays);
  useReportValidity(error, onValidityChange);

  return (
    <PickerShell
      {...scope}
      open={open}
      onOpenChange={setOpen}
      display={formatRange(range, locale)}
      placeholder={placeholder}
      size={size}
      className={className}
      label="Choose a date range"
      fieldAttrs={fieldAttrs}
      invalid={fieldInvalid || Boolean(error)}
      success={success && !error}
      name={name}
      nameValue={range.start ? `${range.start}/${range.end ?? ''}` : ''}
      footer={
        <>
          <span className="xu:mr-auto xu:text-xs xu:text-muted" aria-live="polite">
            {range.start && !range.end
              ? `Now pick the end date${minDays && minDays > 1 ? ` (at least ${minDays} days)` : ''}`
              : range.start ? '' : 'Pick the start date'}
          </span>
          {range.start && <Button size="sm" variant="ghost" onClick={() => setRange(EMPTY)}>Clear</Button>}
          <Button size="sm" disabled={!range.start || !range.end || Boolean(error)} onClick={() => setOpen(false)}>Apply</Button>
        </>
      }
    >
      {list && (
        <div className="xu-scroll xu:-mx-1 xu:mb-3 xu:flex xu:gap-2 xu:overflow-x-auto xu:px-1 xu:pb-1">
          {list.map((p) => (
            <Button key={p.label} size="sm" variant="soft" disabled={Boolean(rangeViolation(p.range(), rules, locale, minDays, maxDays))} onClick={() => { setRange(p.range()); setOpen(false); }}>
              {p.label}
            </Button>
          ))}
        </div>
      )}
      <Calendar {...rules} selection="range" range={range} onRangeChange={setRange} months={isDesktop ? 2 : 1} minRangeDays={minDays} maxRangeDays={maxDays} locale={locale} autoFocus />
    </PickerShell>
  );
}
