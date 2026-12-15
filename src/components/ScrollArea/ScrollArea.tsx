import { forwardRef, useCallback, useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement>, ScopeProps {
  /** Required: names the region for screen readers, since it can take keyboard focus. */
  'aria-label': string;
  /** CSS max-height, e.g. "20rem" or "60vh". Omit to fill the parent's height. */
  maxHeight?: string;
  /** Scroll sideways instead of down. */
  horizontal?: boolean;
  /**
   * Scrollbar style. All three are the browser's own scrollbar (so wheel, touch, keyboard and screen readers behave natively), only restyled.
   * `thin` (default): slim accent-tinted bar. `rail`: wide, always visible, with a track groove and a rounded thumb (easiest to grab).
   * `overlay`: slim bar that fades in only while you hover, focus or scroll (least visual noise). Touch devices keep their own overlay bars.
   */
  scrollbar?: 'thin' | 'rail' | 'overlay';
  /** Stop scrolling from chaining to the page when this area hits its end (use for scrollers inside a scrolling page). */
  contain?: boolean;
}

/**
 * A scroll container with the themed scrollbar, keyboard access (it is focusable), and soft fades at the ends that
 * appear only while there is more to see in that direction.
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(props, ref) {
  const [scope, rest] = splitScope(props);
  const { maxHeight, horizontal, scrollbar = 'thin', contain, className, style, children, onScroll, ...native } = rest;
  const inner = useRef<HTMLDivElement | null>(null);
  const [edge, setEdge] = useState({ start: false, end: false });
  const idle = useRef<number | undefined>(undefined);

  const measure = useCallback(() => {
    const el = inner.current;
    if (!el) return;
    const pos = horizontal ? el.scrollLeft : el.scrollTop;
    const size = horizontal ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
    setEdge({ start: pos > 2, end: pos < size - 2 });
  }, [horizontal]);

  useEffect(() => {
    measure();
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    Array.from(el.children).forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, [measure]);

  // The overlay bar shows while scrolling: flag the element for a moment, with no React re-render.
  useEffect(() => () => window.clearTimeout(idle.current), []);
  const flagScrolling = () => {
    const el = inner.current;
    if (!el || scrollbar !== 'overlay') return;
    el.dataset.scrolling = 'true';
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => { delete el.dataset.scrolling; }, 900);
  };

  const dir = horizontal ? 'to right' : 'to bottom';
  const mask = `linear-gradient(${dir}, transparent 0, #000 ${edge.start ? '1.5rem' : '0'}, #000 calc(100% - ${edge.end ? '1.5rem' : '0px'}), transparent 100%)`;

  return (
    <div
      ref={(n) => { inner.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n; }}
      role="region"
      tabIndex={0}
      {...native}
      {...scopeAttrs(scope)}
      onScroll={(e) => { measure(); flagScrolling(); onScroll?.(e); }}
      data-scrollbar={scrollbar}
      className={cx('xu-scroll xu-focus xu:rounded-lg', horizontal ? 'xu:overflow-x-auto xu:overflow-y-hidden' : 'xu:overflow-y-auto xu:overflow-x-hidden', className)}
      style={{ maxHeight, WebkitMaskImage: mask, maskImage: mask, overscrollBehavior: contain ? 'contain' : undefined, ...style }}
    >
      {children}
    </div>
  );
});
