import { type HTMLAttributes } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

/** The six loader animations. Also used by `Button` through its `loadingVariant` prop. */
export type SpinnerVariant = 'bars' | 'comet' | 'pulse' | 'dots' | 'orbit' | 'ring';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement>, ScopeProps {
  size?: 'sm' | 'md' | 'lg';
  /**
   * `bars` three leaning bars rise in sequence (default, echoes the button shape);
   * `comet` a ring with a fading tail and bright head; `pulse` a core with expanding rings;
   * `dots` three dots; `orbit` / `ring` classic rotating arcs.
   */
  variant?: SpinnerVariant;
  /** Announced to screen readers. */
  label?: string;
}
// The loaders are sized in `em`, so the text size sets the size.
const fontSizes = { sm: 'xu:text-base', md: 'xu:text-2xl', lg: 'xu:text-[2.5rem]' };
const svgSizes = { sm: 'xu:size-4', md: 'xu:size-6', lg: 'xu:size-10' };
const dotSizes = { sm: 'xu:size-1', md: 'xu:size-1.5', lg: 'xu:size-2.5' };

/**
 * The bare animated shape (decorative, no role or label). It paints in `currentColor` and is sized by the surrounding
 * font size, so `Spinner` and `Button` (loading) share one implementation. Not part of the public API.
 */
export function SpinnerGlyph({ variant = 'bars', size = 'sm' }: { variant?: SpinnerVariant; size?: 'sm' | 'md' | 'lg' }) {
  switch (variant) {
    case 'bars':
      return <span className="xu-bars" aria-hidden="true"><i /><i /><i /></span>;
    case 'comet':
      return <span className="xu-comet" aria-hidden="true" />;
    case 'pulse':
      return <span className="xu-pulse" aria-hidden="true"><i /></span>;
    case 'dots':
      return (
        <span className="xu:inline-flex xu:items-center xu:gap-1" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i} className={cx('xu-dot xu:rounded-full xu:bg-current', dotSizes[size])} style={{ animationDelay: `${i * 160}ms` }} />
          ))}
        </span>
      );
    default:
      return (
        <svg
          className={cx(svgSizes[size], variant === 'orbit' ? 'xu:motion-safe:animate-[spin_1.2s_cubic-bezier(0.5,0.1,0.5,0.9)_infinite]' : 'xu:motion-safe:animate-[spin_0.8s_linear_infinite]')}
          viewBox="0 0 24 24" fill="none" aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity={variant === 'orbit' ? 0.12 : 0.2} strokeWidth="3" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          {variant === 'orbit' && <circle cx="12" cy="3" r="1.6" fill="currentColor" />}
        </svg>
      );
  }
}

/** Indeterminate loader. Moves only when motion is allowed; otherwise a still or slowly fading shape (the label still says "loading"). */
export function Spinner(props: SpinnerProps) {
  const [scope, rest] = splitScope(props);
  const { size = 'md', variant = 'bars', label = 'Loading', className, ...native } = rest;
  return (
    <span role="status" {...native} {...scopeAttrs(scope)} className={cx('xu:inline-flex xu:items-center xu:text-accent', fontSizes[size], className)}>
      <SpinnerGlyph variant={variant} size={size} />
      <span className="xu-sr-only">{label}</span>
    </span>
  );
}
