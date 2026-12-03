import { forwardRef, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { useFieldProps } from '../FormField/FormField';

/* Shared field look: border + soft focus glow. Invalid = red, success = green, default = accent on focus. */
export const fieldBase =
  'xu:w-full xu:rounded-lg xu:border xu:bg-field xu:text-fg xu:placeholder:text-muted xu:outline-none ' +
  'xu:transition-[border-color,box-shadow,background-color] xu:duration-200 xu:ease-out ' +
  'xu:disabled:cursor-not-allowed xu:disabled:opacity-50 xu:backdrop-blur-(--xu-s-blur)';
export const fieldBorder = (invalid: boolean, success = false) =>
  invalid
    ? 'xu:border-danger xu:focus-visible:shadow-[0_0_0_4px_color-mix(in_srgb,var(--xu-danger)_22%,transparent)]'
    : success
      ? 'xu:border-success xu:focus-visible:shadow-[0_0_0_4px_color-mix(in_srgb,var(--xu-success)_22%,transparent)]'
      : 'xu:border-line xu:hover:border-muted xu:focus-visible:border-accent xu:aria-expanded:border-accent xu:focus-visible:shadow-[0_0_0_4px_var(--xu-accent-soft)] xu:aria-expanded:shadow-[0_0_0_4px_var(--xu-accent-soft)]';

const sizes = {
  sm: 'xu:h-9 xu:px-3 xu:text-sm xu:pointer-coarse:h-11',
  md: 'xu:h-10 xu:px-3.5 xu:text-sm xu:pointer-coarse:h-11',
  lg: 'xu:h-12 xu:px-4 xu:text-base',
};
export { sizes as fieldSizes };

export const StatusIcon = ({ invalid, success }: { invalid: boolean; success: boolean }) =>
  invalid || success ? (
    <svg className={cx('xu-enter xu:size-4', invalid ? 'xu:text-danger' : 'xu:text-success')} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" />
      {invalid ? <path d="M10 6v4.5M10 13.5h.01" /> : <path d="m6.8 10.2 2.2 2.2 4.2-4.6" />}
    </svg>
  ) : null;

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, ScopeProps {
  size?: 'sm' | 'md' | 'lg';
  /** Red border + aria-invalid. Set automatically inside a FormField with an error. */
  invalid?: boolean;
  /** Green border. Set automatically inside a FormField with a `success` message. */
  success?: boolean;
  /** Icon or text shown inside the start of the field. */
  leading?: ReactNode;
  /** Icon, button or text inside the end. Replaces the automatic error / success icon. */
  trailing?: ReactNode;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(props, ref) {
  const [scope, rest] = splitScope(props);
  const { size = 'md', leading, trailing, className, wrapperClassName, invalid: invalidProp, success: successProp, type = 'text', ...native } = rest;
  const { invalid, success, ...fieldAttrs } = useFieldProps({ ...native, invalid: invalidProp, success: successProp });
  const end = trailing ?? <StatusIcon invalid={invalid} success={success} />;

  return (
    <div className={cx('xu:relative xu:w-full', wrapperClassName)} {...scopeAttrs(scope)}>
      {leading && (
        <span className="xu:pointer-events-none xu:absolute xu:inset-y-0 xu:left-3 xu:z-10 xu:flex xu:items-center xu:text-muted">{leading}</span>
      )}
      <input
        ref={ref}
        type={type}
        {...native}
        {...fieldAttrs}
        className={cx(fieldBase, fieldBorder(invalid, success), sizes[size], leading && 'xu:pl-10', end && 'xu:pr-10', className)}
      />
      {end && <span className="xu:absolute xu:inset-y-0 xu:right-2.5 xu:flex xu:items-center xu:text-muted">{end}</span>}
    </div>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, ScopeProps {
  invalid?: boolean;
  success?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(props, ref) {
  const [scope, rest] = splitScope(props);
  const { className, invalid: invalidProp, success: successProp, rows = 4, ...native } = rest;
  const { invalid, success, ...fieldAttrs } = useFieldProps({ ...native, invalid: invalidProp, success: successProp });
  return (
    <textarea
      ref={ref}
      rows={rows}
      {...native}
      {...fieldAttrs}
      {...scopeAttrs(scope)}
      className={cx(fieldBase, fieldBorder(invalid, success), 'xu-scroll xu:min-h-24 xu:px-3.5 xu:py-2.5 xu:text-sm xu:resize-y', className)}
    />
  );
});
