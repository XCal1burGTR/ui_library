import { useId, type FieldsetHTMLAttributes, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface ChoiceOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

interface BaseProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange' | 'defaultValue' | 'value'>, ScopeProps {
  /** Group label, read with every option. */
  legend: ReactNode;
  options: ChoiceOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Adds the red asterisk and `required` on the radios, so the browser blocks an empty submit. */
  required?: boolean;
  /** Error message. Turns the group red and is announced. */
  error?: ReactNode;
  hint?: ReactNode;
  /** Shows a "Clear" button once something is chosen. Only for optional groups. */
  clearable?: boolean;
  name?: string;
}

export interface ChoiceCardsProps extends BaseProps {
  /** Columns per breakpoint. Default 1 on phones, 2 from sm, 3 from lg when there are 3+ options. */
  columns?: 1 | 2 | 3 | 4;
}
export type ChipChoiceProps = BaseProps;

const cols = { 1: '', 2: 'xu:sm:grid-cols-2', 3: 'xu:sm:grid-cols-2 xu:lg:grid-cols-3', 4: 'xu:sm:grid-cols-2 xu:lg:grid-cols-4' } as const;

function Group(props: (ChoiceCardsProps | ChipChoiceProps) & { variant: 'cards' | 'chips' }) {
  const [scope, rest] = splitScope(props);
  const { variant, legend, options, value, defaultValue = null, onValueChange, required, error, hint, clearable, name, disabled, className, ...more } = rest;
  const columns = (rest as ChoiceCardsProps).columns ?? (options.length >= 3 ? 3 : options.length === 2 ? 2 : 1);
  delete (more as { columns?: unknown }).columns;
  const [current, setCurrent] = useControllableState<string | null>(value, defaultValue, onValueChange);
  const uid = useId();
  const auto = useId();
  const msgId = error ? `${uid}-err` : hint ? `${uid}-hint` : undefined;

  return (
    <fieldset
      {...more}
      {...scopeAttrs(scope)}
      disabled={disabled}
      aria-invalid={error ? true : undefined}
      aria-describedby={[more['aria-describedby'], msgId].filter(Boolean).join(' ') || undefined}
      className={cx('xu:m-0 xu:min-w-0 xu:border-0 xu:p-0 xu:text-fg', className)}
    >
      <legend className="xu:mb-2 xu:flex xu:w-full xu:items-center xu:justify-between xu:gap-2 xu:p-0 xu:text-sm xu:font-medium">
        <span>
          {legend}
          {required && <><span aria-hidden="true" className="xu:ml-0.5 xu:text-danger">*</span><span className="xu-sr-only"> (required)</span></>}
        </span>
        {clearable && current !== null && !disabled && (
          <button type="button" onClick={() => setCurrent(null)} className="xu-focus xu:rounded xu:px-1 xu:text-xs xu:font-medium xu:text-accent xu:underline-offset-4 xu:hover:underline xu:pointer-coarse:min-h-11">Clear</button>
        )}
      </legend>
      <div className={variant === 'cards' ? cx('xu:grid xu:grid-cols-1 xu:gap-3', cols[columns]) : 'xu:flex xu:flex-wrap xu:gap-2'}>
        {options.map((o) => (
          <label
            key={o.value}
            className={cx(
              'xu:relative xu:cursor-pointer xu:border xu:transition-colors xu:duration-150 xu:motion-reduce:transition-none',
              'xu:has-[:focus-visible]:outline-2 xu:has-[:focus-visible]:outline-offset-2 xu:has-[:focus-visible]:outline-accent',
              'xu:has-[:disabled]:cursor-not-allowed xu:has-[:disabled]:opacity-50',
              error ? 'xu:border-danger' : 'xu:border-line xu:hover:border-muted',
              'xu:has-[:checked]:border-accent xu:has-[:checked]:bg-accent-soft',
              variant === 'cards'
                ? 'xu:flex xu:items-start xu:gap-3 xu:rounded-2xl xu:bg-field xu:p-4'
                : 'xu:inline-flex xu:min-h-9 xu:items-center xu:gap-2 xu:rounded-full xu:bg-field xu:px-4 xu:text-sm xu:pointer-coarse:min-h-11 xu:has-[:checked]:font-semibold xu:has-[:checked]:text-accent',
            )}
          >
            <input
              type="radio"
              name={name ?? auto}
              value={o.value}
              checked={current === o.value}
              disabled={o.disabled}
              required={required}
              onChange={() => setCurrent(o.value)}
              className="xu-sr-only"
            />
            {o.icon && <span aria-hidden="true" className={cx('xu:flex xu:shrink-0 xu:items-center xu:justify-center', variant === 'cards' ? 'xu:size-10 xu:rounded-xl xu:bg-surface xu:text-accent' : 'xu:size-4')}>{o.icon}</span>}
            <span className="xu:min-w-0 xu:flex-1">
              <span className={cx('xu:block', variant === 'cards' && 'xu:text-sm xu:font-semibold')}>{o.label}</span>
              {variant === 'cards' && o.description && <span className="xu:mt-0.5 xu:block xu:text-xs xu:text-muted">{o.description}</span>}
            </span>
            {variant === 'cards' && (
              <span aria-hidden="true" className={cx('xu:mt-0.5 xu:flex xu:size-5 xu:shrink-0 xu:items-center xu:justify-center xu:rounded-full xu:border-2', current === o.value ? 'xu:border-accent xu:bg-accent-solid' : 'xu:border-line')}>
                {current === o.value && <svg className="xu:size-3 xu:text-accent-solid-fg" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 10.5 3.5 3.5L15 6.5" /></svg>}
              </span>
            )}
          </label>
        ))}
      </div>
      {options.length === 0 && <p className="xu:m-0 xu:text-sm xu:text-muted">No options available.</p>}
      {error ? (
        <p id={`${uid}-err`} role="alert" className="xu:m-0 xu:mt-2 xu:text-sm xu:text-danger">{error}</p>
      ) : hint ? (
        <p id={`${uid}-hint`} className="xu:m-0 xu:mt-2 xu:text-xs xu:text-muted">{hint}</p>
      ) : null}
    </fieldset>
  );
}

/** Large radio cards (icon, title, description): registration method, referral type… A real radio group underneath. */
export function ChoiceCards(props: ChoiceCardsProps) { return <Group {...props} variant="cards" />; }
/** Single choice as compact pills. Same API, no descriptions. */
export function ChipChoice(props: ChipChoiceProps) { return <Group {...props} variant="chips" />; }
