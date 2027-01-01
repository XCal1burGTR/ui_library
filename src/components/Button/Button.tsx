import { forwardRef, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '../../hooks';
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
  /**
   * Button to progress: while `loading`, fill the button from the left to this percentage (0–100) and announce it.
   * Leave it out for the plain spinner.
   */
  loadingProgress?: number;
  /** Button to progress, last step: swap the content for a check mark (width kept) and announce `successLabel`. */
  success?: boolean;
  /** Announced when `success` turns on. Default "Done". */
  successLabel?: string;
  /**
   * Hold to confirm: the button fills while pressed and only fires `onClick` once held for this many ms (`true` = 1200).
   * A click or tap does nothing. Works with a held Space or Enter. Use it for destructive actions, and keep another
   * way to do the same thing (for example a `ConfirmDialog`) for people who cannot hold a press.
   */
  holdToConfirm?: boolean | number;
  /** Screen-reader hint for `holdToConfirm`. Default "Press and hold to confirm". */
  holdLabel?: string;
  /** Magnetic: the button leans a few pixels toward the pointer while it hovers. Mouse and pen only; off under reduced motion. */
  magnetic?: boolean;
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
    fullWidth, iconOnly, danger, className, children, disabled, type = 'button', onClick,
    loadingProgress, success, successLabel = 'Done', holdToConfirm, holdLabel = 'Press and hold to confirm', magnetic,
    onPointerDown, onPointerUp, onPointerLeave, onPointerCancel, onPointerMove, onKeyDown, onKeyUp, onBlur, style, ...native
  } = rest;
  const inner = useRef<HTMLButtonElement | null>(null);
  const setRef = (el: HTMLButtonElement | null) => {
    inner.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };
  const reduced = usePrefersReducedMotion();
  const hintId = useId();

  // Hold to confirm: a timer runs while the press is held; when it completes we fire a real click that onClick lets through.
  const holdMs = holdToConfirm === true ? 1200 : typeof holdToConfirm === 'number' && holdToConfirm > 0 ? holdToConfirm : 0;
  const [holding, setHolding] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const allowClick = useRef(false);
  const cancelHold = () => { clearTimeout(holdTimer.current); setHolding(false); };
  const startHold = () => {
    if (!holdMs || disabled || loading || holding) return;
    setHolding(true);
    holdTimer.current = setTimeout(() => {
      setHolding(false);
      allowClick.current = true;
      inner.current?.click();
    }, holdMs);
  };
  useEffect(() => () => clearTimeout(holdTimer.current), []);

  const magneticOn = magnetic && !reduced;
  const lean = (x: number, y: number) => { if (inner.current) inner.current.style.translate = x || y ? `${x}px ${y}px` : ''; };

  const pct = loading && loadingProgress !== undefined ? Math.min(100, Math.max(0, loadingProgress)) : undefined;
  const fill = holdMs ? (holding ? 1 : 0) : pct !== undefined ? pct / 100 : undefined;

  return (
    <button
      ref={setRef}
      type={type}
      {...native}
      aria-describedby={holdMs ? [native['aria-describedby'], hintId].filter(Boolean).join(' ') : native['aria-describedby']}
      style={holdMs ? ({ '--xu-hold': `${holdMs}ms`, ...style } as CSSProperties) : style}
      onClick={(e) => {
        // While loading the button stays focusable and vivid (aria-busy) but ignores clicks, so nothing double-submits.
        if (loading) { e.preventDefault(); return; }
        // Hold to confirm: only the click fired by a completed hold gets through.
        if (holdMs && !allowClick.current) { e.preventDefault(); return; }
        allowClick.current = false;
        onClick?.(e);
      }}
      onPointerDown={(e) => { onPointerDown?.(e); if (e.button === 0) startHold(); }}
      onPointerUp={(e) => { onPointerUp?.(e); cancelHold(); }}
      onPointerCancel={(e) => { onPointerCancel?.(e); cancelHold(); }}
      onPointerLeave={(e) => { onPointerLeave?.(e); cancelHold(); if (magneticOn) lean(0, 0); }}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (!magneticOn || e.pointerType === 'touch' || !inner.current) return;
        const r = inner.current.getBoundingClientRect();
        const clamp = (n: number) => Math.max(-6, Math.min(6, n));
        lean(clamp((e.clientX - (r.left + r.width / 2)) * 0.18), clamp((e.clientY - (r.top + r.height / 2)) * 0.3));
      }}
      onKeyDown={(e) => { onKeyDown?.(e); if (holdMs && (e.key === ' ' || e.key === 'Enter') && !e.repeat) startHold(); }}
      onKeyUp={(e) => { onKeyUp?.(e); if (e.key === ' ' || e.key === 'Enter') cancelHold(); }}
      onBlur={(e) => { onBlur?.(e); cancelHold(); }}
      {...scopeAttrs(scope)}
      data-variant={variant}
      data-shape={shape}
      data-size={size}
      data-danger={danger || undefined}
      data-hold={holdMs ? (holding ? 'active' : '') : undefined}
      data-magnetic={magneticOn || undefined}
      data-success={success || undefined}
      disabled={disabled}
      aria-busy={loading || undefined}
      className={cx(base, iconOnly ? iconSizes[size] : sizes[size], fullWidth && 'xu:w-full', className)}
    >
      {/* Decorative layers for the futuristic shapes; regular buttons render no extra markup. */}
      {shape && <span className="xu-btn-fx" aria-hidden="true"><i /><i /></span>}
      {/* Hold-to-confirm and loading-progress fill: a layer scaled from the left, behind the content. */}
      {fill !== undefined && <span className="xu-btn-fill" aria-hidden="true"><i style={{ scale: `${fill} 1` }} /></span>}
      {/* Content stays in flow (invisible while loading) so the button never changes width. */}
      <span className={cx('xu:relative xu:inline-flex xu:items-center xu:gap-2', shape && 'xu-btn-label', (loading || success) && 'xu:invisible')}>
        {leadingIcon}
        {children}
        {trailingIcon}
      </span>
      {loading && (
        <span className="xu:absolute xu:inset-0 xu:inline-flex xu:items-center xu:justify-center">
          <span className="xu:inline-flex xu:items-center xu:text-base"><SpinnerGlyph variant={loadingVariant} size="sm" /></span>
          <span className="xu-sr-only">{pct !== undefined ? `${loadingLabel} ${Math.round(pct)}%` : loadingLabel}</span>
        </span>
      )}
      {success && !loading && (
        <span className="xu:absolute xu:inset-0 xu:inline-flex xu:items-center xu:justify-center" aria-hidden="true">
          <svg className="xu-btn-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
          </svg>
        </span>
      )}
      {success !== undefined && <span className="xu-sr-only" role="status">{success && !loading ? successLabel : ''}</span>}
      {holdMs > 0 && <span id={hintId} className="xu-sr-only">{holdLabel}</span>}
    </button>
  );
});
