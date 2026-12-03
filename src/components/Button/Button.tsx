import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ScopeProps {
  /** Visual style. Default `solid`. */
  variant?: 'solid' | 'soft' | 'outline' | 'ghost';
  /** `sm` 36px · `md` 40px · `lg` 48px. All grow to 44px on touch screens. */
  size?: 'sm' | 'md' | 'lg';
  /** Shows a spinner, disables the button, keeps its width, sets aria-busy. */
  loading?: boolean;
  /** Text announced to screen readers while loading. */
  loadingLabel?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  /** Stretch to the container (handy on phones). */
  fullWidth?: boolean;
  /** Square/round icon button. Requires `aria-label`. */
  iconOnly?: boolean;
  /** Destructive action colour regardless of accent. */
  danger?: boolean;
}

// Colours, capsule geometry, ring hover and spring press live in components.css (.xu-btn).
const base =
  'xu-btn xu-focus xu:inline-flex xu:items-center xu:justify-center xu:gap-2 xu:font-medium xu:tracking-[-0.01em] ' +
  'xu:whitespace-nowrap xu:select-none xu:cursor-pointer ' +
  'xu:disabled:cursor-not-allowed xu:disabled:opacity-50 xu:aria-busy:cursor-progress';

const sizes = {
  sm: 'xu:h-9 xu:px-4 xu:text-sm xu:pointer-coarse:h-11',
  md: 'xu:h-10 xu:px-5 xu:text-sm xu:pointer-coarse:h-11',
  lg: 'xu:h-12 xu:px-7 xu:text-base',
};
const iconSizes = {
  sm: 'xu:size-9 xu:pointer-coarse:size-11 xu:px-0',
  md: 'xu:size-10 xu:pointer-coarse:size-11 xu:px-0',
  lg: 'xu:size-12 xu:px-0',
};

/** Three precision bars that rise in sequence while loading. */
function Bars() {
  return (
    <span className="xu-bars xu:text-base" aria-hidden="true">
      <i /><i /><i />
    </span>
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
  const [scope, rest] = splitScope(props);
  const {
    variant = 'solid', size = 'md', loading = false, loadingLabel = 'Loading', leadingIcon, trailingIcon,
    fullWidth, iconOnly, danger, className, children, disabled, type = 'button', onClick, ...native
  } = rest;

  return (
    <button
      ref={ref}
      type={type}
      {...native}
      onClick={(e) => {
        // While loading the button stays focusable and vivid (aria-busy) but ignores clicks, so nothing double-submits.
        if (loading) { e.preventDefault(); return; }
        onClick?.(e);
      }}
      {...scopeAttrs(scope)}
      data-variant={variant}
      data-size={size}
      data-danger={danger || undefined}
      disabled={disabled}
      aria-busy={loading || undefined}
      className={cx(base, iconOnly ? iconSizes[size] : sizes[size], fullWidth && 'xu:w-full', className)}
    >
      {/* Content stays in flow (invisible while loading) so the button never changes width. */}
      <span className={cx('xu:inline-flex xu:items-center xu:gap-2', loading && 'xu:invisible')}>
        {leadingIcon}
        {children}
        {trailingIcon}
      </span>
      {loading && (
        <span className="xu:absolute xu:inset-0 xu:inline-flex xu:items-center xu:justify-center">
          <Bars />
          <span className="xu-sr-only">{loadingLabel}</span>
        </span>
      )}
    </button>
  );
});
