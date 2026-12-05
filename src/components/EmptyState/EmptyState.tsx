import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, ScopeProps {
  /** Use one of the presets, or pass your own `icon`. */
  kind?: 'empty' | 'no-results' | 'error' | 'offline' | 'denied' | 'session-expired';
  icon?: ReactNode;
  title: ReactNode;
  /** Say what will appear here, or what went wrong and how to fix it. */
  description?: ReactNode;
  /** The first useful thing to do: Create, Retry, Clear filters, Request access… */
  action?: ReactNode;
  /** A quieter second option, e.g. "Learn more". */
  secondaryAction?: ReactNode;
  /** `compact` for inside cards and table bodies. */
  compact?: boolean;
}

const icons: Record<NonNullable<EmptyStateProps['kind']>, ReactNode> = {
  empty: <path d="M3 7h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 0 2-3h14l2 3M9 12h6" />,
  'no-results': <><circle cx="11" cy="11" r="6" /><path d="m20 20-4.2-4.2M9 11h4" /></>,
  error: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6m0 3h.01" /></>,
  offline: <path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 20h.01M3 3l18 18" />,
  denied: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  'session-expired': <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};

/** For first use, nothing found, failures, offline and permission-denied. Always offer a way forward. */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(props, ref) {
  const [scope, rest] = splitScope(props);
  const { kind = 'empty', icon, title, description, action, secondaryAction, compact, className, ...native } = rest;
  return (
    <div
      ref={ref}
      {...native}
      {...scopeAttrs(scope)}
      className={cx('xu-enter xu:flex xu:flex-col xu:items-center xu:text-center xu:text-fg', compact ? 'xu:gap-2 xu:p-6' : 'xu:gap-3 xu:px-4 xu:py-12 xu:sm:py-16', className)}
    >
      <span className={cx('xu:inline-flex xu:items-center xu:justify-center xu:rounded-full xu:bg-accent-soft xu:text-accent', compact ? 'xu:size-10' : 'xu:size-14', kind === 'error' && 'xu:!bg-danger/15 xu:!text-danger')}>
        {icon ?? (
          <svg className={compact ? 'xu:size-5' : 'xu:size-7'} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {icons[kind]}
          </svg>
        )}
      </span>
      <h3 className="xu:m-0 xu:text-base xu:font-semibold xu:sm:text-lg">{title}</h3>
      {description && <p className="xu:m-0 xu:max-w-md xu:text-sm xu:text-muted">{description}</p>}
      {(action || secondaryAction) && (
        <div className="xu:mt-2 xu:flex xu:w-full xu:max-w-xs xu:flex-col xu:gap-2 xu:sm:w-auto xu:sm:max-w-none xu:sm:flex-row">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
});
