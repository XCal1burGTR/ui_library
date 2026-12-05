import { useEffect, useId, type HTMLAttributes, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface SectionCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, ScopeProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** "3 of 7 required". Turns into a check when done === total. */
  progress?: { done: number; total: number; label?: string };
  /** Error message (or `true`). Opens the card and keeps it open until the error is cleared. */
  error?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Always open, no toggle button. */
  collapsible?: boolean;
  /** Buttons in the header, next to the toggle. */
  actions?: ReactNode;
  children?: ReactNode;
}

/** A form section as a card: icon, title, "3 of 7 required" and an error state that opens it. */
export function SectionCard(props: SectionCardProps) {
  const [scope, rest] = splitScope(props);
  const { title, description, icon, progress, error, open, defaultOpen = true, onOpenChange, collapsible = true, actions, className, children, ...native } = rest;
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const id = useId();
  const hasError = Boolean(error);
  const expanded = !collapsible || isOpen || hasError;
  // An error appearing while closed opens the card (and tells the owner, in controlled mode).
  useEffect(() => { if (hasError && !isOpen) setOpen(true); }, [hasError]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = progress ? progress.done >= progress.total : false;
  const head = (
    <>
      {icon && <span aria-hidden="true" className={cx('xu:flex xu:size-9 xu:shrink-0 xu:items-center xu:justify-center xu:rounded-xl', hasError ? 'xu:bg-danger/10 xu:text-danger' : 'xu:bg-accent-soft xu:text-accent')}>{icon}</span>}
      <span className="xu:min-w-0 xu:flex-1 xu:text-left">
        <span className="xu:block xu:truncate xu:text-base xu:font-semibold xu:text-fg">{title}</span>
        {description && <span className="xu:block xu:text-xs xu:text-muted">{description}</span>}
      </span>
      {progress && (
        <span
          className={cx('xu:shrink-0 xu:rounded-full xu:px-2.5 xu:py-0.5 xu:text-xs xu:font-medium xu:tabular-nums', done ? 'xu:bg-success/10 xu:text-success' : 'xu:bg-field xu:text-muted')}
        >
          {done ? <><span aria-hidden="true">✓ </span>{progress.label ?? 'Complete'}</> : `${progress.done} of ${progress.total} ${progress.label ?? 'required'}`}
        </span>
      )}
    </>
  );

  return (
    <section
      {...native}
      {...scopeAttrs(scope)}
      aria-labelledby={`${id}-h`}
      className={cx('xu-surface xu:rounded-2xl xu:border xu:text-fg xu:transition-colors', hasError ? 'xu:border-danger' : 'xu:border-line', className)}
    >
      <div className="xu:flex xu:items-center xu:gap-2 xu:p-3 xu:sm:px-5">
        <h3 id={`${id}-h`} className="xu:m-0 xu:min-w-0 xu:flex-1">
          {collapsible ? (
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={`${id}-p`}
              aria-disabled={hasError || undefined}
              onClick={() => { if (!hasError) setOpen(!isOpen); }}
              className="xu-focus xu:flex xu:min-h-11 xu:w-full xu:items-center xu:gap-3 xu:rounded-xl xu:p-1 xu:font-[inherit] xu:hover:bg-accent-soft/50"
            >
              {head}
              <svg className={cx('xu:size-4 xu:shrink-0 xu:text-muted xu:transition-transform xu:duration-200 xu:motion-reduce:transition-none', expanded && 'xu:rotate-180')} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
            </button>
          ) : (
            <span className="xu:flex xu:min-h-11 xu:items-center xu:gap-3 xu:p-1">{head}</span>
          )}
        </h3>
        {actions && <div className="xu:flex xu:shrink-0 xu:items-center xu:gap-1">{actions}</div>}
      </div>
      {hasError && typeof error !== 'boolean' && <p role="alert" className="xu:m-0 xu:px-4 xu:pb-2 xu:text-sm xu:text-danger xu:sm:px-6">{error}</p>}
      <div className="xu-collapse" data-open={expanded}>
        <div>
          <div id={`${id}-p`} inert={!expanded} className="xu:border-t xu:border-line xu:p-4 xu:sm:p-6">{children}</div>
        </div>
      </div>
    </section>
  );
}
