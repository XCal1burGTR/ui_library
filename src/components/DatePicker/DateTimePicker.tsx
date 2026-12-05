import { useState } from 'react';
import { useControllableState } from '../../hooks';
import {
  dateFormatHint, dateTimeViolation, timeFormatHint, formatDate, formatDateInput, formatTime, isDateDisabled, isTimeDisabled, joinDateTime, localeUses12h, nowOf, parseDateTimeInput, splitDateTime, timeRulesForDay, todayOf,
  type DateRules, type TimeRules,
} from '../../utils/date';
import { cx, splitScope, type ScopeProps } from '../../utils/scope';
import { Button } from '../Button/Button';
import { useFieldProps } from '../FormField/FormField';
import { TimeClock } from '../TimePicker/TimeClock';
import { Calendar } from './Calendar';
import { PickerShell, useReportValidity } from './PickerShell';

export interface DateTimePickerProps extends ScopeProps, DateRules, TimeRules {
  /** Local date-time `YYYY-MM-DDTHH:mm` (no timezone) or null. */
  value?: string | null;
  defaultValue?: string | null;
  /** Start on the current date and time when there is no value yet. */
  defaultToNow?: boolean;
  onValueChange?: (value: string | null) => void;
  /**
   * Called with a message when the value breaks a rule, and with null when fine.
   * `min`, `max`, `after` and `before` also accept a date-time (`2026-12-05T09:00`): the time part then limits that exact day.
   * `disablePast` / `disableFuture` also block times before / after the current time today.
   */
  onValidityChange?: (error: string | null) => void;
  hour12?: boolean;
  minuteStep?: number;
  locale?: string;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Show a "Now" shortcut. Default true. */
  showNow?: boolean;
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

const DEFAULT_TIME = '09:00';

/** Date and time in one field: calendar beside the time columns on wide screens, stacked on phones. */
export function DateTimePicker(props: DateTimePickerProps) {
  const [scope, rest] = splitScope(props);
  const {
    value, defaultValue, defaultToNow, onValueChange, onValidityChange, hour12, minuteStep, locale, placeholder, size = 'md', showNow = true, clearable, name, className,
    min, max, after, before, disablePast, disableFuture, disabledDates, disabledWeekdays, today, minTime, maxTime, afterTime, beforeTime, disabledTimes, now,
  } = rest;
  const rules = { min, max, after, before, disablePast, disableFuture, disabledDates, disabledWeekdays, today, minTime, maxTime, afterTime, beforeTime, disabledTimes, now };
  const { invalid: fieldInvalid, success, ...fieldAttrs } = useFieldProps(rest);
  const todayISO = todayOf(rules);
  const current = nowOf(rules);
  const [val, setVal] = useControllableState<string | null>(value, defaultValue ?? (defaultToNow ? joinDateTime(todayISO, current) : null), onValueChange);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'date' | 'time'>('date');
  const [typeError, setTypeError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const { date, time } = splitDateTime(val);
  const shown = splitDateTime(preview ?? val); // while typing, the calendar and clock follow the text

  const error = dateTimeViolation(val, rules, locale, hour12);
  useReportValidity(typeError ?? error, onValidityChange);
  const dayRules = timeRulesForDay(date ?? todayISO, rules);
  const twelve = hour12 ?? localeUses12h(locale);
  const inputText = date ? `${formatDateInput(date, locale)}, ${formatTime(time ?? DEFAULT_TIME, locale, hour12)}` : '';
  const nowBlocked = isDateDisabled(todayISO, rules) || isTimeDisabled(current, timeRulesForDay(todayISO, rules));

  return (
    <PickerShell
      {...scope}
      open={open}
      onOpenChange={(o) => { setOpen(o); if (o) setStep('date'); }}
      display={inputText || null}
      placeholder={placeholder ?? `${dateFormatHint(locale)}, ${timeFormatHint(locale, hour12)}`}
      typing={{
        text: inputText,
        onDraft: (t) => setPreview(t ? parseDateTimeInput(t, locale, time ?? DEFAULT_TIME) : null),
        onCommit: (text) => {
          if (!text) { setVal(null); setTypeError(null); return true; }
          const parsed = parseDateTimeInput(text, locale, time ?? DEFAULT_TIME);
          if (!parsed) { setTypeError(`Enter a date and time like ${dateFormatHint(locale)}, ${twelve ? '9:30 AM' : '09:30'}.`); return false; }
          setTypeError(null);
          setVal(parsed);
          return true;
        },
      }}
      size={size}
      className={className}
      label="Choose a date and time"
      fieldAttrs={fieldAttrs}
      invalid={fieldInvalid || Boolean(error)}
      success={success && !error}
      name={name}
      nameValue={val ?? ''}
      footer={
        <>
          {clearable && val && <Button size="sm" variant="ghost" onClick={() => { setVal(null); setTypeError(null); setStep('date'); }}>Clear</Button>}
          {showNow && <Button size="sm" variant="soft" disabled={nowBlocked} onClick={() => { setVal(joinDateTime(todayISO, current)); setTypeError(null); }}>Now</Button>}
          {step === 'time' && <Button size="sm" variant="ghost" onClick={() => setStep('date')}>Back</Button>}
          {step === 'date' ? <Button size="sm" disabled={!date} onClick={() => setStep('time')}>Next</Button> : <Button size="sm" onClick={() => setOpen(false)}>Done</Button>}
        </>
      }
    >
      {(autoFocus) => (
      <div className="xu:flex xu:flex-col xu:items-center xu:gap-3">
        <ol className="xu:m-0 xu:grid xu:w-full xu:max-w-sm xu:list-none xu:grid-cols-2 xu:gap-1 xu:rounded-xl xu:bg-field xu:p-1">
          {([['date', '1', 'Date', date ? formatDate(date, locale) : 'Pick a day'], ['time', '2', 'Time', time ? formatTime(time, locale, hour12) : 'Pick a time']] as const).map(([k, n, name, summary]) => (
            <li key={k}>
              <button
                type="button"
                aria-current={step === k ? 'step' : undefined}
                disabled={k === 'time' && !date}
                onClick={() => setStep(k)}
                className={cx(
                  'xu-focus xu:flex xu:w-full xu:flex-col xu:items-start xu:rounded-lg xu:px-3 xu:py-1.5 xu:text-left xu:transition-colors xu:disabled:cursor-not-allowed xu:disabled:opacity-50 xu:motion-reduce:transition-none',
                  step === k ? 'xu:bg-surface xu:shadow-xu-sm' : 'xu:hover:bg-accent-soft/60',
                )}
              >
                <span className={cx('xu:text-[0.7rem] xu:font-semibold xu:uppercase xu:tracking-wide', step === k ? 'xu:text-accent' : 'xu:text-muted')}>{n}. {name}</span>
                <span className="xu:w-full xu:truncate xu:text-sm xu:font-medium xu:text-fg">{summary}</span>
              </button>
            </li>
          ))}
        </ol>
        {step === 'date' ? (
          <Calendar {...rules} value={shown.date} onChange={(d) => { setVal(joinDateTime(d, time ?? DEFAULT_TIME)); setTypeError(null); setStep('time'); }} locale={locale} autoFocus={autoFocus} />
        ) : (
          <TimeClock {...dayRules} value={shown.time} onChange={(t) => { setVal(joinDateTime(date ?? todayISO, t)); setTypeError(null); }} hour12={hour12} minuteStep={minuteStep} locale={locale} />
        )}
      </div>
      )}
    </PickerShell>
  );
}
