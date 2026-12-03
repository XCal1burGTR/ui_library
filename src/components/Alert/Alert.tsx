import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, ScopeProps {
  status?: 'info' | 'success' | 'warning' | 'danger';
  title?: ReactNode;
  /** Button(s) offering a way forward: Retry, Undo, Contact support. */
  action?: ReactNode;
  /** Shows a close button and calls this when clicked. */
  onDismiss?: () => void;
  dismissLabel?: string;
}

const styles = {
  info: 'xu:border-info/40 xu:bg-info/10 xu:[--xu-alert:var(--xu-info)]',
  success: 'xu:border-success/40 xu:bg-success/10 xu:[--xu-alert:var(--xu-success)]',
  warning: 'xu:border-warning/40 xu:bg-warning/10 xu:[--xu-alert:var(--xu-warning)]',
  danger: 'xu:border-danger/40 xu:bg-danger/10 xu:[--xu-alert:var(--xu-danger)]',
};
const paths = {
  info: 'M12 8h.01M11 12h1v4h1',
  success: 'm8 12 3 3 5-6',
  warning: 'M12 8v5m0 3h.01',
  danger: 'M9 9l6 6m0-6-6 6',
};

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(props, ref) {
  const [scope, rest] = splitScope(props);
  const { status = 'info', title, action, onDismiss, dismissLabel = 'Dismiss', className, children, ...native } = rest;
  return (
    <div
      ref={ref}
      // Errors interrupt; everything else is announced politely.
      role={status === 'danger' || status === 'warning' ? 'alert' : 'status'}
      {...native}
      {...scopeAttrs(scope)}
      className={cx('xu-enter xu:flex xu:items-start xu:gap-3 xu:rounded-xl xu:border xu:p-3 xu:sm:p-4 xu:text-fg xu:backdrop-blur-(--xu-s-blur)', styles[status], className)}
    >
      <svg className="xu:mt-0.5 xu:size-5 xu:shrink-0 xu:text-(--xu-alert)" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d={paths[status]} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="xu:min-w-0 xu:flex-1 xu:text-sm">
        {title && <p className="xu:m-0 xu:font-semibold">{title}</p>}
        {children && <div className={cx('xu:text-fg/90', title && 'xu:mt-0.5')}>{children}</div>}
        {action && <div className="xu:mt-3 xu:flex xu:flex-wrap xu:gap-2">{action}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel}
          className="xu-focus xu:-m-1 xu:inline-flex xu:size-8 xu:shrink-0 xu:items-center xu:justify-center xu:rounded-md xu:text-muted xu:hover:text-fg xu:pointer-coarse:size-11"
        >
          <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
});
