import { forwardRef, useEffect, useImperativeHandle, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>, ScopeProps {
  /** Visible label (clicking it toggles the box). */
  label?: ReactNode;
  /** Secondary text under the label. */
  description?: ReactNode;
  /** "Some but not all" state, e.g. a select-all box. */
  indeterminate?: boolean;
  invalid?: boolean;
  /** `circle` (default) or the classic `square`. */
  shape?: 'circle' | 'square';
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(props, ref) {
  const [scope, rest] = splitScope(props);
  const { label, description, indeterminate, invalid, shape = 'circle', className, ...native } = rest;
  const inner = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inner.current as HTMLInputElement);
  useEffect(() => {
    if (inner.current) inner.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);

  return (
    <label
      {...scopeAttrs(scope)}
      className={cx('xu:group/check xu:inline-flex xu:items-start xu:gap-3 xu:cursor-pointer xu:has-disabled:cursor-not-allowed xu:has-disabled:opacity-50 xu:min-h-6 xu:pointer-coarse:min-h-11 xu:pointer-coarse:items-center', className)}
    >
      <span className="xu:relative xu:mt-0.5 xu:inline-flex xu:size-5 xu:shrink-0 xu:pointer-coarse:mt-0">
        <input
          ref={inner}
          type="checkbox"
          aria-invalid={invalid || undefined}
          {...native}
          className={cx(
            'xu-focus xu:peer xu:size-5 xu:appearance-none xu:border-[1.5px] xu:bg-field xu:cursor-[inherit] xu:transition-[background-color,border-color,box-shadow,transform] xu:duration-[240ms] xu:ease-[cubic-bezier(.2,.8,.2,1)] xu:motion-reduce:transition-none',
            shape === 'circle' ? 'xu:rounded-full' : 'xu:rounded-md',
            'xu:motion-safe:active:scale-90 xu:hover:border-accent xu:hover:shadow-[0_0_0_4px_var(--xu-accent-soft)]',
            invalid ? 'xu:border-danger' : 'xu:border-muted',
            'xu:checked:border-accent-solid xu:checked:bg-accent-solid xu:indeterminate:border-accent-solid xu:indeterminate:bg-accent-solid',
            'xu:checked:shadow-[0_0_0_3px_var(--xu-accent-soft)] xu:indeterminate:shadow-[0_0_0_3px_var(--xu-accent-soft)]',
          )}
        />
        <svg
          className="xu-cb-mark xu:pointer-events-none xu:absolute xu:inset-0 xu:size-5 xu:p-[3px] xu:text-accent-solid-fg xu:scale-75 xu:opacity-0 xu:transition-[transform,opacity] xu:duration-200 xu:ease-[cubic-bezier(.34,1.56,.64,1)] xu:peer-checked:scale-100 xu:peer-checked:opacity-100 xu:peer-indeterminate:hidden xu:motion-reduce:transition-none"
          viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"
        >
          <path d="m4.5 10.5 3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg
          className="xu:pointer-events-none xu:absolute xu:inset-0 xu:hidden xu:size-5 xu:p-[3px] xu:text-accent-solid-fg xu:peer-indeterminate:block"
          viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"
        >
          <path d="M5.5 10h9" strokeLinecap="round" />
        </svg>
      </span>
      {(label || description) && (
        <span className="xu:flex xu:flex-col xu:text-sm xu:leading-5">
          {label && <span className="xu:font-medium xu:text-fg">{label}</span>}
          {description && <span className="xu:text-muted">{description}</span>}
        </span>
      )}
    </label>
  );
});
