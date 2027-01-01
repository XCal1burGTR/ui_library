import { useEffect, useRef, type DialogHTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface ModalProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'title'>, ScopeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Close on backdrop click and Escape. Set false for must-answer prompts. Default true. */
  dismissible?: boolean;
  /** Extra classes for the visible panel (the dialog element itself is just a positioning shell). */
  panelClassName?: string;
  children: ReactNode;
}

/**
 * Shared engine for Dialog and Drawer, built on the native <dialog> element:
 * the browser provides the focus trap, makes the page behind inert, handles Escape,
 * and restores focus to the trigger on close, so none of that can drift out of date.
 */
export function Modal(props: ModalProps) {
  const [scope, rest] = splitScope(props);
  const { open, onOpenChange, dismissible = true, panelClassName, className, children, onCancel, onClick, ...native } = rest;
  const ref = useRef<HTMLDialogElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      {...native}
      {...scopeAttrs(scope)}
      className={cx('xu-modal xu-root', className)}
      onCancel={(e) => {
        onCancel?.(e);
        // Stop the browser closing it itself so React stays the single source of truth.
        e.preventDefault();
        if (dismissible) onOpenChange(false);
      }}
      onClose={() => {
        if (!open) return;
        // The browser can close a modal without a cancel event (e.g. a second Escape in a row). Ask the owner, then put
        // the dialog back if it is still meant to be open (not dismissible, or the owner kept it open), so React and
        // the DOM never disagree.
        if (dismissible) onOpenChange(false);
        requestAnimationFrame(() => {
          const el = ref.current;
          if (el && openRef.current && !el.open && el.isConnected) el.showModal();
        });
      }}
      onClick={(e) => {
        onClick?.(e);
        // A click on the <dialog> element itself (not its panel) is a click on the backdrop.
        if (dismissible && e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      {/* Content only mounts while open: no hidden tab stops, no wasted work. */}
      {open && <div className={cx('xu-modal-panel xu-surface xu:text-fg xu:shadow-xu-lg', panelClassName)}>{children}</div>}
    </dialog>
  );
}
