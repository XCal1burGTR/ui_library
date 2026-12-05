import type { HTMLAttributes, ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Button } from '../Button/Button';
import { Pagination } from '../Pagination/Pagination';
import { Select } from '../Select/Select';

interface Base extends Omit<HTMLAttributes<HTMLElement>, 'children'>, ScopeProps {
  /** Noun for the summary: "patients" → "No patients". Default "results". */
  noun?: string;
}

export interface ListFooterPagedProps extends Base {
  paging?: 'pages';
  /** 1-based. */
  page: number;
  pageSize: number;
  /** Total rows. Leave out when the server can't count: the summary then reads "Showing 26–50" and paging relies on `hasNext`. */
  total?: number;
  /** Needed when `total` is unknown. */
  hasNext?: boolean;
  onPageChange: (page: number) => void;
  /** Rows actually on this page (defaults to `pageSize`; set it so the last short page reads right when `total` is unknown). */
  count?: number;
  pageSizeOptions?: number[];
  onPageSizeChange?: (size: number) => void;
  /** Disables the controls while a page loads. */
  loading?: boolean;
}

export interface ListFooterCursorProps extends Base {
  paging: 'cursor';
  /** Rows loaded so far. */
  count: number;
  /** Known total, shown as "of 120". */
  total?: number;
  hasMore: boolean;
  onLoadMore: () => void;
  loadingMore?: boolean;
  /** Set when the last load failed: shows the message and turns the button into "Try again". */
  error?: ReactNode;
}

export type ListFooterProps = ListFooterPagedProps | ListFooterCursorProps;

const n = (v: number) => v.toLocaleString();

/**
 * Under every list. Page mode: "Showing 1–25 of 120" + pager + page size.
 * Cursor mode: "Showing 25" + a Load more button (for lists the server pages by cursor).
 */
export function ListFooter(props: ListFooterProps) {
  return props.paging === 'cursor' ? <CursorFooter {...props} /> : <PagedFooter {...props} />;
}

function CursorFooter(props: ListFooterCursorProps) {
  const [scope, rest] = splitScope(props);
  const common = { ...scopeAttrs(scope) };
  {
    const { count, total, hasMore, onLoadMore, loadingMore, error, noun = 'results', paging: _p, className, ...native } = rest;
    const shown = total !== undefined ? `Showing ${n(count)} of ${n(total)}` : `Showing ${n(count)}`;
    return (
      <footer {...native} {...common} className={cx('xu:flex xu:flex-col xu:items-center xu:gap-3 xu:text-sm xu:text-fg xu:sm:flex-row xu:sm:justify-between', className)}>
        <p className="xu:m-0 xu:text-muted" role="status" aria-live="polite">
          {count === 0 ? `No ${noun}` : shown}
          {count > 0 && !hasMore && !error && ' · end of list'}
        </p>
        {error && <p role="alert" className="xu:m-0 xu:text-danger">{error}</p>}
        {(hasMore || error) && (
          <Button variant="outline" size="sm" loading={loadingMore} loadingLabel="Loading more" onClick={onLoadMore} className="xu:max-sm:w-full">
            {error ? 'Try again' : 'Load more'}
          </Button>
        )}
      </footer>
    );
  }
}

function PagedFooter(props: ListFooterPagedProps) {
  const [scope, rest] = splitScope(props);
  const common = { ...scopeAttrs(scope) };
  const { page, pageSize, total, hasNext, onPageChange, count, pageSizeOptions, onPageSizeChange, loading, noun = 'results', paging: _p, className, ...native } = rest;
  const size = Math.max(1, pageSize);
  const pageCount = total !== undefined ? Math.max(1, Math.ceil(total / size)) : hasNext ? page + 1 : page;
  const current = Math.min(Math.max(page, 1), pageCount);
  const from = (current - 1) * size + 1;
  const onPage = total !== undefined ? Math.min(size, Math.max(total - from + 1, 0)) : (count ?? size);
  const to = from + onPage - 1;
  const empty = total === 0 || (total === undefined && onPage <= 0);
  const text = empty ? `No ${noun}` : total !== undefined ? `Showing ${n(from)}–${n(to)} of ${n(total)}` : `Showing ${n(from)}–${n(to)}`;

  return (
    <footer {...native} {...common} aria-busy={loading || undefined} className={cx('xu:flex xu:flex-col xu:gap-3 xu:text-sm xu:text-fg xu:md:flex-row xu:md:items-center xu:md:justify-between', loading && 'xu:opacity-70', className)}>
      <div className="xu:flex xu:flex-wrap xu:items-center xu:gap-x-4 xu:gap-y-2">
        <p className="xu:m-0 xu:text-muted" role="status" aria-live="polite">{text}</p>
        {pageSizeOptions && onPageSizeChange && !empty && (
          <label className="xu:flex xu:items-center xu:gap-2 xu:text-muted">
            <span>Rows</span>
            <span className="xu:w-24">
              <Select size="sm" aria-label="Rows per page" disabled={loading} value={String(pageSize)} onValueChange={(v) => onPageSizeChange(Number(v))} options={pageSizeOptions.map((o) => ({ value: String(o), label: String(o) }))} />
            </span>
          </label>
        )}
      </div>
      {!empty && pageCount > 1 && (
        <div className={cx(loading && 'xu:pointer-events-none')}>
          <Pagination page={current} pageCount={pageCount} onPageChange={(p) => !loading && onPageChange(p)} label={`${noun} pages`} />
        </div>
      )}
    </footer>
  );
}
