import { type HTMLAttributes } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'>, ScopeProps {
  /** 1-based current page. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Pages shown each side of the current one (from `sm` up). Default 1. */
  siblings?: number;
  /** Accessible name of the nav landmark. */
  label?: string;
}

type Item = number | 'gap-start' | 'gap-end';

function range(page: number, count: number, siblings: number): Item[] {
  const total = siblings * 2 + 5;
  if (count <= total) return Array.from({ length: count }, (_, i) => i + 1);
  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, count);
  const showLeftGap = left > 2;
  const showRightGap = right < count - 1;
  const items: Item[] = [1];
  if (showLeftGap) items.push('gap-start');
  else for (let i = 2; i < left; i++) items.push(i);
  for (let i = Math.max(left, 2); i <= Math.min(right, count - 1); i++) items.push(i);
  if (showRightGap) items.push('gap-end');
  else for (let i = right + 1; i < count; i++) items.push(i);
  items.push(count);
  return items;
}

const btn =
  'xu-focus xu:inline-flex xu:min-h-9 xu:min-w-9 xu:items-center xu:justify-center xu:rounded-lg xu:px-3 xu:text-sm xu:font-medium xu:transition-colors xu:pointer-coarse:min-h-11 xu:pointer-coarse:min-w-11 ' +
  'xu:disabled:cursor-not-allowed xu:disabled:opacity-40';

/** Phones get Previous / "Page 3 of 12" / Next; tablets and up get numbered pages with ellipses. */
export function Pagination(props: PaginationProps) {
  const [scope, rest] = splitScope(props);
  const { page, pageCount, onPageChange, siblings = 1, label = 'Pagination', className, ...native } = rest;
  if (pageCount <= 1) return null;
  const go = (p: number) => onPageChange(Math.min(Math.max(p, 1), pageCount));

  return (
    <nav aria-label={label} {...native} {...scopeAttrs(scope)} className={cx('xu:flex xu:items-center xu:justify-between xu:gap-2 xu:sm:justify-center', className)}>
      <button type="button" className={cx(btn, 'xu:border xu:border-line xu:bg-field xu:text-fg xu:hover:border-muted')} disabled={page <= 1} onClick={() => go(page - 1)} aria-label="Previous page">
        <span aria-hidden="true">←</span><span aria-hidden="true" className="xu:ml-1.5 xu:max-sm:hidden">Previous</span>
      </button>

      <p className="xu:m-0 xu:text-sm xu:text-muted xu:sm:hidden" aria-live="polite">Page {page} of {pageCount}</p>

      <ul className="xu:m-0 xu:hidden xu:list-none xu:items-center xu:gap-1 xu:p-0 xu:sm:flex">
        {range(page, pageCount, siblings).map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <button
                type="button"
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => go(item)}
                className={cx(btn, item === page ? 'xu:bg-accent-solid xu:text-accent-solid-fg xu:shadow-xu-sm' : 'xu:text-fg xu:hover:bg-accent-soft')}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} aria-hidden="true" className="xu:px-1 xu:text-muted">…</li>
          ),
        )}
      </ul>

      <button type="button" className={cx(btn, 'xu:border xu:border-line xu:bg-field xu:text-fg xu:hover:border-muted')} disabled={page >= pageCount} onClick={() => go(page + 1)} aria-label="Next page">
        <span aria-hidden="true" className="xu:mr-1.5 xu:max-sm:hidden">Next</span><span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}
