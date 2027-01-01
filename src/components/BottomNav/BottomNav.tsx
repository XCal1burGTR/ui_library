import {
  useEffect, useLayoutEffect, useRef, useState,
  type AnchorHTMLAttributes, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode,
} from 'react';
import { useControllableState, usePrefersReducedMotion } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

/** How the active indicator moves between items. */
export const BOTTOM_NAV_TRANSITIONS = ['glide', 'stretch', 'merge', 'lift', 'orbit', 'ripple'] as const;
export type BottomNavTransition = (typeof BOTTOM_NAV_TRANSITIONS)[number];

export interface BottomNavItem {
  value: string;
  /** Accessible name. Shown under the icon when `showLabels` is set, otherwise used as `aria-label` and tooltip. */
  label: string;
  /** Decorative icon (hidden from screen readers). Paint it with `currentColor`. */
  icon: ReactNode;
  /** Render the item as a link. Without it the item is a button. */
  href?: string;
  disabled?: boolean;
}

export interface BottomNavProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'defaultValue' | 'onChange'>, ScopeProps {
  items: BottomNavItem[];
  /** Controlled active item. */
  value?: string;
  /** Uncontrolled starting item. Default: the first item. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /**
   * `glide` a glossy pill slides across; `stretch` a rounded rectangle stretches toward the target, then snaps to size;
   * `merge` two glass blobs fuse as it moves; `lift` the active icon rises out of the bar in a round bubble;
   * `orbit` a rounded-square tile with dots circling its edge; `ripple` an orb with a ripple ring. Default `glide`.
   */
  transition?: BottomNavTransition;
  /** Name of the navigation landmark. Default "Main". */
  label?: string;
  /** Show the item labels under the icons. Default `false` (icons only, labels still read out). */
  showLabels?: boolean;
  /** Pin to the bottom of the viewport, above the home indicator. Default `false`. */
  fixed?: boolean;
  /** Render links with your router: `renderLink={(item, props) => <NavLink to={item.href!} {...props} />}`. */
  renderLink?: (item: BottomNavItem, props: AnchorHTMLAttributes<HTMLAnchorElement>) => ReactNode;
}

type Frame = Keyframe & { transform?: string };

/**
 * Bottom navigation bar with a moving active indicator. Pair it with `glass="liquid"` for the Liquid Glass look.
 * Items are links or buttons with `aria-current="page"` on the active one; arrow keys, Home and End move focus.
 * The indicator animates only `transform` and `opacity`, and jumps without animation under reduced motion.
 */
export function BottomNav(props: BottomNavProps) {
  const [scope, rest] = splitScope(props);
  const {
    items, value, defaultValue, onValueChange, transition = 'glide', label = 'Main', showLabels = false, fixed = false,
    renderLink, className, ...native
  } = rest;
  const [current, setCurrent] = useControllableState(value, defaultValue ?? items[0]?.value ?? '', onValueChange);
  const found = items.findIndex((it) => it.value === current);
  const index = Math.max(0, found);
  const reduced = usePrefersReducedMotion();

  const trackRef = useRef<HTMLDivElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const prevRef = useRef<number | null>(null);
  const running = useRef<Animation[]>([]);

  // Roving tab stop: one item in the tab order, arrow keys move between items.
  const [focusIndex, setFocusIndex] = useState(index);
  useEffect(() => setFocusIndex(index), [index]);

  useLayoutEffect(() => {
    const prev = prevRef.current;
    prevRef.current = index;
    const ind = indRef.current;
    const track = trackRef.current;
    if (prev === null || prev === index || reduced || !ind || !track || typeof ind.animate !== 'function') return;

    const dir = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
    const x = (i: number) => `translateX(${i * 100 * dir}%)`;
    // Start from where the indicator is now, so a quick second tap continues smoothly.
    const live = running.current.some((a) => a.playState === 'running');
    const from = live ? getComputedStyle(ind).transform : x(prev);
    running.current.forEach((a) => a.cancel());
    const start = from === 'none' ? x(prev) : from;
    const span = Math.abs(index - prev);
    const mid = (prev + index) / 2;
    const anims: Animation[] = [];
    const run = (el: Element | null, frames: Frame[], opts: KeyframeAnimationOptions) => {
      if (el) anims.push(el.animate(frames, opts));
    };
    const ghostOut = (frames: Frame[], duration: number) => run(ghostRef.current, frames, { duration, easing: 'cubic-bezier(0.4, 0, 1, 1)' });

    switch (transition) {
      case 'glide':
      case 'orbit':
        run(ind, [{ transform: start }, { transform: x(index) }], { duration: transition === 'orbit' ? 520 : 460, easing: 'cubic-bezier(0.34, 1.32, 0.5, 1)' });
        break;
      case 'stretch':
        run(ind, [
          { transform: `${x(prev)} scale(1, 1)` },
          { transform: `${x(mid)} scale(${span + 1}, 0.9)`, offset: 0.45 },
          { transform: `${x(index)} scale(0.86, 1.04)`, offset: 0.78 },
          { transform: `${x(index)} scale(1, 1)` },
        ], { duration: 560, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' });
        break;
      case 'merge':
        ghostOut([{ transform: `${x(prev)} scale(1)`, opacity: 1 }, { transform: `${x(prev)} scale(0.2)`, opacity: 0 }], 420);
        run(ind, [
          { transform: `${x(prev)} scale(0.35)` },
          { transform: `${x(mid)} scale(${1 + span * 0.55}, 0.74)`, offset: 0.5 },
          { transform: `${x(index)} scale(0.92, 1.08)`, offset: 0.8 },
          { transform: `${x(index)} scale(1)` },
        ], { duration: 620, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' });
        break;
      case 'lift':
        ghostOut([{ transform: x(prev), opacity: 1 }, { transform: `${x(prev)} translateY(40%) scale(0.4)`, opacity: 0 }], 300);
        run(ind, [
          { transform: `${x(index)} translateY(45%) scale(0.3)`, opacity: 0 },
          { transform: `${x(index)} translateY(-6%) scale(1.08)`, opacity: 1, offset: 0.65 },
          { transform: x(index), opacity: 1 },
        ], { duration: 520, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
        break;
      case 'ripple':
        run(ind, [{ transform: start }, { transform: x(index) }], { duration: 380, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
        run(ringRef.current, [{ transform: 'scale(0.7)', opacity: 0.9 }, { transform: 'scale(1.9)', opacity: 0 }], { duration: 720, delay: 240, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' });
        break;
    }
    running.current = anims;
  }, [index, transition, reduced]);

  const enabled = items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0);
  const moveFocus = (to: number) => {
    setFocusIndex(to);
    itemRefs.current[to]?.focus();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (!enabled.length) return;
    const rtl = trackRef.current ? getComputedStyle(trackRef.current).direction === 'rtl' : false;
    const pos = Math.max(0, enabled.indexOf(focusIndex));
    const step = (d: number) => enabled[(pos + d + enabled.length) % enabled.length];
    let to: number | undefined;
    if (e.key === 'ArrowRight') to = step(rtl ? -1 : 1);
    else if (e.key === 'ArrowLeft') to = step(rtl ? 1 : -1);
    else if (e.key === 'Home') to = enabled[0];
    else if (e.key === 'End') to = enabled[enabled.length - 1];
    if (to === undefined) return;
    e.preventDefault();
    moveFocus(to);
  };

  return (
    <nav
      aria-label={label}
      {...native}
      {...scopeAttrs(scope)}
      data-transition={transition}
      className={cx('xu-bnav xu-surface', fixed && 'xu-bnav-fixed', showLabels && 'xu-bnav-labels', className)}
    >
      <div ref={trackRef} className="xu-bnav-track" style={{ '--n': Math.max(1, items.length), '--i': index } as CSSProperties}>
        {found >= 0 && (
          <>
            <span ref={ghostRef} className="xu-bnav-ind xu-bnav-ghost" aria-hidden="true"><span className="xu-bnav-blob" /></span>
            <span ref={indRef} className="xu-bnav-ind" aria-hidden="true">
              <span className="xu-bnav-blob">
                {transition === 'orbit' && <span className="xu-bnav-orbit"><i /><i /></span>}
                {transition === 'ripple' && <span ref={ringRef} className="xu-bnav-ring" />}
              </span>
            </span>
          </>
        )}
        <ul className="xu-bnav-list" role="list" onKeyDown={onKeyDown}>
          {items.map((item, i) => {
            const active = i === found;
            const common = {
              ref: (el: HTMLElement | null) => { itemRefs.current[i] = el; },
              className: 'xu-bnav-item xu-focus',
              'aria-current': active ? ('page' as const) : undefined,
              'aria-label': showLabels ? undefined : item.label,
              title: showLabels ? undefined : item.label,
              tabIndex: i === focusIndex ? 0 : -1,
              onFocus: () => setFocusIndex(i),
            };
            const body = (
              <>
                <span className="xu-bnav-icon" aria-hidden="true">{item.icon}</span>
                {showLabels && <span className="xu-bnav-label">{item.label}</span>}
              </>
            );
            if (item.href && !item.disabled) {
              const linkProps: AnchorHTMLAttributes<HTMLAnchorElement> & { ref: (el: HTMLElement | null) => void } = {
                ...common,
                href: item.href,
                onClick: (_e: MouseEvent<HTMLAnchorElement>) => setCurrent(item.value),
                children: body,
              };
              return <li key={item.value}>{renderLink ? renderLink(item, linkProps) : <a {...linkProps} />}</li>;
            }
            return (
              <li key={item.value}>
                <button {...common} type="button" disabled={item.disabled} onClick={() => setCurrent(item.value)}>{body}</button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
