import { cloneElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useClickOutside, useControllableState, useEscapeKey } from '../../hooks';
import { bridgeTab, focusAfter, focusFirstIn } from '../../utils/focus';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { useOptionalTheme } from '../ThemeProvider/ThemeProvider';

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

const GAP = 8;
const EDGE = 8;

/** Click-to-open panel for rich content (filters, share, details). Portalled so tables and cards never clip it; Esc and outside click close it. */
export function Popover(props: PopoverProps) {
  const [scope, rest] = splitScope(props);
  const { trigger, children, open, defaultOpen = false, onOpenChange, side = 'bottom', align = 'start', label, className } = rest;
  const theme = useOptionalTheme();
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const wrap = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; ox: number; up: boolean } | null>(null);
  const id = useId();

  const triggerEl = () => wrap.current?.querySelector<HTMLElement>('[aria-haspopup]') ?? null;
  useClickOutside([wrap, popRef], () => setOpen(false), isOpen);
  useEscapeKey(() => {
    setOpen(false);
    triggerEl()?.focus();
  }, isOpen);

  const place = useCallback(() => {
    const anchor = wrap.current;
    const pop = popRef.current;
    if (!anchor || !pop) return;
    const r = anchor.getBoundingClientRect();
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;
    const rawLeft = align === 'end' ? r.right - w : r.left;
    const left = Math.max(EDGE, Math.min(rawLeft, window.innerWidth - w - EDGE));
    const below = r.bottom + GAP;
    const above = r.top - GAP - h;
    const fitsBelow = below + h <= window.innerHeight - EDGE;
    const fitsAbove = above >= EDGE;
    const top = side === 'top'
      ? (fitsAbove || !fitsBelow ? above : below)
      : (fitsBelow || !fitsAbove ? below : above);
    // Origin-aware: the panel grows out of the trigger (its centre, on the side the panel opens from).
    const ox = Math.round(Math.max(0, Math.min(w, r.left + r.width / 2 - left)));
    const up = top < r.top;
    setPos((p) => (p && p.top === top && p.left === left && p.ox === ox && p.up === up ? p : { top, left, ox, up }));
  }, [side, align]);

  useLayoutEffect(() => {
    if (!isOpen) {
      setPos(null);
      return;
    }
    place();
    const ro = new ResizeObserver(place);
    if (popRef.current) ro.observe(popRef.current);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [isOpen, place]);

  // Move keyboard focus into the panel once it is placed (it is portalled, so the Tab order would never reach it).
  const movedIn = useRef(false);
  useEffect(() => {
    if (!isOpen) { movedIn.current = false; return; }
    if (!pos || movedIn.current) return;
    movedIn.current = true;
    if (!popRef.current?.contains(document.activeElement)) focusFirstIn(popRef.current);
  }, [isOpen, pos]);

  const host = isOpen && typeof document !== 'undefined' ? (wrap.current?.closest('dialog') ?? document.body) : null;
  const popStyle: CSSProperties = { position: 'fixed', top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? 'visible' : 'hidden', transformOrigin: pos ? `${pos.ox}px ${pos.up ? '100%' : '0'}` : undefined };

  return (
    <span ref={wrap} {...scopeAttrs(scope)} className="xu:relative xu:inline-flex">
      {cloneElement(trigger, {
        'aria-haspopup': 'dialog',
        'aria-expanded': isOpen,
        'aria-controls': isOpen ? id : undefined,
        onClick: (e: MouseEvent) => { trigger.props.onClick?.(e); setOpen(!isOpen); },
      })}
      {host &&
        createPortal(
          <div
            className="xu-root"
            style={{ display: 'contents' }}
            {...scopeAttrs({ mode: scope.mode ?? theme?.mode, accent: scope.accent ?? theme?.accent, glass: scope.glass ?? theme?.glass })}
          >
            <div
              ref={popRef}
              id={id}
              role="dialog"
              data-xu-popup=""
              data-side={pos?.up ? 'top' : 'bottom'}
              aria-label={label}
              tabIndex={-1}
              onKeyDown={(e) => bridgeTab(
                e, popRef.current,
                () => { setOpen(false); triggerEl()?.focus(); },
                () => { if (wrap.current) focusAfter(wrap.current, popRef.current, triggerEl()); setOpen(false); },
              )}
              style={popStyle}
              className={cx(
                'xu-surface xu-pop xu-scroll xu:z-[100] xu:w-max xu:max-w-[min(22rem,calc(100vw-1rem))] xu:max-h-[calc(100dvh-1rem)] xu:overflow-y-auto xu:rounded-xl xu:p-4 xu:text-sm xu:text-fg xu:shadow-xu-lg',
                className,
              )}
            >
              {children}
            </div>
          </div>,
          host,
        )}
    </span>
  );
}
