import type { HTMLAttributes, ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Avatar } from '../Avatar/Avatar';
import { Progress } from '../Progress/Progress';
import { Skeleton } from '../Skeleton/Skeleton';

export interface SummaryRow {
  label: ReactNode;
  /** Empty values show the placeholder dash. */
  value?: ReactNode;
  id?: string;
}

export interface SummaryCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, ScopeProps {
  /** Replaces the avatar if you need a ring / badge (e.g. a PhotoCapture-style VIP ring). */
  avatar?: ReactNode;
  /** Used for the default avatar's initials and photo alt. */
  name?: string;
  photoUrl?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Badges next to the title. */
  badges?: ReactNode;
  rows: SummaryRow[];
  /** Completeness meter, e.g. { value: 5, max: 8, label: 'Profile completeness' }. */
  progress?: { value: number; max: number; label?: ReactNode };
  /** Shown instead of a blank value. Default "—". */
  placeholder?: string;
  /** Skeleton rows while loading. */
  loading?: boolean;
  /** What to show when nothing has been entered yet (no title, all rows empty). */
  emptyHint?: ReactNode;
  footer?: ReactNode;
  heading?: ReactNode;
}

/** A live preview card: avatar, a few key rows and a completeness meter. Empty fields show a dash, never "undefined". */
export function SummaryCard(props: SummaryCardProps) {
  const [scope, rest] = splitScope(props);
  const { avatar, name, photoUrl, title, subtitle, badges, rows, progress, placeholder = '—', loading, emptyHint, footer, heading, className, ...native } = rest;
  const nothing = !title && !name && rows.every((r) => r.value === undefined || r.value === null || r.value === '');
  return (
    <section {...native} {...scopeAttrs(scope)} aria-busy={loading || undefined} className={cx('xu-surface xu:flex xu:flex-col xu:gap-4 xu:rounded-2xl xu:border xu:border-line xu:p-4 xu:text-fg xu:sm:p-5', className)}>
      {heading && <h3 className="xu:m-0 xu:text-xs xu:font-semibold xu:uppercase xu:tracking-wide xu:text-muted">{heading}</h3>}
      {loading ? (
        <div role="status" aria-label="Loading" className="xu:flex xu:flex-col xu:gap-3">
          <div className="xu:flex xu:items-center xu:gap-3"><Skeleton shape="circle" width="3.5rem" height="3.5rem" /><div className="xu:flex-1"><Skeleton shape="text" width="60%" height="1rem" /></div></div>
          {rows.map((r, i) => <Skeleton key={r.id ?? i} shape="text" height="0.875rem" />)}
        </div>
      ) : nothing && emptyHint ? (
        <p className="xu:m-0 xu:py-4 xu:text-center xu:text-sm xu:text-muted">{emptyHint}</p>
      ) : (
        <>
          <div className="xu:flex xu:items-center xu:gap-3">
            {avatar ?? <Avatar name={name || title?.toString() || '?'} src={photoUrl} size="lg" />}
            <div className="xu:min-w-0 xu:flex-1">
              <div className="xu:flex xu:flex-wrap xu:items-center xu:gap-x-2 xu:gap-y-1">
                <p className={cx('xu:m-0 xu:min-w-0 xu:break-words xu:text-base xu:font-semibold', !title && 'xu:text-muted')}>{title || 'Unnamed'}</p>
                {badges}
              </div>
              {subtitle && <p className="xu:m-0 xu:text-sm xu:text-muted">{subtitle}</p>}
            </div>
          </div>
          <dl className="xu:m-0 xu:grid xu:grid-cols-[minmax(0,auto)_minmax(0,1fr)] xu:gap-x-4 xu:gap-y-2 xu:text-sm">
            {rows.map((r, i) => {
              const has = r.value !== undefined && r.value !== null && r.value !== '';
              return (
                <div key={r.id ?? i} className="xu:contents">
                  <dt className="xu:text-muted">{r.label}</dt>
                  <dd className={cx('xu:m-0 xu:min-w-0 xu:break-words xu:text-right xu:font-medium', !has && 'xu:text-muted xu:font-normal')}>{has ? r.value : <><span aria-hidden="true">{placeholder}</span><span className="xu-sr-only">Not provided</span></>}</dd>
                </div>
              );
            })}
          </dl>
          {progress && <Progress value={Math.min(progress.value, progress.max)} max={progress.max} label={progress.label ?? 'Completeness'} showValue size="sm" status={progress.value >= progress.max ? 'success' : 'accent'} />}
        </>
      )}
      {footer}
    </section>
  );
}
