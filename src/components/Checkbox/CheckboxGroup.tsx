import { useId, type FieldsetHTMLAttributes, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Checkbox } from './Checkbox';

export interface CheckboxOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface CheckboxGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange' | 'defaultValue'>, ScopeProps {
  /** Group label (rendered as <legend>, read by screen readers with each option). */
  legend: ReactNode;
  options: CheckboxOption[];
  /** Selected values. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Adds a "Select all" box on top (shows the in-between state when only some are picked). */
  selectAll?: boolean | string;
  /** Cap how many can be picked; the rest disable once the cap is reached. */
  max?: number;
  /** Columns from the `sm` breakpoint up (always one column on phones). Default 1. */
  columns?: 1 | 2 | 3;
  /** Helper text under the group. */
  hint?: ReactNode;
  /** Error message; marks every box invalid and is announced to screen readers. */
  error?: ReactNode;
  name?: string;
  shape?: 'circle' | 'square';
}

/** Each option is a full-width row that highlights on hover and when checked, so a long list reads smoothly. */
const rowCls = 'xu:w-full xu:rounded-lg xu:px-2 xu:py-1.5 xu:transition-colors xu:duration-150 xu:hover:bg-accent-soft xu:has-[:checked]:bg-accent-soft/50 xu:has-[:disabled]:hover:bg-transparent xu:motion-reduce:transition-none';
const cols = { 1: '', 2: 'xu:sm:grid-cols-2', 3: 'xu:sm:grid-cols-2 xu:lg:grid-cols-3' };

/** A set of checkboxes bound to one `string[]` value, with optional Select all and a max. */
export function CheckboxGroup(props: CheckboxGroupProps) {
  const [scope, rest] = splitScope(props);
  const { legend, options, value, defaultValue = [], onValueChange, selectAll, max, columns = 1, hint, error, name, shape, className, disabled, ...native } = rest;
  const [selected, setSelected] = useControllableState<string[]>(value, defaultValue, onValueChange);
  const msgId = useId();
  const enabled = options.filter((o) => !o.disabled).map((o) => o.value);
  const allOn = enabled.length > 0 && enabled.every((v) => selected.includes(v));
  const someOn = !allOn && enabled.some((v) => selected.includes(v));
  const atMax = max !== undefined && selected.length >= max;

  const toggle = (v: string, on: boolean) => setSelected(on ? [...selected, v] : selected.filter((x) => x !== v));
  const toggleAll = (on: boolean) => {
    const locked = selected.filter((v) => !enabled.includes(v)); // keep disabled-but-checked ones
    setSelected(on ? [...locked, ...(max !== undefined ? enabled.slice(0, Math.max(0, max - locked.length)) : enabled)] : locked);
  };

  return (
    <fieldset
      {...native}
      {...scopeAttrs(scope)}
      disabled={disabled}
      aria-describedby={error || hint ? msgId : undefined}
      aria-invalid={error ? true : undefined}
      className={cx('xu:m-0 xu:min-w-0 xu:border-0 xu:p-0', className)}
    >
      <legend className="xu:mb-2 xu:p-0 xu:text-sm xu:font-medium xu:text-fg">
        {legend}
        {max !== undefined && <span className="xu:ml-2 xu:font-normal xu:text-muted">{selected.length}/{max}</span>}
      </legend>
      {selectAll && (
        <div className="xu:mb-2 xu:border-b xu:border-line xu:pb-2">
          <Checkbox
            shape={shape}
            className={rowCls}
            label={typeof selectAll === 'string' ? selectAll : 'Select all'}
            checked={allOn}
            indeterminate={someOn}
            onChange={(e) => toggleAll(e.target.checked)}
          />
        </div>
      )}
      <div className={cx('xu:grid xu:grid-cols-1 xu:gap-x-2 xu:gap-y-0.5', cols[columns])}>
        {options.map((o) => {
          const on = selected.includes(o.value);
          return (
            <Checkbox
              key={o.value}
              shape={shape}
              name={name}
              value={o.value}
              label={o.label}
              description={o.description}
              invalid={Boolean(error)}
              className={rowCls}
              checked={on}
              disabled={o.disabled || (atMax && !on)}
              onChange={(e) => toggle(o.value, e.target.checked)}
            />
          );
        })}
      </div>
      {(error || hint) && (
        <p id={msgId} role={error ? 'alert' : undefined} className={cx('xu:mt-2 xu:mb-0 xu:text-sm', error ? 'xu:text-danger xu-enter' : 'xu:text-muted')}>
          {error ?? hint}
        </p>
      )}
    </fieldset>
  );
}
