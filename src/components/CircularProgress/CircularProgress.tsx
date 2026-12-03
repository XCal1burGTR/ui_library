import { type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface CircularProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, ScopeProps {
  /** 0..max. Omit for an indeterminate ring (unknown duration). Use real numbers for long work. */
  value?: number;
  max?: number;
  /** Accessible name, e.g. "Storage used". */
  label: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  status?: 'accent' | 'success' | 'warning' | 'danger';
  /** Percentage in the middle. Or pass your own node (an icon, "3 of 5"). */
  center?: boolean | ReactNode;
  thickness?: number;
}
const px = { sm: 32, md: 48, lg: 72, xl: 112 };
const stroke = { accent: 'var(--xu-accent)', success: 'var(--xu-success)', warning: 'var(--xu-warning)', danger: 'var(--xu-danger)' };
const text = { sm: 'xu:text-[0.625rem]', md: 'xu:text-xs', lg: 'xu:text-base', xl: 'xu:text-2xl' };

/** Ring progress with a percentage. Indeterminate when `value` is omitted. Reduced motion shows a static partial ring. */
export function CircularProgress(props: CircularProgressProps) {
  const [scope, rest] = splitScope(props);
  const { value, max = 100, label, size = 'md', status = 'accent', center, thickness, className, ...native } = rest;
  const d = px[size];
  const sw = thickness ?? (size === 'sm' ? 3.5 : size === 'xl' ? 8 : 5);
  const r = (d - sw) / 2;
  const c = 2 * Math.PI * r;
  const pct = value === undefined ? undefined : Math.min(100, Math.max(0, (value / max) * 100));
  const indeterminate = pct === undefined;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : value}
      {...native}
      {...scopeAttrs(scope)}
      className={cx('xu:relative xu:inline-flex xu:shrink-0 xu:items-center xu:justify-center xu:text-fg', className)}
      style={{ width: d, height: d, ...native.style }}
    >
      <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`} className={cx('xu:-rotate-90', indeterminate && 'xu:motion-safe:animate-[spin_1.1s_linear_infinite]')} aria-hidden="true">
        <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth={sw} />
        <circle
          cx={d / 2} cy={d / 2} r={r} fill="none" stroke={stroke[status]} strokeWidth={sw} strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - (indeterminate ? 0.27 : (pct as number) / 100))}
          style={{ transition: 'stroke-dashoffset 500ms cubic-bezier(0.22, 0.61, 0.36, 1), stroke 200ms' }}
        />
      </svg>
      {center && !indeterminate && (
        <span className={cx('xu:absolute xu:font-semibold xu:tabular-nums', text[size])}>{center === true ? `${Math.round(pct as number)}%` : center}</span>
      )}
    </div>
  );
}
