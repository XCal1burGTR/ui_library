import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface ProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, ScopeProps {
  /** 0..max. Omit for an indeterminate bar (unknown duration). Use real numbers for long work. */
  value?: number;
  max?: number;
  /** Visible and accessible name, e.g. "Uploading report.pdf". */
  label: ReactNode;
  /** Show "42%" next to the label. */
  showValue?: boolean;
  status?: 'accent' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md';
}
const fills = { accent: 'xu:bg-accent', success: 'xu:bg-success', warning: 'xu:bg-warning', danger: 'xu:bg-danger' };

export function Progress(props: ProgressProps) {
  const [scope, rest] = splitScope(props);
  const { value, max = 100, label, showValue, status = 'accent', size = 'md', className, ...native } = rest;
  const pct = value === undefined ? undefined : Math.min(100, Math.max(0, (value / max) * 100));
  const labelId = useId();
  return (
    <div {...native} {...scopeAttrs(scope)} className={cx('xu:flex xu:flex-col xu:gap-1.5', className)}>
      <div className="xu:flex xu:items-baseline xu:justify-between xu:gap-3 xu:text-sm">
        <span id={labelId} className="xu:font-medium xu:text-fg">{label}</span>
        {showValue && pct !== undefined && <span className="xu:tabular-nums xu:text-muted">{Math.round(pct)}%</span>}
      </div>
      <div
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={pct === undefined ? 'Loading' : `${Math.round(pct)} percent`}
        className={cx('xu:relative xu:w-full xu:overflow-hidden xu:rounded-full xu:bg-surface-2', size === 'sm' ? 'xu:h-1.5' : 'xu:h-2.5')}
      >
        <div
          className={cx(
            'xu:h-full xu:rounded-full xu:transition-[width] xu:duration-300 xu:motion-reduce:transition-none',
            fills[status],
            // Indeterminate: a short bar that slides when motion is allowed, a static partial bar otherwise.
            pct === undefined && 'xu-indeterminate xu:w-2/5',
          )}
          style={pct === undefined ? undefined : { width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
