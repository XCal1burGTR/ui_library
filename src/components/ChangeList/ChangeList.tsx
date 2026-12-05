import type { HTMLAttributes, ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface Change {
  /** Stable id. Defaults to the field name. */
  id?: string;
  field: ReactNode;
  /** Value before. `undefined`, `null` or '' mean "was empty". */
  from?: ReactNode;
  /** Value after. `undefined`, `null` or '' mean "cleared". */
  to?: ReactNode;
}

export interface ChangeListProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, ScopeProps {
  changes: Change[];
  /** Who / when line above the list: "Priya · 12 Nov, 10:24". */
  heading?: ReactNode;
  /** Shown when `changes` is empty. */
  emptyText?: ReactNode;
  /** Words for an empty side. Defaults: "empty". */
  emptyValueLabel?: string;
}

const blank = (v: ReactNode) => v === undefined || v === null || v === '' || v === false;

/**
 * Before → after for each changed field (history drawers, audit logs, "review your changes").
 * Added values are green, removed values red and struck through, edits show both. Nothing relies on colour alone:
 * each row says Added / Removed / Changed.
 */
export function ChangeList(props: ChangeListProps) {
  const [scope, rest] = splitScope(props);
  const { changes, heading, emptyText = 'No changes.', emptyValueLabel = 'empty', className, ...native } = rest;
  return (
    <section {...native} {...scopeAttrs(scope)} className={cx('xu:flex xu:flex-col xu:gap-2 xu:text-sm xu:text-fg', className)}>
      {heading && <p className="xu:m-0 xu:text-xs xu:font-medium xu:text-muted">{heading}</p>}
      {changes.length === 0 ? (
        <p className="xu:m-0 xu:text-muted">{emptyText}</p>
      ) : (
        <ul className="xu:m-0 xu:flex xu:list-none xu:flex-col xu:divide-y xu:divide-line xu:overflow-hidden xu:rounded-xl xu:border xu:border-line xu:p-0">
          {changes.map((c, i) => {
            const was = !blank(c.from);
            const is = !blank(c.to);
            const kind = !was && is ? 'Added' : was && !is ? 'Removed' : 'Changed';
            return (
              <li key={c.id ?? (typeof c.field === 'string' ? c.field : i)} className="xu:grid xu:gap-1 xu:p-3 xu:sm:grid-cols-[10rem_1fr] xu:sm:gap-3">
                <div className="xu:flex xu:items-center xu:gap-2 xu:sm:flex-col xu:sm:items-start xu:sm:gap-0.5">
                  <span className="xu:font-medium">{c.field}</span>
                  <span className={cx('xu:text-[0.7rem] xu:font-semibold xu:uppercase xu:tracking-wide', kind === 'Added' ? 'xu:text-success' : kind === 'Removed' ? 'xu:text-danger' : 'xu:text-muted')}>{kind}</span>
                </div>
                <div className="xu:flex xu:min-w-0 xu:flex-wrap xu:items-center xu:gap-x-2 xu:gap-y-1">
                  <span className={cx('xu:min-w-0 xu:break-words', was ? 'xu:text-danger xu:line-through xu:decoration-danger/50' : 'xu:italic xu:text-muted')}>
                    <span className="xu-sr-only">Before: </span>{was ? c.from : emptyValueLabel}
                  </span>
                  <span aria-hidden="true" className="xu:text-muted">→</span>
                  <span className={cx('xu:min-w-0 xu:break-words xu:font-medium', is ? 'xu:text-success' : 'xu:italic xu:font-normal xu:text-muted')}>
                    <span className="xu-sr-only">After: </span>{is ? c.to : emptyValueLabel}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
