import { useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { useDelayedFlag } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement>, ScopeProps {
  shape?: 'text' | 'rect' | 'circle';
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  /**
   * ms to wait before showing the placeholder. Fast loads never flash a skeleton.
   * The box still reserves its space during the delay, so nothing shifts. Default 300.
   */
  delay?: number;
}

/** Placeholder with the same box as the content it stands in for. Hidden from assistive tech. */
export function Skeleton(props: SkeletonProps) {
  const [scope, rest] = splitScope(props);
  const { shape = 'rect', width, height, delay = 300, className, style, ...native } = rest;
  const visible = useDelayedFlag(true, delay);
  return (
    <div
      aria-hidden="true"
      {...native}
      {...scopeAttrs(scope)}
      style={{ width: width ?? (shape === 'circle' ? height : undefined), height: height ?? (shape === 'text' ? '1em' : undefined), ...style }}
      className={cx(
        'xu:bg-surface-2 xu:transition-opacity xu:duration-150',
        // Pulse only when motion is allowed; with reduced motion it is a still block that still says "loading".
        'xu-shimmer',
        visible ? 'xu:opacity-100' : 'xu:opacity-0',
        shape === 'circle' ? 'xu:rounded-full' : shape === 'text' ? 'xu:rounded' : 'xu:rounded-lg',
        shape === 'rect' && !height && 'xu:h-24',
        className,
      )}
    />
  );
}

export interface SkeletonTextProps extends HTMLAttributes<HTMLDivElement>, ScopeProps {
  lines?: number;
  delay?: number;
}

/** Paragraph placeholder; the last line is shorter like real text. */
export function SkeletonText(props: SkeletonTextProps) {
  const [scope, rest] = splitScope(props);
  const { lines = 3, delay, className, ...native } = rest;
  return (
    <div aria-hidden="true" {...native} {...scopeAttrs(scope)} className={cx('xu:flex xu:flex-col xu:gap-2', className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} shape="text" height="0.875rem" delay={delay} width={i === lines - 1 && lines > 1 ? '60%' : '100%'} />
      ))}
    </div>
  );
}

export interface SkeletonHandoffProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, ScopeProps {
  /** While true the skeleton shows; when it turns false the content fades in over it. */
  loading: boolean;
  /** The placeholder, shaped like the content (`Skeleton`, `SkeletonText` or your own layout of them). */
  skeleton: ReactNode;
  children: ReactNode;
  /** Read out while loading. Default "Loading". */
  label?: string;
  /** Loads shorter than this (ms) swap straight to the content, matching the skeleton's own delay. Default 300. */
  delay?: number;
}

/**
 * Skeleton handoff: the skeleton and the content share one grid cell, and when `loading` ends the content fades and
 * settles in while the skeleton fades out, instead of popping. Under reduced motion it swaps without animation.
 * Shape the skeleton like the real content so the height barely changes.
 */
export function SkeletonHandoff(props: SkeletonHandoffProps) {
  const [scope, rest] = splitScope(props);
  const { loading, skeleton, children, label = 'Loading', delay = 300, className, ...native } = rest;
  const startedAt = useRef<number | null>(loading ? Date.now() : null);
  const [leaving, setLeaving] = useState(false);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (loading) {
      startedAt.current = Date.now();
      setLeaving(false);
      setAnimate(false);
      return;
    }
    const shown = startedAt.current !== null && Date.now() - startedAt.current >= delay;
    startedAt.current = null;
    if (!shown) return;
    setAnimate(true);
    setLeaving(true);
    const t = setTimeout(() => setLeaving(false), 320);
    return () => clearTimeout(t);
  }, [loading, delay]);

  return (
    <div {...native} {...scopeAttrs(scope)} aria-busy={loading || undefined} className={cx('xu-handoff', className)}>
      {(loading || leaving) && <div className={cx('xu-handoff-skeleton', leaving && 'xu-handoff-out')} aria-hidden="true">{skeleton}</div>}
      {loading ? <span className="xu-sr-only" role="status">{label}</span> : <div className={cx('xu-handoff-content', animate && 'xu-handoff-in')}>{children}</div>}
    </div>
  );
}
