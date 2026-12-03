import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface StatCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, ScopeProps {
  label: ReactNode;
  value: ReactNode;
  icon?: ReactNode;
  /** Change since the last period. The arrow and the spoken word ("up" / "down") carry the meaning, not just the colour. */
  delta?: {
    value: string;
    direction: 'up' | 'down' | 'flat';
    /** Is this direction good news? Default: up and flat are good, down is bad (flip for things like churn or cost). */
    good?: boolean;
    label?: string;
  };
  /** Small sparkline, oldest to newest. */
  trend?: number[];
  /** Skeleton while the number loads. */
  loading?: boolean;
  /** Shown instead of the value when it could not load. */
  error?: ReactNode;
  onRetry?: () => void;
  /** "Updated 2 h ago": show it wherever freshness matters. */
  updated?: ReactNode;
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const id = useId();
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const span = Math.max(...data) - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${26 - ((v - min) / span) * 22}`);
  return (
    <svg viewBox="0 0 100 28" preserveAspectRatio="none" className="xu:h-8 xu:w-full xu:overflow-visible" aria-hidden="true" style={{ color }}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity=".28" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,28 ${pts.join(' ')} 100,28`} fill={`url(#${id})`} />
      <polyline points={pts.join(' ')} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** A KPI tile: label, big number, change since last period and an optional sparkline. Has loading and error states. */
export function StatCard(props: StatCardProps) {
  const [scope, rest] = splitScope(props);
  const { label, value, icon, delta, trend, loading, error, onRetry, updated, className, ...native } = rest;
  const good = delta ? (delta.good ?? delta.direction !== 'down') : true;
  const neutral = !delta || delta.direction === 'flat';
  const deltaTone = neutral ? 'xu:text-muted' : good ? 'xu:text-success' : 'xu:text-danger';
  const arrow = { up: 'm5 12 5-5 5 5', down: 'm5 8 5 5 5-5', flat: 'M5 10h10' }[delta?.direction ?? 'flat'];

  return (
    <div
      {...native}
      {...scopeAttrs(scope)}
      aria-busy={loading || undefined}
      className={cx('xu-surface xu:flex xu:flex-col xu:gap-3 xu:rounded-2xl xu:p-4 xu:text-fg xu:shadow-xu-sm xu:transition-shadow xu:duration-200 xu:hover:shadow-xu-md xu:sm:p-5', className)}
    >
      <div className="xu:flex xu:items-center xu:justify-between xu:gap-3">
        <span className="xu:text-sm xu:font-medium xu:text-muted">{label}</span>
        {icon && <span className="xu:inline-flex xu:size-9 xu:items-center xu:justify-center xu:rounded-lg xu:bg-accent-soft xu:text-accent" aria-hidden="true">{icon}</span>}
      </div>

      {loading ? (
        <div role="status" className="xu:flex xu:flex-col xu:gap-2">
          <span className="xu-shimmer xu:block xu:h-8 xu:w-32 xu:rounded-md xu:bg-surface-2" />
          <span className="xu-shimmer xu:block xu:h-4 xu:w-24 xu:rounded-md xu:bg-surface-2" />
          <span className="xu-sr-only">Loading {typeof label === 'string' ? label : 'figure'}</span>
        </div>
      ) : error ? (
        <div role="alert" className="xu:flex xu:flex-col xu:items-start xu:gap-1 xu:text-sm">
          <span className="xu:text-danger">{error}</span>
          {onRetry && (
            <button type="button" onClick={onRetry} className="xu-focus xu:min-h-9 xu:rounded xu:font-medium xu:text-accent xu:hover:underline xu:pointer-coarse:min-h-11">
              Try again
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="xu-enter xu:text-3xl xu:font-semibold xu:tabular-nums xu:tracking-tight">{value}</div>
          {delta && (
            <div className="xu:flex xu:flex-wrap xu:items-center xu:gap-x-2 xu:text-sm">
              <span className={cx('xu:inline-flex xu:items-center xu:gap-1 xu:font-medium', deltaTone)}>
                <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={arrow} /></svg>
                <span className="xu-sr-only">{delta.direction === 'flat' ? 'Unchanged' : delta.direction === 'up' ? 'Up' : 'Down'} </span>
                {delta.value}
              </span>
              {delta.label && <span className="xu:text-muted">{delta.label}</span>}
            </div>
          )}
          {trend && <Sparkline data={trend} color={!neutral && !good ? 'var(--xu-danger)' : 'var(--xu-accent)'} />}
          {updated && <span className="xu:text-xs xu:text-muted">{updated}</span>}
        </>
      )}
    </div>
  );
}
