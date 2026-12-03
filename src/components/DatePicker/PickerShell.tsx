import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useClickOutside, useEscapeKey, useIsMobile } from '../../hooks';
import { cx, scopeAttrs, type ScopeProps } from '../../utils/scope';
import { Modal } from '../Dialog/Modal';
import { StatusIcon, fieldBase, fieldBorder, fieldSizes } from '../Input/Input';
import { useOptionalTheme } from '../ThemeProvider/ThemeProvider';

export interface PickerShellProps extends ScopeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Text shown in the field, or null to show the placeholder. */
  display: ReactNode | null;
  placeholder: string;
  icon?: 'calendar' | 'clock' | 'chevron';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  /** Accessible name of the popup. */
  label: string;
  /** Props from useFieldProps (id, aria-*, required, disabled). */
  fieldAttrs: Record<string, unknown>;
  invalid: boolean;
  success: boolean;
  /** Form field name + submitted value. */
  name?: string;
  nameValue?: string;
  /** Rendered once at the bottom of the popup (Done / Clear buttons). */
  footer?: ReactNode;
  children: ReactNode;
}

const icons = {
  calendar: <><rect x="3" y="4.5" width="14" height="12" rx="2" /><path d="M3 8h14M7 3v3M13 3v3" strokeLinecap="round" /></>,
  clock: <><circle cx="10" cy="10" r="7" /><path d="M10 6v4l2.5 1.5" strokeLinecap="round" strokeLinejoin="round" /></>,
  chevron: <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />,
};

/** Calls `onValidityChange` with the current rule-violation message (or null) whenever it changes. */
export function useReportValidity(error: string | null, cb?: (error: string | null) => void) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => { ref.current?.(error); }, [error]);
}

const GAP = 6;
const EDGE = 8;

/**
 * Trigger button + popup used by every date/time picker.
 * Tablets and desktops get a popover; phones get a bottom sheet. The popover is rendered in a portal
 * (so cards, tables and overflow:hidden parents can never clip it or paint over it), positioned under
 * the field, kept inside the screen, and flipped above the field when there is no room below.
 * Esc and outside click close it and focus returns to the field.
 */
export function PickerShell(props: PickerShellProps) {
  const { open, onOpenChange, display, placeholder, icon = 'calendar', size = 'md', className, label, fieldAttrs, invalid, success, name, nameValue, footer, children, mode, accent, glass } = props;
  const isMobile = useIsMobile();
  const theme = useOptionalTheme();
  const wrapRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popId = useId();
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const close = () => {
    onOpenChange(false);
    triggerRef.current?.focus();
  };
  useClickOutside([wrapRef, popRef], () => onOpenChange(false), open && !isMobile);
  useEscapeKey(close, open && !isMobile);

  const place = useCallback(() => {
    const trigger = triggerRef.current;
    const pop = popRef.current;
    if (!trigger || !pop) return;
    const r = trigger.getBoundingClientRect();
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;
    const left = Math.max(EDGE, Math.min(r.left, window.innerWidth - w - EDGE));
    const below = r.bottom + GAP;
    const above = r.top - GAP - h;
    const fitsBelow = below + h <= window.innerHeight - EDGE;
    // Prefer below; flip above only when it fits there; otherwise stay below and let the page scroll.
    const top = fitsBelow || above < EDGE ? below : above;
    setPos((p) => (p && p.top === top && p.left === left ? p : { top, left }));
  }, []);

  useLayoutEffect(() => {
    if (!open || isMobile) {
      setPos(null);
      return;
    }
    place();
    const ro = new ResizeObserver(place); // calendar grows/shrinks (5 vs 6 weeks, presets…)
    if (popRef.current) ro.observe(popRef.current);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, isMobile, place]);

  const body = (
    <>
      {children}
      {footer && <div className="xu:mt-3 xu:flex xu:flex-wrap xu:items-center xu:justify-end xu:gap-2 xu:border-t xu:border-line xu:pt-3">{footer}</div>}
    </>
  );

  // Inside a modal <dialog> the popup must live in the dialog (the browser's top layer), not <body>.
  const host = open && !isMobile ? (triggerRef.current?.closest('dialog') ?? document.body) : null;
  const popStyle: CSSProperties = { position: 'fixed', top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? 'visible' : 'hidden' };

  return (
    <div ref={wrapRef} {...scopeAttrs({ mode, accent, glass })} className={cx('xu:relative xu:w-full', className)}>
      <button
        ref={triggerRef}
        type="button"
        {...fieldAttrs}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popId : undefined}
        onClick={() => onOpenChange(!open)}
        className={cx(fieldBase, fieldBorder(invalid, success), fieldSizes[size], 'xu:flex xu:cursor-pointer xu:items-center xu:justify-between xu:gap-2 xu:text-left')}
      >
        <span className={cx('xu:truncate', display === null && 'xu:text-muted')}>{display ?? placeholder}</span>
        <span className="xu:flex xu:shrink-0 xu:items-center xu:gap-2 xu:text-muted">
          <StatusIcon invalid={invalid} success={success} />
          <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{icons[icon]}</svg>
        </span>
      </button>
      {name && <input type="hidden" name={name} value={nameValue ?? ''} />}

      {isMobile ? (
        <Modal open={open} onOpenChange={onOpenChange} aria-label={label} className="xu-dialog" panelClassName="xu:rounded-t-2xl xu:p-4">
          <div id={popId} className="xu:flex xu:flex-col xu:items-center">
            <div className="xu:w-full">{body}</div>
          </div>
        </Modal>
      ) : (
        host &&
        createPortal(
          <div
            className="xu-root"
            style={{ display: 'contents' }}
            {...scopeAttrs({ mode: mode ?? theme?.mode, accent: accent ?? theme?.accent, glass: glass ?? theme?.glass })}
          >
            <div
              ref={popRef}
              id={popId}
              role="dialog"
              aria-label={label}
              style={popStyle}
              className="xu-surface xu-pop xu:z-[100] xu:w-max xu:max-w-[calc(100vw-1rem)] xu:max-h-[calc(100dvh-1rem)] xu:overflow-y-auto xu:rounded-2xl xu:p-3 xu:text-fg xu:shadow-xu-lg"
            >
              {body}
            </div>
          </div>,
          host,
        )
      )}
    </div>
  );
}
