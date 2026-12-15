import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { SpinnerGlyph, type SpinnerVariant } from '../Spinner/Spinner';

/** Futuristic call-to-action styles: `cyber` (chamfered plasma beam), `quantum` (orbiting halo), `liquid` (rising fill), `hologram` (prism glass), `kinetic` (keycap slab + arrow). */
export type ButtonShape = 'cyber' | 'quantum' | 'liquid' | 'hologram' | 'kinetic';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ScopeProps {
  /** Visual style. Default `solid`. Ignored when `shape` is set (the shape owns the surface). */
  variant?: 'solid' | 'soft' | 'outline' | 'ghost';
  /**
   * Futuristic animated call-to-action style, meant for landing-page CTAs. Opt-in: leave it out for a regular button.
   * Works with `accent`, `danger`, `size`, `mode`, `glass`, `loading`, `disabled`, `fullWidth` and icons.
   * Animation is GPU-friendly and stops under `prefers-reduced-motion`; hover effects also run on keyboard focus.
   */
  shape?: ButtonShape;
  /** `sm` 36px · `md` 40px · `lg` 48px. All grow to 44px on touch screens. */
  size?: 'sm' | 'md' | 'lg';
  /** Shows a spinner, disables the button, keeps its width, sets aria-busy. */
  loading?: boolean;
  /** Text announced to screen readers while loading. */
  loadingLabel?: string;
  /** Which loader to show while `loading`: `bars` (default), `comet`, `pulse`, `dots`, `orbit` or `ring`. Same set as `Spinner`'s `variant`. */
  loadingVariant?: SpinnerVariant;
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

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
  const [scope, rest] = splitScope(props);
  const {
    variant = 'solid', shape, size = 'md', loading = false, loadingLabel = 'Loading', loadingVariant = 'bars', leadingIcon, trailingIcon,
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
      data-shape={shape}
      data-size={size}
      data-danger={danger || undefined}
      disabled={disabled}
      aria-busy={loading || undefined}
      className={cx(base, iconOnly ? iconSizes[size] : sizes[size], fullWidth && 'xu:w-full', className)}
    >
      {/* Decorative layers for the futuristic shapes; regular buttons render no extra markup. */}
      {shape && <span className="xu-btn-fx" aria-hidden="true"><i /><i /></span>}
      {/* Content stays in flow (invisible while loading) so the button never changes width. */}
      <span className={cx('xu:inline-flex xu:items-center xu:gap-2', shape && 'xu-btn-label', loading && 'xu:invisible')}>
        {leadingIcon}
        {children}
        {trailingIcon}
      </span>
      {loading && (
        <span className="xu:absolute xu:inset-0 xu:inline-flex xu:items-center xu:justify-center">
          <span className="xu:inline-flex xu:items-center xu:text-base"><SpinnerGlyph variant={loadingVariant} size="sm" /></span>
          <span className="xu-sr-only">{loadingLabel}</span>
        </span>
      )}
    </button>
  );
});
