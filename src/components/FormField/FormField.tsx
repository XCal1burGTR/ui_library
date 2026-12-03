import { createContext, useContext, useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

interface FieldContext {
  id: string;
  describedBy?: string;
  invalid: boolean;
  success: boolean;
  required: boolean;
  disabled: boolean;
}
const FieldCtx = createContext<FieldContext | null>(null);

/** Props a field control (Input, Select, Textarea, Combobox, pickers…) should spread onto its native element. */
export function useFieldProps(own: { id?: string; invalid?: boolean; success?: boolean; required?: boolean; disabled?: boolean; 'aria-describedby'?: string }) {
  const ctx = useContext(FieldCtx);
  const invalid = own.invalid ?? ctx?.invalid ?? false;
  const success = !invalid && (own.success ?? ctx?.success ?? false);
  const describedBy = [own['aria-describedby'], ctx?.describedBy].filter(Boolean).join(' ') || undefined;
  return {
    id: own.id ?? ctx?.id,
    'aria-invalid': invalid || undefined,
    'aria-describedby': describedBy,
    required: own.required ?? ctx?.required,
    disabled: own.disabled ?? ctx?.disabled,
    invalid,
    success,
  };
}

export interface FormFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, ScopeProps {
  label: ReactNode;
  /** Helper text under the control. Hidden visually while an error shows (still read by screen readers). */
  hint?: ReactNode;
  /** Error message. When set the field is invalid, turns red and the message is announced. */
  error?: ReactNode;
  /** Positive message ("Username is available"). Turns the field green. Ignored while there is an error. */
  success?: ReactNode;
  /** Character counter shown at the end of the hint row, e.g. { current: 12, max: 80 }. Turns red when over. */
  counter?: { current: number; max: number };
  required?: boolean;
  disabled?: boolean;
  /** Hide the visible label but keep it for screen readers. */
  hideLabel?: boolean;
  children: ReactNode;
}

const ErrIcon = () => (
  <svg className="xu:mt-px xu:size-4 xu:shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="10" cy="10" r="7.5" /><path d="M10 6v4.5M10 13.5h.01" />
  </svg>
);
const OkIcon = () => (
  <svg className="xu:mt-px xu:size-4 xu:shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="10" cy="10" r="7.5" /><path d="m6.8 10.2 2.2 2.2 4.2-4.6" />
  </svg>
);

/** Label + control + hint + error/success + counter, wired together with ids so screen readers read them as one unit. */
export function FormField(props: FormFieldProps) {
  const [scope, rest] = splitScope(props);
  const { label, hint, error, success, counter, required, disabled, hideLabel, className, children, ...native } = rest;
  const id = useId();
  const hintId = `${id}-hint`;
  const msgId = `${id}-msg`;
  const hasMsg = Boolean(error || success);
  const describedBy = [hint ? hintId : null, hasMsg ? msgId : null].filter(Boolean).join(' ') || undefined;
  const over = counter ? counter.current > counter.max : false;

  return (
    <FieldCtx.Provider value={{ id, describedBy, invalid: Boolean(error) || over, success: Boolean(success) && !error, required: Boolean(required), disabled: Boolean(disabled) }}>
      <div {...native} {...scopeAttrs(scope)} className={cx('xu:flex xu:flex-col xu:gap-1.5', className)}>
        <label htmlFor={id} className={cx('xu:text-sm xu:font-medium xu:text-fg', hideLabel && 'xu-sr-only')}>
          {label}
          {required && <span className="xu:text-danger" aria-hidden="true"> *</span>}
        </label>
        {children}
        {(hint || counter) && (
          <div className="xu:flex xu:items-start xu:justify-between xu:gap-3 xu:text-sm">
            {hint ? <p id={hintId} className={cx('xu:m-0 xu:text-muted', error && 'xu-sr-only')}>{hint}</p> : <span />}
            {counter && (
              <span className={cx('xu:ml-auto xu:tabular-nums xu:text-xs xu:transition-colors', over ? 'xu:text-danger' : 'xu:text-muted')} aria-live="off">
                {counter.current}/{counter.max}
              </span>
            )}
          </div>
        )}
        {/* Container stays mounted so assistive tech announces changes; the message animates in. */}
        <div id={msgId} role={error ? 'alert' : success ? 'status' : undefined}>
          {error ? (
            <p key="e" className="xu-enter xu:m-0 xu:flex xu:items-start xu:gap-1.5 xu:text-sm xu:text-danger"><ErrIcon />{error}</p>
          ) : success ? (
            <p key="s" className="xu-enter xu:m-0 xu:flex xu:items-start xu:gap-1.5 xu:text-sm xu:text-success"><OkIcon />{success}</p>
          ) : null}
        </div>
      </div>
    </FieldCtx.Provider>
  );
}
