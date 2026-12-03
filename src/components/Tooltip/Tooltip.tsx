import { cloneElement, useEffect, useId, useState, type ReactElement, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface TooltipProps extends ScopeProps {
  /** Short supplementary text. Never put essential info here: touch users can't hover. */
  content: ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  /** ms hover delay before showing (focus shows instantly). Default 300. */
  delay?: number;
  /** A single element that can receive focus (button, link, input). */
  children: ReactElement<{ 'aria-describedby'?: string }>;
}

const place = {
  top: 'xu:bottom-full xu:left-1/2 xu:mb-2 xu:-translate-x-1/2',
  bottom: 'xu:top-full xu:left-1/2 xu:mt-2 xu:-translate-x-1/2',
  left: 'xu:right-full xu:top-1/2 xu:mr-2 xu:-translate-y-1/2',
  right: 'xu:left-full xu:top-1/2 xu:ml-2 xu:-translate-y-1/2',
};

export function Tooltip(props: TooltipProps) {
  const [scope, rest] = splitScope(props);
  const { content, side = 'top', delay = 300, children } = rest;
  const id = useId();
  const [open, setOpen] = useState(false);
  const [timer, setTimer] = useState<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer), [timer]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); // WCAG 1.4.13: dismissable
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const show = (wait: number) => {
    clearTimeout(timer);
    setTimer(setTimeout(() => setOpen(true), wait));
  };
  const hide = () => {
    clearTimeout(timer);
    setOpen(false);
  };

  return (
    <span
      {...scopeAttrs(scope)}
      className="xu:relative xu:inline-flex"
      onMouseEnter={() => show(delay)}
      onMouseLeave={hide}
      onFocus={() => show(0)}
      onBlur={hide}
    >
      {cloneElement(children, { 'aria-describedby': id })}
      {/* Stays in the DOM so aria-describedby always resolves; only visibility changes. */}
      <span
        id={id}
        role="tooltip"
        className={cx(
          'xu-surface xu:pointer-events-none xu:absolute xu:z-50 xu:w-max xu:max-w-64 xu:rounded-md xu:px-2.5 xu:py-1.5 xu:text-xs xu:font-medium xu:text-fg xu:shadow-xu-md',
          place[side],
          open ? 'xu:visible xu:opacity-100' : 'xu:invisible xu:opacity-0',
          'xu:transition-[opacity,transform] xu:duration-150 xu:motion-reduce:transition-none', open ? 'xu:scale-100' : 'xu:scale-95',
        )}
      >
        {content}
      </span>
    </span>
  );
}
