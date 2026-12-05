import { useState } from 'react';
import { useControllableState } from '../../hooks';
import { formatTime, localeUses12h, parseTime, parseTimeInput, timeFormatHint, timeViolation, type TimeRules } from '../../utils/date';
import { splitScope, type ScopeProps } from '../../utils/scope';
import { Button } from '../Button/Button';
import { PickerShell, useReportValidity } from '../DatePicker/PickerShell';
import { useFieldProps } from '../FormField/FormField';
import { TimeClock } from './TimeClock';

export interface TimeRange { start: string | null; end: string | null }

export interface TimeRangePickerProps extends ScopeProps, TimeRules {
  /** `{ start, end }` as 24h `HH:mm`. */
  value?: TimeRange;
  defaultValue?: TimeRange;
  onValueChange?: (value: TimeRange) => void;
  /** Let the end be earlier than the start, meaning it falls on the next day (night shifts: 22:00 → 06:00). Default false. */
  allowOvernight?: boolean;
  /** Shortest / longest span in minutes. */
  minDuration?: number;
  maxDuration?: number;
  /** Called with a message when the range breaks a rule (times, length, end before start), and with null when fine. */
  onValidityChange?: (error: string | null) => void;
  hour12?: boolean;
  minuteStep?: number;
  locale?: string;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  invalid?: boolean;
  success?: boolean;
  required?: boolean;
  id?: string;
  name?: string;
  clearable?: boolean;
  'aria-describedby'?: string;
  className?: string;
}

const EMPTY: TimeRange = { start: null, end: null };
const SPLIT = /\s*(?:→|–|—|-|\bto\b|\buntil\b)\s*/i;

const mins = (t: string) => { const p = parseTime(t); return p ? p.h * 60 + p.m : 0; };
/** Minutes from start to end; an end at or before the start counts as the next day when `overnight`. */
const span = (start: string, end: string, overnight: boolean) => {
  const d = mins(end) - mins(start);
  return d > 0 ? d : overnight && d < 0 ? d + 1440 : d;
};
const formatDuration = (m: number) => {
  const h = Math.floor(m / 60), r = m % 60;
  return h && r ? `${h} h ${r} min` : h ? `${h} h` : `${r} min`;
};

/** Parses "9am - 5pm", "09:00 to 17:30", "9.30–10.30". Returns null when either side can't be read; a half-typed range gives `end: null`. */
function parseRangeInput(text: string): TimeRange | null {
  const parts = text.trim().split(SPLIT).filter(Boolean);
  if (!parts.length || parts.length > 2) return null;
  const start = parseTimeInput(parts[0]);
  if (!start) return null;
  if (parts.length === 1) return { start, end: null };
  const end = parseTimeInput(parts[1]);
  return end ? { start, end } : null;
}

/** Start and end time in one field: two round clocks in a popover (tablet/desktop) or bottom sheet (phone). Also typeable: "9am - 5pm". */
export function TimeRangePicker(props: TimeRangePickerProps) {
  const [scope, rest] = splitScope(props);
  const {
    value, defaultValue = EMPTY, onValueChange, onValidityChange, allowOvernight = false, minDuration, maxDuration, hour12, minuteStep, locale, placeholder,
    size = 'md', clearable, name, className, minTime, maxTime, afterTime, beforeTime, disabledTimes, now,
  } = rest;
  const rules: TimeRules = { minTime, maxTime, afterTime, beforeTime, disabledTimes, now };
  const { invalid: fieldInvalid, success, ...fieldAttrs } = useFieldProps(rest);
  const [range, setRange] = useControllableState<TimeRange>(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [typeError, setTypeError] = useState<string | null>(null);
  const [preview, setPreview] = useState<TimeRange | null>(null);
  const use12 = hour12 ?? localeUses12h(locale);

  const fmt = (t: string | null) => formatTime(t, locale, hour12);
  const text = range.start ? `${fmt(range.start)} – ${range.end ? fmt(range.end) : ''}`.trim().replace(/ –$/, '') : '';

  let error: string | null = null;
  if (range.start) error = timeViolation(range.start, rules, locale, hour12);
  if (!error && range.end) error = timeViolation(range.end, rules, locale, hour12);
  let length: number | null = null;
  if (!error && range.start && range.end) {
    length = span(range.start, range.end, allowOvernight);
    if (length === 0) error = 'End must be different from the start.';
    else if (length < 0) error = 'End must be after the start.';
    else if (minDuration && length < minDuration) error = `Pick at least ${formatDuration(minDuration)}.`;
    else if (maxDuration && length > maxDuration) error = `Pick at most ${formatDuration(maxDuration)}.`;
  }
  useReportValidity(typeError ?? error, onValidityChange);

  const shown = preview ?? range;
  const set = (next: Partial<TimeRange>) => { setRange({ ...range, ...next }); setTypeError(null); };
  // Without overnight, the end clock dims everything up to the start so a backwards range can't be tapped in.
  const endRules: TimeRules = !allowOvernight && shown.start && (!rules.afterTime || rules.afterTime < shown.start) ? { ...rules, afterTime: shown.start } : rules;

  return (
    <PickerShell
      {...scope}
      open={open}
      onOpenChange={setOpen}
      icon="clock"
      display={text || null}
      placeholder={placeholder ?? `${timeFormatHint(locale, hour12)} – ${timeFormatHint(locale, hour12)}`}
      typing={{
        text,
        onDraft: (t) => setPreview(t ? parseRangeInput(t) : null),
        onCommit: (raw) => {
          if (!raw.trim()) { setRange(EMPTY); setTypeError(null); return true; }
          const r = parseRangeInput(raw);
          if (!r) { setTypeError(`Enter two times like ${use12 ? '9:00 AM – 5:30 PM' : '09:00 – 17:30'}.`); return false; }
          setTypeError(null);
          setRange(r);
          return true;
        },
      }}
      size={size}
      className={className}
      label="Choose a start and end time"
      fieldAttrs={fieldAttrs}
      invalid={fieldInvalid || Boolean(error)}
      success={success && !error}
      name={name}
      nameValue={range.start ? `${range.start}/${range.end ?? ''}` : ''}
      footer={
        <>
          <span className={error ? 'xu:mr-auto xu:text-xs xu:text-danger' : 'xu:mr-auto xu:text-xs xu:text-muted'} role={error ? 'alert' : 'status'}>
            {error ?? (length ? `Duration: ${formatDuration(length)}${allowOvernight && range.start && range.end && range.end <= range.start ? ' (ends next day)' : ''}` : '')}
          </span>
          {(clearable ?? true) && range.start && <Button size="sm" variant="ghost" onClick={() => { setRange(EMPTY); setTypeError(null); }}>Clear</Button>}
          <Button size="sm" disabled={!range.start || !range.end || Boolean(error)} onClick={() => setOpen(false)}>Apply</Button>
        </>
      }
    >
      <div className="xu:grid xu:grid-cols-1 xu:justify-items-center xu:gap-4 xu:sm:grid-cols-2">
        {(['start', 'end'] as const).map((which) => (
          <div key={which} className="xu:flex xu:flex-col xu:items-center xu:gap-1.5">
            <span className="xu:text-xs xu:font-semibold xu:uppercase xu:tracking-wide xu:text-muted">{which === 'start' ? 'Start' : 'End'}</span>
            <TimeClock
              {...(which === 'start' ? rules : endRules)}
              label={which === 'start' ? 'Start time' : 'End time'}
              value={shown[which]}
              onChange={(t) => set({ [which]: t })}
              hour12={hour12}
              minuteStep={minuteStep}
              locale={locale}
            />
          </div>
        ))}
      </div>
    </PickerShell>
  );
}
