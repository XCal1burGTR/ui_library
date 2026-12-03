import { type CSSProperties, type HTMLAttributes } from 'react';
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
