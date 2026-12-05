import { useState } from 'react';
import { useControllableState } from '../../hooks';
import { formatTime, isTimeDisabled, localeUses12h, nowOf, parseTimeInput, timeFormatHint, timeViolation, type TimeRules } from '../../utils/date';
import { splitScope, type ScopeProps } from '../../utils/scope';
import { Button } from '../Button/Button';
import { PickerShell, useReportValidity } from '../DatePicker/PickerShell';
import { useFieldProps } from '../FormField/FormField';
import { TimeClock } from './TimeClock';

export interface TimePickerProps extends ScopeProps, TimeRules {
  /** 24h `HH:mm` or null. */
  value?: string | null;
  defaultValue?: string | null;
  /** Start on the current time when there is no value yet. */
  defaultToNow?: boolean;
  onValueChange?: (value: string | null) => void;
  /** Called with a message when the value breaks a rule (minTime, maxTime, afterTime, beforeTime, disabledTimes), and with null when fine. */
  onValidityChange?: (error: string | null) => void;
  hour12?: boolean;
  minuteStep?: number;
  locale?: string;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Show a "Now" shortcut in the picker. Default true. */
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

/** Time field: hour and minute columns in a popover (tablet/desktop) or bottom sheet (phone). */
export function TimePicker(props: TimePickerProps) {
  const [scope, rest] = splitScope(props);
  const {
    value, defaultValue, defaultToNow, onValueChange, onValidityChange, hour12, minuteStep, locale, placeholder, size = 'md', showNow = true, clearable, name, className,
    minTime, maxTime, afterTime, beforeTime, disabledTimes, now,
  } = rest;
  const rules: TimeRules = { minTime, maxTime, afterTime, beforeTime, disabledTimes, now };
  const { invalid: fieldInvalid, success, ...fieldAttrs } = useFieldProps(rest);
  const [time, setTime] = useControllableState<string | null>(value, defaultValue ?? (defaultToNow ? nowOf(rules) : null), onValueChange);
  const [open, setOpen] = useState(false);
  const [typeError, setTypeError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const error = time ? timeViolation(time, rules, locale, hour12) : null;
  useReportValidity(typeError ?? error, onValidityChange);
  const current = nowOf(rules);

  return (
    <PickerShell
      {...scope}
      open={open}
      onOpenChange={setOpen}
      icon="clock"
      display={formatTime(time, locale, hour12)}
      placeholder={placeholder ?? timeFormatHint(locale, hour12)}
      typing={{
        text: formatTime(time, locale, hour12) ?? '',
        onDraft: (t) => setPreview(t ? parseTimeInput(t) : null),
        onCommit: (text) => {
          if (!text) { setTime(null); setTypeError(null); return true; }
          const t = parseTimeInput(text);
          if (!t) { setTypeError(`Enter a time like ${(hour12 ?? localeUses12h(locale)) ? '9:30 AM' : '09:30'}.`); return false; }
          setTypeError(null);
          setTime(t);
          return true;
        },
      }}
      size={size}
      className={className}
      label="Choose a time"
      fieldAttrs={fieldAttrs}
      invalid={fieldInvalid || Boolean(error)}
      success={success && !error}
      name={name}
      nameValue={time ?? ''}
      footer={
        <>
          {clearable && time && <Button size="sm" variant="ghost" onClick={() => { setTime(null); setTypeError(null); setOpen(false); }}>Clear</Button>}
          {showNow && <Button size="sm" variant="soft" disabled={isTimeDisabled(current, rules)} onClick={() => { setTime(current); setTypeError(null); }}>Now</Button>}
          <Button size="sm" onClick={() => setOpen(false)}>Done</Button>
        </>
      }
    >
      <div className="xu:flex xu:justify-center">
        <TimeClock {...rules} value={preview ?? time} onChange={(t) => { setTime(t); setTypeError(null); }} hour12={hour12} minuteStep={minuteStep} locale={locale} />
      </div>
    </PickerShell>
  );
}
