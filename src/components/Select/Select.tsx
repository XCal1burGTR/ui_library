import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { useFieldProps } from '../FormField/FormField';
import { fieldBase, fieldBorder, fieldSizes } from '../Input/Input';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'>, ScopeProps {
  /** Options as data. Or pass <option> children instead. */
  options?: SelectOption[];
  /** Disabled first option shown when nothing is selected. */
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  success?: boolean;
}

/**
 * Styled native <select>: the OS picker on phones (best touch UX, free accessibility),
 * custom chevron and theme on every device.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(props, ref) {
  const [scope, rest] = splitScope(props);
  const { options, placeholder, size = 'md', className, children, invalid: invalidProp, success: successProp, defaultValue, value, ...native } = rest;
  const { invalid, success, ...fieldAttrs } = useFieldProps({ ...native, invalid: invalidProp, success: successProp });
  // A placeholder needs an initial "" value when uncontrolled.
  const initial = value === undefined && defaultValue === undefined && placeholder ? '' : defaultValue;

  return (
    <div className="xu:relative xu:w-full" {...scopeAttrs(scope)}>
      <select
        ref={ref}
        {...native}
        {...fieldAttrs}
        value={value}
        defaultValue={value === undefined ? initial : undefined}
        className={cx(fieldBase, fieldBorder(invalid, success), fieldSizes[size], 'xu:appearance-none xu:pr-10 xu:cursor-pointer', className)}
      >
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options?.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>
        ))}
        {children}
      </select>
      <svg
        className="xu:pointer-events-none xu:absolute xu:right-3 xu:top-1/2 xu:size-4 xu:-translate-y-1/2 xu:text-muted"
        viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"
      >
        <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
});
