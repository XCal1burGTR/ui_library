import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useOptionalTheme } from '../components/ThemeProvider/ThemeProvider';
import { cx, scopeAttrs, type ScopeProps } from './scope';

const GAP = 4;
const EDGE = 8;

export interface AnchoredPopupProps extends ScopeProps {
  anchorRef: RefObject<HTMLElement | null>;
  /** Forwarded so the owner can query inside the popup (scrollIntoView, focus). */
  popupRef?: RefObject<HTMLDivElement | null>;
  /** Same width as the anchor (selects) or as wide as the content (menus, header pickers). */
  matchWidth?: boolean;
  minWidth?: number | string;
  /** Which edge of the anchor the popup lines up with. */
  align?: 'start' | 'end';
  className?: string;
  children: ReactNode;
}

/**
 * A dropdown panel that can never be clipped or cause scrolling: rendered in a portal, positioned with `fixed`
 * against the anchor, kept inside the viewport (left/right and height), and flipped above the anchor when the
 * space below is smaller than the space above. Marked `data-xu-popup` so enclosing popovers don't treat clicks in it as "outside".
 */
export function AnchoredPopup(props: AnchoredPopupProps) {
  const { anchorRef, popupRef, matchWidth, minWidth, align = 'start', className, children, mode, accent, glass } = props;
  const theme = useOptionalTheme();
  const own = useRef<HTMLDivElement>(null);
  const ref = popupRef ?? own;
  const [pos, setPos] = useState<{ top?: number; bottom?: number; left: number; width?: number; maxHeight: number } | null>(null);

  const place = useCallback(() => {
    const a = anchorRef.current;
    const p = ref.current;
    if (!a || !p) return;
    const r = a.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const width = matchWidth ? r.width : undefined;
    const w = width ?? p.offsetWidth;
    const left = Math.max(EDGE, Math.min(align === 'end' ? r.right - w : r.left, vw - w - EDGE));
    const below = vh - r.bottom - GAP - EDGE;
    const above = r.top - GAP - EDGE;
    const wanted = p.scrollHeight;
    const flip = wanted > below && above > below;
    const next = flip
      ? { bottom: vh - r.top + GAP, left, width, maxHeight: Math.max(120, above) }
      : { top: r.bottom + GAP, left, width, maxHeight: Math.max(120, below) };
    setPos((c) => (c && c.top === next.top && c.bottom === (next as { bottom?: number }).bottom && c.left === next.left && c.width === next.width && c.maxHeight === next.maxHeight ? c : next));
  }, [anchorRef, ref, matchWidth, align]);

  useLayoutEffect(() => {
    place();
    const ro = new ResizeObserver(place);
    if (ref.current) ro.observe(ref.current);
    if (anchorRef.current) ro.observe(anchorRef.current);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [place, ref, anchorRef]);

  const host = anchorRef.current?.closest('dialog') ?? document.body;
  const style: CSSProperties = {
    position: 'fixed',
    top: pos?.top,
    bottom: pos?.bottom,
    left: pos?.left ?? 0,
    width: pos?.width,
    minWidth,
    maxHeight: pos?.maxHeight,
    visibility: pos ? 'visible' : 'hidden',
  };
  return createPortal(
    <div className="xu-root" style={{ display: 'contents' }} {...scopeAttrs({ mode: mode ?? theme?.mode, accent: accent ?? theme?.accent, glass: glass ?? theme?.glass })}>
      <div ref={ref} data-xu-popup style={style} className={cx('xu-surface xu-pop xu:z-[120] xu:flex xu:max-w-[calc(100vw-1rem)] xu:flex-col xu:overflow-hidden xu:rounded-xl xu:text-fg xu:shadow-xu-lg', className)}>
        {children}
      </div>
    </div>,
    host,
  );
}
