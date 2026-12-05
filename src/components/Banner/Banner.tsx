import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface BannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, ScopeProps {
  /** Visual tone. Default `info`. */
  status?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  title?: ReactNode;
  icon?: ReactNode;
  /** Call-to-action control(s) placed at the end of the banner. */
  action?: ReactNode;
  /** Pin the banner to the top of the viewport. */
  sticky?: boolean;
  /** Shows a dismiss button and invokes this callback on click. */
  onDismiss?: () => void;
  dismissLabel?: string;
}

const tones = {
  neutral: 'xu:border-(--xu-s-border) xu:bg-surface-2/90 xu:[--xu-ban:var(--xu-muted)]',
  info: 'xu:border-info/35 xu:bg-info/12 xu:[--xu-ban:var(--xu-info)]',
  success: 'xu:border-success/35 xu:bg-success/12 xu:[--xu-ban:var(--xu-success)]',
  warning: 'xu:border-warning/35 xu:bg-warning/12 xu:[--xu-ban:var(--xu-warning)]',
  danger: 'xu:border-danger/35 xu:bg-danger/12 xu:[--xu-ban:var(--xu-danger)]',
};
const paths = {
  neutral: 'M12 8h.01M11 12h1v4h1',
  info: 'M12 8h.01M11 12h1v4h1',
  success: 'm8 12 3 3 5-6',
  warning: 'M12 8v5m0 3h.01',
  danger: 'M9 9l6 6m0-6-6 6',
};

/** Full-width persistent announcement or status strip (maintenance, offline mode, read-only warning). */
export const Banner = forwardRef<HTMLDivElement, BannerProps>(function Banner(props, ref) {
  const [scope, rest] = splitScope(props);
  const { status = 'info', title, icon, action, sticky, onDismiss, dismissLabel = 'Dismiss banner', className, children, ...native } = rest;
  return (
    <div
      ref={ref}
      role={status === 'danger' || status === 'warning' ? 'alert' : status === 'neutral' ? 'region' : 'status'}
      {...native}
      {...scopeAttrs(scope)}
      className={cx(
        'xu:w-full xu:border-b xu:text-fg xu:backdrop-blur-(--xu-s-blur)',
        sticky && 'xu:sticky xu:top-0 xu:z-30',
        tones[status],
        className,
      )}
    >
      <div className="xu:mx-auto xu:flex xu:w-full xu:max-w-7xl xu:flex-wrap xu:items-center xu:gap-x-3 xu:gap-y-2 xu:px-4 xu:py-2.5 xu:sm:px-6 xu:lg:px-8">
        <span className="xu:inline-flex xu:shrink-0 xu:items-center xu:text-(--xu-ban)" aria-hidden="true">
          {icon ?? (
            <svg className="xu:size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d={paths[status]} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        <div className="xu:min-w-0 xu:flex-1 xu:text-sm">
          {title && <span className="xu:font-semibold">{title}</span>}
          {title && children && <span className="xu:mx-1.5 xu:text-muted" aria-hidden="true">·</span>}
          {children && <span className="xu:text-fg/90">{children}</span>}
        </div>
        {(action || onDismiss) && (
          <div className="xu:ml-auto xu:flex xu:items-center xu:gap-2">
            {action}
            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                aria-label={dismissLabel}
                className="xu-focus xu:inline-flex xu:size-8 xu:shrink-0 xu:items-center xu:justify-center xu:rounded-full xu:text-muted xu:transition-colors xu:hover:bg-surface/60 xu:hover:text-fg xu:pointer-coarse:size-11"
              >
                <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
