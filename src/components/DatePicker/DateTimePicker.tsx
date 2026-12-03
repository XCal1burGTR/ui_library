import { useState } from 'react';
import { useControllableState } from '../../hooks';
import {
  dateTimeViolation, formatDateTime, isDateDisabled, isTimeDisabled, joinDateTime, nowOf, splitDateTime, timeRulesForDay, todayOf,
  type DateRules, type TimeRules,
} from '../../utils/date';
import { splitScope, type ScopeProps } from '../../utils/scope';
import { Button } from '../Button/Button';
import { useFieldProps } from '../FormField/FormField';
import { TimeColumns } from '../TimePicker/TimeColumns';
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
    value, defaultValue, defaultToNow, onValueChange, onValidityChange, hour12, minuteStep, locale, placeholder = 'Select date and time', size = 'md', showNow = true, clearable, name, className,
    min, max, after, before, disablePast, disableFuture, disabledDates, disabledWeekdays, today, minTime, maxTime, afterTime, beforeTime, disabledTimes, now,
  } = rest;
  const rules = { min, max, after, before, disablePast, disableFuture, disabledDates, disabledWeekdays, today, minTime, maxTime, afterTime, beforeTime, disabledTimes, now };
  const { invalid: fieldInvalid, success, ...fieldAttrs } = useFieldProps(rest);
  const todayISO = todayOf(rules);
  const current = nowOf(rules);
  const [val, setVal] = useControllableState<string | null>(value, defaultValue ?? (defaultToNow ? joinDateTime(todayISO, current) : null), onValueChange);
  const [open, setOpen] = useState(false);
  const { date, time } = splitDateTime(val);

  const error = dateTimeViolation(val, rules, locale, hour12);
  useReportValidity(error, onValidityChange);
  const dayRules = timeRulesForDay(date ?? todayISO, rules);
  const nowBlocked = isDateDisabled(todayISO, rules) || isTimeDisabled(current, timeRulesForDay(todayISO, rules));

  return (
    <PickerShell
      {...scope}
      open={open}
      onOpenChange={setOpen}
      display={formatDateTime(val, locale, hour12)}
      placeholder={placeholder}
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
          {clearable && val && <Button size="sm" variant="ghost" onClick={() => { setVal(null); setOpen(false); }}>Clear</Button>}
          {showNow && <Button size="sm" variant="soft" disabled={nowBlocked} onClick={() => setVal(joinDateTime(todayISO, current))}>Now</Button>}
          <Button size="sm" onClick={() => setOpen(false)}>Done</Button>
        </>
      }
    >
      <div className="xu:flex xu:flex-col xu:items-center xu:gap-4 xu:sm:flex-row xu:sm:items-start">
        <Calendar {...rules} value={date} onChange={(d) => setVal(joinDateTime(d, time ?? DEFAULT_TIME))} locale={locale} autoFocus className="xu:sm:w-72" />
        <TimeColumns {...dayRules} value={time} onChange={(t) => setVal(joinDateTime(date ?? todayISO, t))} hour12={hour12} minuteStep={minuteStep} locale={locale} />
      </div>
    </PickerShell>
  );
}
