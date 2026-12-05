import { useState } from 'react';
import { useControllableState, useIsDesktop } from '../../hooks';
import { dateTimeViolation, formatDateTime, joinDateTime, spanDays, splitDateTime, timeRulesForDay, type DateRules, type TimeRules } from '../../utils/date';
import { splitScope, type ScopeProps } from '../../utils/scope';
import { Button } from '../Button/Button';
import { useFieldProps } from '../FormField/FormField';
import { TimeClock } from '../TimePicker/TimeClock';
import { Calendar } from './Calendar';
import { PickerShell, useReportValidity } from './PickerShell';

export interface DateTimeRange { start: string | null; end: string | null }

export interface DateTimeRangePickerProps extends ScopeProps, DateRules, TimeRules {
  /** `{ start, end }` as local `YYYY-MM-DDTHH:mm`. */
  value?: DateTimeRange;
  defaultValue?: DateTimeRange;
  onValueChange?: (value: DateTimeRange) => void;
  /** Shortest / longest range in days, counting both ends. */
  minDays?: number;
  maxDays?: number;
  /** Called with a message when the range breaks a rule (dates, times, length, end before start), and with null when fine. */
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
  'aria-describedby'?: string;
  className?: string;
}

const EMPTY: DateTimeRange = { start: null, end: null };

/** Start and end, each with a day and a time. Calendar on top, the two time pickers underneath. */
export function DateTimeRangePicker(props: DateTimeRangePickerProps) {
  const [scope, rest] = splitScope(props);
  const {
    value, defaultValue = EMPTY, onValueChange, onValidityChange, minDays, maxDays, hour12 = false, minuteStep, locale, placeholder = 'Select start and end', size = 'md', name, className,
    min, max, after, before, disablePast, disableFuture, disabledDates, disabledWeekdays, today, minTime, maxTime, afterTime, beforeTime, disabledTimes, now,
  } = rest;
  const rules = { min, max, after, before, disablePast, disableFuture, disabledDates, disabledWeekdays, today, minTime, maxTime, afterTime, beforeTime, disabledTimes, now };
  const { invalid: fieldInvalid, success, ...fieldAttrs } = useFieldProps(rest);
  const [range, setRange] = useControllableState<DateTimeRange>(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const s = splitDateTime(range.start);
  const e = splitDateTime(range.end);
  // Times are remembered even before a day is chosen, so picking the time first isn't lost.
  const [times, setTimes] = useState({ start: s.time ?? '09:00', end: e.time ?? '17:00' });

  const emit = (startDate: string | null, endDate: string | null, t = times) =>
    setRange({
      start: startDate ? joinDateTime(startDate, t.start) : null,
      end: endDate ? joinDateTime(endDate, t.end) : null,
    });
  const setTime = (which: 'start' | 'end', time: string) => {
    const next = { ...times, [which]: time };
    setTimes(next);
    emit(s.date, e.date, next);
  };

  let error: string | null = dateTimeViolation(range.start, rules, locale, hour12) ?? dateTimeViolation(range.end, rules, locale, hour12);
  if (!error && range.start && range.end) {
    if (range.end <= range.start) error = 'End must be after the start.';
    else {
      const n = spanDays(s.date!, e.date!);
      if (minDays && n < minDays) error = `Pick at least ${minDays} day${minDays === 1 ? '' : 's'}.`;
      else if (maxDays && n > maxDays) error = `Pick at most ${maxDays} day${maxDays === 1 ? '' : 's'}.`;
    }
  }
  useReportValidity(error, onValidityChange);

  const display = range.start ? `${formatDateTime(range.start, locale, hour12)} → ${range.end ? formatDateTime(range.end, locale, hour12) : '…'}` : null;

  return (
    <PickerShell
      {...scope}
      open={open}
      onOpenChange={setOpen}
      display={display}
      placeholder={placeholder}
      size={size}
      className={className}
      label="Choose a start and end date and time"
      fieldAttrs={fieldAttrs}
      invalid={fieldInvalid || Boolean(error)}
      success={success && !error}
      name={name}
      nameValue={range.start ? `${range.start}/${range.end ?? ''}` : ''}
      footer={
        <>
          <span className="xu:mr-auto xu:text-xs xu:text-danger" role="alert">{error ?? ''}</span>
          {range.start && <Button size="sm" variant="ghost" onClick={() => setRange(EMPTY)}>Clear</Button>}
          <Button size="sm" disabled={!range.start || !range.end || Boolean(error)} onClick={() => setOpen(false)}>Apply</Button>
        </>
      }
    >
      <Calendar
        {...rules}
        selection="range"
        range={{ start: s.date, end: e.date }}
        onRangeChange={(r) => emit(r.start, r.end)}
        months={isDesktop ? 2 : 1}
        minRangeDays={minDays}
        maxRangeDays={maxDays}
        locale={locale}
        autoFocus
      />
      <div className="xu:mt-3 xu:grid xu:grid-cols-1 xu:justify-items-center xu:gap-3 xu:border-t xu:border-line xu:pt-3 xu:sm:grid-cols-2">
        {(['start', 'end'] as const).map((which) => (
          <div key={which} className="xu:flex xu:flex-col xu:items-center xu:gap-1.5">
            <span className="xu:text-xs xu:font-medium xu:text-muted">{which === 'start' ? 'Start time' : 'End time'}</span>
            <TimeClock
              size="sm"
              {...timeRulesForDay(which === 'start' ? s.date : e.date, rules)}
              label={which === 'start' ? 'Start time' : 'End time'}
              value={times[which]}
              onChange={(t) => setTime(which, t)}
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
