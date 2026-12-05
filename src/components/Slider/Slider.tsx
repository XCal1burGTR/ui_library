import { forwardRef, type InputHTMLAttributes } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { useFieldProps } from '../FormField/FormField';

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>, ScopeProps {
  /** Format the number shown beside the slider (and read as aria-valuetext). */
  format?: (value: number) => string;
  showValue?: boolean;
}

/** Native range input (arrow keys, Home/End, touch drag for free) tinted with the accent. */
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(props, ref) {
  const [scope, rest] = splitScope(props);
  const { format = String, showValue = true, className, value, defaultValue, min = 0, max = 100, onChange, ...native } = rest;
  const { invalid: _i, success: _s, ...fieldAttrs } = useFieldProps(native);
  const shown = Number(value ?? defaultValue ?? min);
  return (
    <div {...scopeAttrs(scope)} className={cx('xu:flex xu:items-center xu:gap-3', className)}>
      <input
        ref={ref}
        type="range"
        min={min}
        max={max}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        {...native}
        {...fieldAttrs}
        aria-valuetext={format(shown)}
        className="xu-focus xu:h-6 xu:min-w-0 xu:flex-1 xu:cursor-pointer xu:accent-accent xu:disabled:cursor-not-allowed xu:disabled:opacity-50 xu:pointer-coarse:h-11"
      />
      {showValue && <output className="xu:w-12 xu:text-right xu:text-sm xu:tabular-nums xu:text-fg">{format(shown)}</output>}
    </div>
  );
});
