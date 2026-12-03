import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface CollapsibleProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, ScopeProps {
  /** The always-visible button text. Keep it the same when open and closed; `aria-expanded` says the state. */
  trigger: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** One show / hide section with a smooth height animation. Hidden content is inert, so it can't be tabbed into. */
export function Collapsible(props: CollapsibleProps) {
  const [scope, rest] = splitScope(props);
  const { trigger, open, defaultOpen = false, onOpenChange, className, children, ...native } = rest;
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const id = useId();
  return (
    <div {...native} {...scopeAttrs(scope)} className={cx('xu:text-fg', className)}>
      <button
        type="button"
        id={`${id}-t`}
        aria-expanded={isOpen}
        aria-controls={`${id}-p`}
        onClick={() => setOpen(!isOpen)}
        className="xu-focus xu:group xu:inline-flex xu:min-h-9 xu:items-center xu:gap-2 xu:rounded-lg xu:px-1 xu:text-sm xu:font-medium xu:text-accent xu:hover:underline xu:underline-offset-4 xu:pointer-coarse:min-h-11"
      >
        {trigger}
        <svg className={cx('xu:size-4 xu:transition-transform xu:duration-200', isOpen && 'xu:rotate-180')} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m5 7.5 5 5 5-5" />
        </svg>
      </button>
      <div className="xu-collapse" data-open={isOpen}>
        <div>
          <div id={`${id}-p`} role="region" aria-labelledby={`${id}-t`} inert={!isOpen} className="xu:pt-2 xu:text-sm">{children}</div>
        </div>
      </div>
    </div>
  );
}
