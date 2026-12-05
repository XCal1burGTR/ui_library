import { useState } from 'react';
import { useControllableState } from '../../hooks';
import { dateFormatHint, dateViolation, formatDateInput, isDateDisabled, parseDateInput, todayOf, type DateRules } from '../../utils/date';
import { splitScope, type ScopeProps } from '../../utils/scope';
import { Button } from '../Button/Button';
import { useFieldProps } from '../FormField/FormField';
import { Calendar } from './Calendar';
import { PickerShell, useReportValidity } from './PickerShell';

export interface DatePickerProps extends ScopeProps, DateRules {
  /** `YYYY-MM-DD` or null. */
  value?: string | null;
  defaultValue?: string | null;
  /** Start on the current date when there is no value yet. */
  defaultToNow?: boolean;
  onValueChange?: (value: string | null) => void;
  /**
   * Called with a message whenever the current value breaks a rule (min, max, after, before, blocked days…),
   * and with null once it is fine again. Show it with `<FormField error={…}>`.
   */
  onValidityChange?: (error: string | null) => void;
  locale?: string;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Show a "Today" shortcut in the picker. Default true. */
  showToday?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  success?: boolean;
  required?: boolean;
  id?: string;
  name?: string;
  /** Show a "Clear" button inside the picker. */
  clearable?: boolean;
  'aria-describedby'?: string;
  className?: string;
}

/** Date field: a popover calendar on tablets and desktops, a bottom sheet on phones. */
export function DatePicker(props: DatePickerProps) {
  const [scope, rest] = splitScope(props);
  const {
    value, defaultValue, defaultToNow, onValueChange, onValidityChange, locale, placeholder, size = 'md', showToday = true, clearable, name, className,
    min, max, after, before, disablePast, disableFuture, disabledDates, disabledWeekdays, today,
  } = rest;
  const rules: DateRules = { min, max, after, before, disablePast, disableFuture, disabledDates, disabledWeekdays, today };
  const { invalid: fieldInvalid, success, ...fieldAttrs } = useFieldProps(rest);
  const [date, setDate] = useControllableState<string | null>(value, defaultValue ?? (defaultToNow ? todayOf(rules) : null), onValueChange);
  const [open, setOpen] = useState(false);
  const [typeError, setTypeError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null); // what the user is typing, shown in the calendar before it is committed

  const error = date ? dateViolation(date, rules, locale) : null;
  useReportValidity(typeError ?? error, onValidityChange);
  const todayISO = todayOf(rules);

  return (
    <PickerShell
      {...scope}
      open={open}
      onOpenChange={setOpen}
      display={formatDateInput(date, locale) || null}
      placeholder={placeholder ?? dateFormatHint(locale)}
      typing={{
        text: formatDateInput(date, locale),
        onDraft: (t) => setPreview(t ? parseDateInput(t, locale) : null),
        onCommit: (text) => {
          if (!text) { setDate(null); setTypeError(null); return true; }
          const iso = parseDateInput(text, locale);
          if (!iso) { setTypeError(`Enter a date like ${dateFormatHint(locale)}.`); return false; }
          setTypeError(null);
          setDate(iso);
          return true;
        },
      }}
      size={size}
      className={className}
      label="Choose a date"
      fieldAttrs={fieldAttrs}
      invalid={fieldInvalid || Boolean(error)}
      success={success && !error}
      name={name}
      nameValue={date ?? ''}
      footer={
        <>
          {clearable && date && <Button size="sm" variant="ghost" onClick={() => { setDate(null); setTypeError(null); setOpen(false); }}>Clear date</Button>}
          {showToday && (
            <Button size="sm" variant="soft" disabled={isDateDisabled(todayISO, rules)} onClick={() => { setDate(todayISO); setTypeError(null); setOpen(false); }}>
              Today
            </Button>
          )}
        </>
      }
    >
      {(autoFocus) => (
        <Calendar {...rules} value={preview ?? date} onChange={(iso) => { setDate(iso); setTypeError(null); setOpen(false); }} locale={locale} autoFocus={autoFocus} />
      )}
    </PickerShell>
  );
}
