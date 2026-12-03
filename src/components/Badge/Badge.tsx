import { forwardRef, type HTMLAttributes } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, ScopeProps {
  variant?: 'soft' | 'solid' | 'outline';
  /** Semantic colour instead of the accent. */
  status?: 'info' | 'success' | 'warning' | 'danger';
  /** Leading status dot. Colour is never the only signal: keep the text meaningful. */
  dot?: boolean;
}

const accentStyles = {
  soft: 'xu:bg-accent-soft xu:text-accent',
  solid: 'xu:bg-accent-solid xu:text-accent-solid-fg',
  outline: 'xu:border xu:border-accent xu:text-accent',
};
const statusStyles = {
  info: { soft: 'xu:bg-info/15 xu:text-info', solid: 'xu:bg-info-solid xu:text-info-fg', outline: 'xu:border xu:border-info xu:text-info' },
  success: { soft: 'xu:bg-success/15 xu:text-success', solid: 'xu:bg-success-solid xu:text-success-fg', outline: 'xu:border xu:border-success xu:text-success' },
  warning: { soft: 'xu:bg-warning/15 xu:text-warning', solid: 'xu:bg-warning-solid xu:text-warning-fg', outline: 'xu:border xu:border-warning xu:text-warning' },
  danger: { soft: 'xu:bg-danger/15 xu:text-danger', solid: 'xu:bg-danger-solid xu:text-danger-fg', outline: 'xu:border xu:border-danger xu:text-danger' },
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(props, ref) {
  const [scope, rest] = splitScope(props);
  const { variant = 'soft', status, dot, className, children, ...native } = rest;
  return (
    <span
      ref={ref}
      {...native}
      {...scopeAttrs(scope)}
      className={cx(
        'xu:inline-flex xu:items-center xu:gap-1.5 xu:rounded-full xu:px-2.5 xu:py-0.5 xu:text-xs xu:font-medium xu:whitespace-nowrap',
        status ? statusStyles[status][variant] : accentStyles[variant],
        className,
      )}
    >
      {dot && <span className="xu:size-1.5 xu:rounded-full xu:bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
});
