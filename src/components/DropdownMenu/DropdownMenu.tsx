import { cloneElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useClickOutside } from '../../hooks';
import { focusAfter } from '../../utils/focus';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { useOptionalTheme } from '../ThemeProvider/ThemeProvider';

export type MenuEntry =
  | { type?: 'item'; label: ReactNode; onSelect: () => void; icon?: ReactNode; danger?: boolean; disabled?: boolean; shortcut?: string }
  | { type: 'separator' };

export interface DropdownMenuProps extends ScopeProps {
  trigger: ReactElement<{ onClick?: (e: MouseEvent) => void; onKeyDown?: (e: KeyboardEvent) => void; 'aria-expanded'?: boolean; 'aria-controls'?: string; 'aria-haspopup'?: 'menu' }>;
  items: MenuEntry[];
  align?: 'start' | 'end';
  /** Accessible name for the menu. */
  label: string;
}

const GAP = 6;
const EDGE = 8;

/** Action menu (WAI-ARIA menu button): portalled so tables and overflow containers never clip it; ↓/↑/Home/End move, Enter or Space picks, Esc closes and returns focus. */
export function DropdownMenu(props: DropdownMenuProps) {
  const [scope, rest] = splitScope(props);
  const { trigger, items, align = 'start', label } = rest;
  const theme = useOptionalTheme();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [first, setFirst] = useState<'first' | 'last'>('first');
  const [pos, setPos] = useState<{ top: number; left: number; ox: number; up: boolean } | null>(null);
  const id = useId();

  const enabled = () => Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? []);
  const closeToTrigger = () => {
    setOpen(false);
    wrap.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus();
  };

  useClickOutside([wrap, menuRef], () => setOpen(false), open);

  const place = useCallback(() => {
    const anchor = wrap.current;
    const menu = menuRef.current;
    if (!anchor || !menu) return;
    const r = anchor.getBoundingClientRect();
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    const rawLeft = align === 'end' ? r.right - w : r.left;
    const left = Math.max(EDGE, Math.min(rawLeft, window.innerWidth - w - EDGE));
    const below = r.bottom + GAP;
    const above = r.top - GAP - h;
    const fitsBelow = below + h <= window.innerHeight - EDGE;
    const top = fitsBelow || above < EDGE ? below : above;
    // Origin-aware: the panel grows out of the trigger (its centre, on the side the panel opens from).
    const ox = Math.round(Math.max(0, Math.min(w, r.left + r.width / 2 - left)));
    const up = top < r.top;
    setPos((p) => (p && p.top === top && p.left === left && p.ox === ox && p.up === up ? p : { top, left, ox, up }));
  }, [align]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    place();
    const ro = new ResizeObserver(place);
    if (menuRef.current) ro.observe(menuRef.current);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, place]);

  useEffect(() => {
    if (!open || !pos) return;
    const list = enabled();
    (first === 'last' ? list[list.length - 1] : list[0])?.focus();
  }, [open, first, pos]);

  const onMenuKey = (e: KeyboardEvent) => {
    const list = enabled();
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    const move = (n: number) => { e.preventDefault(); list[(n + list.length) % list.length]?.focus(); };
    switch (e.key) {
      case 'ArrowDown': move(i + 1); break;
      case 'ArrowUp': move(i - 1); break;
      case 'Home': move(0); break;
      case 'End': move(list.length - 1); break;
      case 'Escape': e.preventDefault(); closeToTrigger(); break;
      case 'Tab':
        // The menu is portalled: hand focus back next to the trigger instead of the end of the page.
        e.preventDefault();
        if (e.shiftKey) closeToTrigger();
        else { if (wrap.current) focusAfter(wrap.current, menuRef.current, wrap.current.querySelector<HTMLElement>('[aria-haspopup]')); setOpen(false); }
        break;
    }
  };

  // Inside a modal <dialog>, portal into the dialog (top layer) instead of document.body.
  const host = open && typeof document !== 'undefined' ? (wrap.current?.closest('dialog') ?? document.body) : null;
  const menuStyle: CSSProperties = { position: 'fixed', top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? 'visible' : 'hidden', transformOrigin: pos ? `${pos.ox}px ${pos.up ? '100%' : '0'}` : undefined };

  return (
    <span ref={wrap} {...scopeAttrs(scope)} className="xu:relative xu:inline-flex">
      {cloneElement(trigger, {
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': open ? id : undefined,
        onClick: (e: MouseEvent) => { trigger.props.onClick?.(e); setFirst('first'); setOpen((o) => !o); },
        onKeyDown: (e: KeyboardEvent) => {
          trigger.props.onKeyDown?.(e);
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setFirst(e.key === 'ArrowUp' ? 'last' : 'first'); setOpen(true); }
        },
      })}
      {host &&
        createPortal(
          <div
            className="xu-root"
            style={{ display: 'contents' }}
            {...scopeAttrs({ mode: scope.mode ?? theme?.mode, accent: scope.accent ?? theme?.accent, glass: scope.glass ?? theme?.glass })}
          >
            <div
              ref={menuRef}
              id={id}
              role="menu"
              data-xu-popup=""
              data-side={pos?.up ? 'top' : 'bottom'}
              aria-label={label}
              onKeyDown={onMenuKey}
              style={menuStyle}
              className="xu-surface xu-pop xu-scroll xu:z-[100] xu:min-w-48 xu:max-w-[calc(100vw-1rem)] xu:max-h-[calc(100dvh-1rem)] xu:overflow-y-auto xu:rounded-xl xu:p-1 xu:shadow-xu-lg"
            >
              {items.map((it, i) =>
                it.type === 'separator' ? (
                  <div key={i} role="separator" className="xu:my-1 xu:h-px xu:bg-line" />
                ) : (
                  <button
                    key={i}
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    disabled={it.disabled}
                    onClick={() => { it.onSelect(); closeToTrigger(); }}
                    className={cx(
                      'xu-focus xu:flex xu:min-h-10 xu:w-full xu:cursor-pointer xu:items-center xu:gap-3 xu:rounded-lg xu:px-3 xu:text-left xu:text-sm xu:pointer-coarse:min-h-12',
                      'xu:disabled:cursor-not-allowed xu:disabled:opacity-50 xu:focus:bg-accent-soft xu:hover:bg-accent-soft',
                      it.danger ? 'xu:text-danger' : 'xu:text-fg',
                    )}
                  >
                    {it.icon && <span className="xu:inline-flex xu:size-4 xu:items-center xu:justify-center" aria-hidden="true">{it.icon}</span>}
                    <span className="xu:flex-1">{it.label}</span>
                    {it.shortcut && <kbd className="xu:text-xs xu:text-muted">{it.shortcut}</kbd>}
                  </button>
                ),
              )}
            </div>
          </div>,
          host,
        )}
    </span>
  );
}
