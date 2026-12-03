import { createContext, forwardRef, useContext, useId, type FieldsetHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

interface GroupCtx {
  name: string;
  value: string | undefined;
  onChange: (v: string) => void;
  disabled?: boolean;
}
const Ctx = createContext<GroupCtx | null>(null);

export interface RadioGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange' | 'defaultValue'>, ScopeProps {
  /** Group label (rendered as <legend>, read by screen readers with each option). */
  legend: ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  /** Lay options out in a row from the `sm` breakpoint up (always a column on phones). */
  inline?: boolean;
}

export function RadioGroup(props: RadioGroupProps) {
  const [scope, rest] = splitScope(props);
  const { legend, value, defaultValue, onValueChange, name, inline, className, children, disabled, ...native } = rest;
  const autoName = useId();
  const [current, setCurrent] = useControllableState<string | undefined>(value, defaultValue, onValueChange as ((v: string | undefined) => void) | undefined);
  return (
    <Ctx.Provider value={{ name: name ?? autoName, value: current, onChange: (v) => setCurrent(v), disabled }}>
      <fieldset {...native} {...scopeAttrs(scope)} disabled={disabled} className={cx('xu:m-0 xu:min-w-0 xu:border-0 xu:p-0', className)}>
        <legend className="xu:mb-2 xu:p-0 xu:text-sm xu:font-medium xu:text-fg">{legend}</legend>
        <div className={cx('xu:flex xu:flex-col xu:gap-1', inline && 'xu:sm:flex-row xu:sm:flex-wrap xu:sm:gap-x-6')}>{children}</div>
      </fieldset>
    </Ctx.Provider>
  );
}

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'value'> {
  value: string;
  label: ReactNode;
  description?: ReactNode;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { value, label, description, className, disabled, ...native }, ref,
) {
  const group = useContext(Ctx);
  if (!group) throw new Error('<Radio> must be used inside <RadioGroup>');
  return (
    <label className={cx('xu:inline-flex xu:items-start xu:gap-3 xu:cursor-pointer xu:has-disabled:cursor-not-allowed xu:has-disabled:opacity-50 xu:min-h-6 xu:pointer-coarse:min-h-11 xu:pointer-coarse:items-center', className)}>
      <span className="xu:relative xu:mt-0.5 xu:inline-flex xu:size-5 xu:shrink-0 xu:pointer-coarse:mt-0">
        <input
          ref={ref}
          type="radio"
          {...native}
          name={group.name}
          value={value}
          checked={group.value === value}
          disabled={disabled ?? group.disabled}
          onChange={() => group.onChange(value)}
          className="xu-focus xu:peer xu:size-5 xu:appearance-none xu:rounded-full xu:border xu:border-muted xu:bg-field xu:cursor-[inherit] xu:checked:border-accent-solid xu:checked:bg-accent-solid"
        />
        <span className="xu:pointer-events-none xu:absolute xu:inset-0 xu:m-auto xu:size-2 xu:rounded-full xu:bg-accent-solid-fg xu:scale-0 xu:opacity-0 xu:transition-[transform,opacity] xu:duration-150 xu:ease-out xu:peer-checked:scale-100 xu:peer-checked:opacity-100" />
      </span>
      <span className="xu:flex xu:flex-col xu:text-sm xu:leading-5">
        <span className="xu:font-medium xu:text-fg">{label}</span>
        {description && <span className="xu:text-muted">{description}</span>}
      </span>
    </label>
  );
});
