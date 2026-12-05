import { useId, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Checkbox } from '../Checkbox/Checkbox';
import { EmptyState } from '../EmptyState/EmptyState';
import { Skeleton } from '../Skeleton/Skeleton';

export interface TableColumn<T> {
  key: string;
  header: ReactNode;
  /** Plain-text header used as the label in the mobile card layout. Defaults to `header` if it's a string. */
  label?: string;
  /** Cell content. Defaults to `row[key]`. */
  render?: (row: T) => ReactNode;
  align?: 'left' | 'right' | 'center';
  sortable?: boolean;
  /** Hide this column on screens narrower than `md` (tablet portrait and phones). */
  hideBelow?: 'sm' | 'md' | 'lg';
}

export interface SortState { key: string; direction: 'asc' | 'desc' }

export interface TableProps<T> extends ScopeProps {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Visible to screen readers; use `captionVisible` to show it. Required for accessibility. */
  caption: string;
  captionVisible?: boolean;
  /** First load: shows skeleton rows. Existing rows stay visible during background refreshes (`refreshing`). */
  loading?: boolean;
  refreshing?: boolean;
  error?: ReactNode;
  onRetry?: () => void;
  /** Shown when there are no rows and no error. Defaults to a generic empty state. */
  empty?: ReactNode;
  sort?: SortState | null;
  onSortChange?: (sort: SortState) => void;
  /** Show row selection checkboxes. Automatically enabled when `selectedKeys` or `onSelectedKeysChange` is passed. */
  selectable?: boolean;
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectedKeysChange?: (keys: string[]) => void;
  /** Accessible name helper for each row's checkbox, e.g. `(r) => r.name`. */
  selectionLabel?: (row: T) => string;
  /** Rows become stacked cards below 640px. Default true. */
  stackOnMobile?: boolean;
  stickyHeader?: boolean;
  className?: string;
}

const hide = { sm: 'xu:max-sm:hidden', md: 'xu:max-md:hidden', lg: 'xu:max-lg:hidden' };
const alignCls = { left: 'xu:text-left', right: 'xu:text-right', center: 'xu:text-center' };

export function Table<T>(props: TableProps<T>) {
  const [scope, rest] = splitScope(props);
  const {
    columns, rows, rowKey, caption, captionVisible, loading, refreshing, error, onRetry, empty,
    sort, onSortChange, selectable, selectedKeys, defaultSelectedKeys = [], onSelectedKeysChange, selectionLabel,
    stackOnMobile = true, stickyHeader, className,
  } = rest;
  const id = useId();
  const hasSelection = Boolean(selectable || selectedKeys !== undefined || onSelectedKeysChange !== undefined);
  const [selected, setSelected] = useControllableState<string[]>(selectedKeys, defaultSelectedKeys, onSelectedKeysChange);

  if (error) {
    return (
      <div {...scopeAttrs(scope)} className={cx('xu-surface xu:rounded-2xl', className)}>
        <EmptyState
          kind="error"
          title="Couldn't load this table"
          description={error}
          action={onRetry && <button type="button" onClick={onRetry} className="xu-focus xu:inline-flex xu:min-h-10 xu:items-center xu:justify-center xu:rounded-lg xu:bg-accent-solid xu:px-4 xu:text-sm xu:font-medium xu:text-accent-solid-fg xu:pointer-coarse:min-h-11">Try again</button>}
        />
      </div>
    );
  }

  if (!loading && rows.length === 0) {
    return (
      <div {...scopeAttrs(scope)} className={cx('xu-surface xu:rounded-2xl', className)}>
        {empty ?? <EmptyState title="Nothing here yet" description="When there is data it will show up in this table." />}
      </div>
    );
  }

  const nextDirection = (key: string): SortState['direction'] => (sort?.key === key && sort.direction === 'asc' ? 'desc' : 'asc');
  const visibleKeys = rows.map(rowKey);
  const allSelected = visibleKeys.length > 0 && visibleKeys.every((k) => selected.includes(k));
  const someSelected = !allSelected && visibleKeys.some((k) => selected.includes(k));
  const toggleAll = () => {
    if (allSelected) setSelected(selected.filter((k) => !visibleKeys.includes(k)));
    else setSelected(Array.from(new Set([...selected, ...visibleKeys])));
  };
  const toggleRow = (k: string) => {
    setSelected(selected.includes(k) ? selected.filter((x) => x !== k) : [...selected, k]);
  };

  return (
    <div
      {...scopeAttrs(scope)}
      aria-busy={loading || refreshing || undefined}
      className={cx(
        // Cards on phones need no surface of their own; the table form gets one from sm up.
        stackOnMobile ? 'xu-table-wrap' : 'xu-surface xu:rounded-2xl',
        'xu-scroll xu:overflow-x-auto xu:transition-opacity',
        refreshing && 'xu:opacity-60',
        className,
      )}
    >
      <table className={cx('xu-table xu:w-full xu:border-collapse xu:text-sm xu:text-fg', stackOnMobile && 'xu-table-stack')}>
        <caption className={cx(captionVisible ? 'xu:p-4 xu:text-left xu:text-base xu:font-semibold' : 'xu-sr-only')}>{caption}</caption>
        <thead className={cx(stickyHeader && 'xu:sticky xu:top-0 xu:z-10 xu:bg-surface')}>
          <tr className="xu:border-b xu:border-line">
            {hasSelection && (
              <th scope="col" className="xu:w-11 xu:px-4 xu:py-3 xu:text-left">
                <Checkbox
                  shape="square"
                  aria-label="Select all visible rows"
                  checked={allSelected}
                  indeterminate={someSelected}
                  disabled={loading || rows.length === 0}
                  onChange={toggleAll}
                />
              </th>
            )}
            {columns.map((c) => {
              const active = sort?.key === c.key;
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={c.sortable ? (active ? (sort!.direction === 'asc' ? 'ascending' : 'descending') : 'none') : undefined}
                  className={cx('xu:px-4 xu:py-3 xu:text-xs xu:font-semibold xu:uppercase xu:tracking-wide xu:text-muted', alignCls[c.align ?? 'left'], c.hideBelow && hide[c.hideBelow])}
                >
                  {c.sortable && onSortChange ? (
                    <button
                      type="button"
                      onClick={() => onSortChange({ key: c.key, direction: nextDirection(c.key) })}
                      className="xu-focus xu:inline-flex xu:min-h-8 xu:items-center xu:gap-1 xu:rounded xu:font-[inherit] xu:uppercase xu:tracking-[inherit] xu:hover:text-fg"
                    >
                      {c.header}
                      <span aria-hidden="true" className={cx('xu:text-[10px]', !active && 'xu:opacity-40')}>{active ? (sort!.direction === 'asc' ? '▲' : '▼') : '↕'}</span>
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: 5 }, (_, r) => (
                <tr key={`${id}-sk-${r}`} className="xu:border-b xu:border-line xu:last:border-0">
                  {hasSelection && (
                    <td data-label="Select" className="xu:w-11 xu:px-4 xu:py-3">
                      <Skeleton shape="rect" height="1.25rem" width="1.25rem" />
                    </td>
                  )}
                  {columns.map((c) => (
                    <td key={c.key} data-label={typeof c.header === 'string' ? c.header : c.label} className={cx('xu:px-4 xu:py-3', c.hideBelow && hide[c.hideBelow])}>
                      <Skeleton shape="text" height="0.875rem" width={r % 2 ? '70%' : '90%'} />
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row) => {
                const k = rowKey(row);
                const isSelected = hasSelection && selected.includes(k);
                return (
                  <tr
                    key={k}
                    aria-selected={hasSelection ? isSelected : undefined}
                    className={cx(
                      'xu:border-b xu:border-line xu:last:border-0 xu:transition-colors xu:duration-150 xu:hover:bg-accent-soft/50',
                      isSelected && 'xu:bg-accent-soft/45',
                    )}
                  >
                    {hasSelection && (
                      <td data-label="Select" className="xu:w-11 xu:px-4 xu:py-3" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          shape="square"
                          aria-label={`Select ${selectionLabel ? selectionLabel(row) : k}`}
                          checked={isSelected}
                          onChange={() => toggleRow(k)}
                        />
                      </td>
                    )}
                    {columns.map((c) => (
                      <td
                        key={c.key}
                        data-label={c.label ?? (typeof c.header === 'string' ? c.header : c.key)}
                        className={cx('xu:px-4 xu:py-3', alignCls[c.align ?? 'left'], c.hideBelow && hide[c.hideBelow])}
                      >
                        {c.render ? c.render(row) : (row as Record<string, ReactNode>)[c.key]}
                      </td>
                    ))}
                  </tr>
                );
              })}
        </tbody>
      </table>
    </div>
  );
}
