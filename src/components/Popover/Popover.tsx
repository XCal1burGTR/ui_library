import { cloneElement, useId, useRef, type MouseEvent, type ReactElement, type ReactNode } from 'react';
import { useClickOutside, useControllableState, useEscapeKey } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface PopoverProps extends ScopeProps {
  /** The element that opens it (a Button). It receives aria-expanded / aria-controls / onClick. */
  trigger: ReactElement<{ onClick?: (e: MouseEvent) => void; 'aria-expanded'?: boolean; 'aria-controls'?: string; 'aria-haspopup'?: 'dialog' }>;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: 'bottom' | 'top';
  align?: 'start' | 'end';
  /** Accessible name for the panel. */
  label: string;
  className?: string;
}

/** Click-to-open panel for rich content (filters, share, details). Esc and outside click close it. */
export function Popover(props: PopoverProps) {
  const [scope, rest] = splitScope(props);
  const { trigger, children, open, defaultOpen = false, onOpenChange, side = 'bottom', align = 'start', label, className } = rest;
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const wrap = useRef<HTMLSpanElement>(null);
  const id = useId();

  useClickOutside([wrap], () => setOpen(false), isOpen);
  useEscapeKey(() => {
    setOpen(false);
    wrap.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus();
  }, isOpen);

  return (
    <span ref={wrap} {...scopeAttrs(scope)} className="xu:relative xu:inline-flex">
      {cloneElement(trigger, {
        'aria-haspopup': 'dialog',
        'aria-expanded': isOpen,
        'aria-controls': isOpen ? id : undefined,
        onClick: (e: MouseEvent) => { trigger.props.onClick?.(e); setOpen(!isOpen); },
      })}
      {isOpen && (
        <div
          id={id}
          role="dialog"
          aria-label={label}
          className={cx(
            'xu-surface xu-pop xu-scroll xu:absolute xu:z-50 xu:w-max xu:max-w-[min(22rem,calc(100vw-2rem))] xu:rounded-xl xu:p-4 xu:text-sm xu:text-fg xu:shadow-xu-lg',
            side === 'bottom' ? 'xu:top-full xu:mt-2' : 'xu:bottom-full xu:mb-2',
            align === 'start' ? 'xu:left-0' : 'xu:right-0',
            className,
          )}
        >
          {children}
        </div>
      )}
    </span>
  );
}
