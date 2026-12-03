import { type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface TimelineItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** Shown beside the title: "Today, 10:30". */
  time?: ReactNode;
  status?: 'done' | 'current' | 'upcoming' | 'error';
  icon?: ReactNode;
}
export interface TimelineProps extends HTMLAttributes<HTMLOListElement>, ScopeProps {
  items: TimelineItem[];
}

const dot = {
  done: 'xu:border-accent-solid xu:bg-accent-solid xu:text-accent-solid-fg',
  current: 'xu:border-accent xu:bg-surface xu:text-accent xu:shadow-[0_0_0_4px_var(--xu-accent-soft)]',
  upcoming: 'xu:border-line xu:bg-surface xu:text-muted',
  error: 'xu:border-danger-solid xu:bg-danger-solid xu:text-danger-fg',
};
const statusText = { done: 'Completed', current: 'In progress', upcoming: 'Upcoming', error: 'Failed' };
const marks = { done: 'm5.5 10.5 3 3 6-7', error: 'M7 7l6 6m0-6-6 6', current: '', upcoming: '' };

/** Vertical history or process: done, current, upcoming and error steps. The status is spoken too, not only coloured. */
export function Timeline(props: TimelineProps) {
  const [scope, rest] = splitScope(props);
  const { items, className, ...native } = rest;
  return (
    <ol {...native} {...scopeAttrs(scope)} className={cx('xu:m-0 xu:list-none xu:p-0', className)}>
      {items.map((it, i) => {
        const status = it.status ?? 'upcoming';
        const last = i === items.length - 1;
        return (
          <li key={it.id} aria-current={status === 'current' ? 'step' : undefined} className={cx('xu:relative xu:flex xu:gap-3', !last && 'xu:pb-6')}>
            {!last && (
              <span aria-hidden="true" className={cx('xu:absolute xu:left-[0.9375rem] xu:top-8 xu:bottom-0 xu:w-0.5 xu:-translate-x-1/2 xu:rounded', status === 'done' ? 'xu:bg-accent' : 'xu:bg-line')} />
            )}
            <span className={cx('xu:relative xu:z-10 xu:inline-flex xu:size-[1.875rem] xu:shrink-0 xu:items-center xu:justify-center xu:rounded-full xu:border-2 xu:transition-colors', dot[status])} aria-hidden="true">
              {it.icon ??
                (marks[status] ? (
                  <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={marks[status]} /></svg>
                ) : status === 'current' ? (
                  <span className="xu:size-2 xu:rounded-full xu:bg-current xu:motion-safe:animate-pulse" />
                ) : null)}
            </span>
            <div className="xu:min-w-0 xu:flex-1 xu:pt-0.5">
              <div className="xu:flex xu:flex-wrap xu:items-baseline xu:justify-between xu:gap-x-3">
                <span className={cx('xu:text-sm xu:font-semibold', status === 'upcoming' ? 'xu:text-muted' : 'xu:text-fg')}>
                  {it.title}
                  <span className="xu-sr-only"> ({statusText[status]})</span>
                </span>
                {it.time && <time className="xu:text-xs xu:text-muted">{it.time}</time>}
              </div>
              {it.description && <p className="xu:m-0 xu:mt-0.5 xu:text-sm xu:text-muted">{it.description}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
