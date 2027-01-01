import { forwardRef, useEffect, useRef, type HTMLAttributes } from 'react';
import { usePrefersReducedMotion } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface CardProps extends HTMLAttributes<HTMLDivElement>, ScopeProps {
  /** `elevated` shadow, `outlined` border only, `accent` tinted with the accent colour. */
  variant?: 'elevated' | 'outlined' | 'accent';
  /** Hover/press feedback. Pair with an `onClick` or put a link inside. */
  interactive?: boolean;
  /** Inner spacing. Default `md` (16px on phones, 24px from `sm` up). */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /**
   * Velocity tilt: the card tilts in 3D in proportion to how fast the pointer moves across it (or drags it on touch),
   * then springs back flat. Off under reduced motion.
   */
  tilt?: boolean;
}

const pads = {
  none: '',
  sm: 'xu:p-3 xu:sm:p-4',
  md: 'xu:p-4 xu:sm:p-6',
  lg: 'xu:p-6 xu:sm:p-8',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(props, ref) {
  const [scope, rest] = splitScope(props);
  const { variant = 'elevated', interactive, padding = 'md', tilt, className, onPointerMove, onPointerLeave, onPointerUp, ...native } = rest;
  const reduced = usePrefersReducedMotion();
  const tiltOn = tilt && !reduced;
  const inner = useRef<HTMLDivElement | null>(null);
  const last = useRef<{ x: number; y: number; t: number } | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const setRef = (el: HTMLDivElement | null) => {
    inner.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };
  const setTilt = (x: number, y: number) => {
    const el = inner.current;
    if (!el) return;
    el.style.setProperty('--xu-tilt-x', `${x}deg`);
    el.style.setProperty('--xu-tilt-y', `${y}deg`);
  };
  const flatten = () => { last.current = null; setTilt(0, 0); };
  useEffect(() => () => clearTimeout(settle.current), []);
  return (
    <div
      ref={setRef}
      {...native}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (!tiltOn || (e.pointerType === 'touch' && e.buttons === 0)) return;
        const now = performance.now();
        const prev = last.current;
        last.current = { x: e.clientX, y: e.clientY, t: now };
        if (!prev || now - prev.t <= 0) return;
        // px per ms, scaled to degrees and capped, so a flick tilts more than a slow drift.
        const clamp = (n: number) => Math.max(-10, Math.min(10, n));
        const vx = (e.clientX - prev.x) / (now - prev.t);
        const vy = (e.clientY - prev.y) / (now - prev.t);
        setTilt(clamp(vx * 6), clamp(-vy * 6));
        clearTimeout(settle.current);
        settle.current = setTimeout(() => setTilt(0, 0), 90);
      }}
      onPointerLeave={(e) => { onPointerLeave?.(e); if (tiltOn) flatten(); }}
      onPointerUp={(e) => { onPointerUp?.(e); if (tiltOn && e.pointerType === 'touch') flatten(); }}
      {...scopeAttrs(scope)}
      className={cx(
        'xu-surface xu:rounded-2xl xu:text-fg',
        tiltOn && 'xu-card-tilt',
        pads[padding],
        variant === 'elevated' && 'xu:shadow-xu-md',
        variant === 'accent' && 'xu:!border-accent/40 xu:!bg-accent-soft',
        interactive && 'xu-focus xu:cursor-pointer xu:transition xu:duration-150 xu:hover:-translate-y-0.5 xu:hover:shadow-xu-lg xu:motion-reduce:transition-none xu:motion-reduce:hover:translate-y-0',
        className,
      )}
    />
  );
});

export function CardHeader({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div {...p} className={cx('xu:mb-3 xu:flex xu:flex-col xu:gap-1', className)} />;
}
export function CardTitle({ className, ...p }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 {...p} className={cx('xu:m-0 xu:text-lg xu:font-semibold xu:leading-snug xu:text-fg', className)} />;
}
export function CardDescription({ className, ...p }: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...p} className={cx('xu:m-0 xu:text-sm xu:text-muted', className)} />;
}
export function CardBody({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div {...p} className={cx('xu:text-sm xu:text-fg', className)} />;
}
export function CardFooter({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div {...p} className={cx('xu:mt-4 xu:flex xu:flex-wrap xu:items-center xu:gap-2', className)} />;
}
