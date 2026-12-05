import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import type { DateRange } from '../DatePicker/Calendar';
import { DateRangePicker } from '../DatePicker/DateRangePicker';
import { EmptyState } from '../EmptyState/EmptyState';
import { ListFooter, type ListFooterProps } from '../ListFooter/ListFooter';
import { MultiSelect } from '../MultiSelect/MultiSelect';
import { PageHeader } from '../PageHeader/PageHeader';
import { Select } from '../Select/Select';
import { Table, type SortState, type TableColumn } from '../Table/Table';
import { SearchInput } from '../TextFields/TextFields';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';

interface FilterBase { key: string; label: string }
export type ListFilter =
  | (FilterBase & { type: 'search'; placeholder?: string })
  | (FilterBase & { type: 'select'; options: { value: string; label: string }[]; allLabel?: string })
  | (FilterBase & { type: 'multiselect'; options: { value: string; label: string }[] })
  | (FilterBase & { type: 'dateRange' });

export type ListFilterValues = Record<string, string | string[] | DateRange | undefined>;

export interface ListPageProps<T> extends ScopeProps {
  /* header */
  title: ReactNode;
  subtitle?: ReactNode;
  breadcrumb?: ReactNode;
  /** Buttons on the right of the header (e.g. "Add patient"). */
  actions?: ReactNode;
  /* filters */
  filters?: ListFilter[];
  filterValues?: ListFilterValues;
  defaultFilterValues?: ListFilterValues;
  onFilterValuesChange?: (values: ListFilterValues) => void;
  /** Extra controls at the end of the filter row (view switch, export…). */
  toolbar?: ReactNode;
  /* data */
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Accessible table name. Default: the title when it is a string. */
  caption?: string;
  sort?: SortState | null;
  onSortChange?: (sort: SortState) => void;
  /** First load: skeleton rows. */
  loading?: boolean;
  /** Reloading with data on screen (filter change, page change): rows stay, dimmed. */
  refreshing?: boolean;
  /** The load failed. Shown instead of the table, with "Try again" when `onRetry` is given. */
  error?: ReactNode;
  onRetry?: () => void;
  /** Non-data blocking state shown instead of the table (`offline`, `denied`, `session-expired`). */
  status?: 'offline' | 'denied' | 'session-expired';
  /** Customise copy or action buttons for the active `status` state. */
  statusContent?: { title?: ReactNode; description?: ReactNode; action?: ReactNode; secondaryAction?: ReactNode };
  /** Callback for the default "Sign in again" button when `status="session-expired"`. */
  onSignIn?: () => void;
  /** Callback for the default "Request access" button when `status="denied"`. */
  onRequestAccess?: () => void;
  /** There is no data at all yet (no filters applied): the empty state, with your call to action. */
  emptyState?: { title?: ReactNode; description?: ReactNode; action?: ReactNode };
  /** Row count wording for the footer and the no-results message. Default "results". */
  noun?: string;
  /** Enable row selection checkboxes (automatically enabled when `selectedKeys`, `onSelectedKeysChange`, or `bulkActions` is passed). */
  selectable?: boolean;
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectedKeysChange?: (keys: string[]) => void;
  selectionLabel?: (row: T) => string;
  /** Bulk action bar shown above the table whenever 1 or more rows are selected. */
  bulkActions?: (selectedKeys: string[], clearSelection: () => void) => ReactNode;
  /** Pager. Omit for lists that fit on one page. */
  footer?: ListFooterProps;
  className?: string;
}

const hasValue = (v: ListFilterValues[string]) =>
  v === undefined || v === '' ? false : Array.isArray(v) ? v.length > 0 : typeof v === 'object' ? Boolean((v as DateRange).start || (v as DateRange).end) : true;

/**
 * A whole list screen: header, filter row with removable chips, table, pager, and every state in between:
 * loading skeleton, refreshing, error + retry, "nothing yet" (with your CTA), "no results" (with Clear filters), and the data.
 * You own the data: pass rows, and react to `onFilterValuesChange` / `onSortChange` / the footer's `onPageChange` by fetching.
 */
export function ListPage<T>(props: ListPageProps<T>) {
  const [scope, rest] = splitScope(props);
  const {
    title, subtitle, breadcrumb, actions, filters = [], filterValues, defaultFilterValues = {}, onFilterValuesChange, toolbar, columns, rows, rowKey, caption, sort, onSortChange,
    loading, refreshing, error, onRetry, status, statusContent, onSignIn, onRequestAccess, emptyState, noun = 'results',
    selectable, selectedKeys, defaultSelectedKeys = [], onSelectedKeysChange, selectionLabel, bulkActions, footer, className,
  } = rest;
  const [values, setValues] = useControllableState<ListFilterValues>(filterValues, defaultFilterValues, onFilterValuesChange);
  const hasSelection = Boolean(selectable || selectedKeys !== undefined || onSelectedKeysChange !== undefined || bulkActions !== undefined);
  const [selected, setSelected] = useControllableState<string[]>(selectedKeys, defaultSelectedKeys, onSelectedKeysChange);
  const clearSelection = () => setSelected([]);
  const set = (key: string, v: ListFilterValues[string]) => setValues({ ...values, [key]: v });
  const active = useMemo(() => filters.filter((f) => hasValue(values[f.key])), [filters, values]);
  const clearAll = () => setValues({});

  // Typing in the search box is local so every keystroke doesn't refetch; commit after a pause.
  const search = filters.find((f) => f.type === 'search');
  const committed = (search && typeof values[search.key] === 'string' ? (values[search.key] as string) : '') ?? '';
  const [text, setText] = useState(committed);
  const lastCommitted = useRef(committed);
  useEffect(() => { if (committed !== lastCommitted.current) { lastCommitted.current = committed; setText(committed); } }, [committed]); // cleared from a chip / "Clear all"

  const label = (f: ListFilter): string => {
    const v = values[f.key];
    if (f.type === 'select') return `${f.label}: ${f.options.find((o) => o.value === v)?.label ?? v}`;
    if (f.type === 'multiselect') { const arr = v as string[]; return `${f.label}: ${arr.length <= 2 ? arr.map((x) => f.options.find((o) => o.value === x)?.label ?? x).join(', ') : `${arr.length} selected`}`; }
    if (f.type === 'dateRange') { const r = v as DateRange; return `${f.label}: ${r.start ?? '…'} → ${r.end ?? '…'}`; }
    return `${f.label}: “${v}”`;
  };

  const filtering = active.length > 0;
  const blocked = Boolean(status);
  const nothingYet = !blocked && !loading && !error && rows.length === 0 && !filtering;
  const noResults = !blocked && !loading && !error && rows.length === 0 && filtering;
  const tableCaption = caption ?? (typeof title === 'string' ? title : 'List');

  const statusMeta = status === 'offline'
    ? {
        title: 'You’re offline',
        description: `Check your internet connection and try loading ${noun} again.`,
        action: onRetry ? <Button onClick={onRetry}>Try again</Button> : undefined,
      }
    : status === 'denied'
      ? {
          title: 'Permission denied',
          description: `You don’t have access to view these ${noun}. Ask an administrator for permission.`,
          action: onRequestAccess ? <Button variant="soft" onClick={onRequestAccess}>Request access</Button> : onRetry ? <Button variant="outline" onClick={onRetry}>Try again</Button> : undefined,
        }
      : status === 'session-expired'
        ? {
            title: 'Session expired',
            description: `Your session has timed out. Sign in again to continue viewing ${noun}.`,
            action: onSignIn ? <Button onClick={onSignIn}>Sign in again</Button> : onRetry ? <Button onClick={onRetry}>Reload</Button> : undefined,
          }
        : null;

  return (
    <div {...scopeAttrs(scope)} className={cx('xu:flex xu:flex-col xu:gap-4 xu:text-fg', className)}>
      <PageHeader title={title} subtitle={subtitle} breadcrumb={breadcrumb} actions={actions} />

      {(filters.length > 0 || toolbar) && !blocked && !nothingYet && !(error && !filtering) && (
        <div role="search" aria-label={`Filter ${noun}`} className="xu:flex xu:flex-col xu:gap-3">
          <div className="xu:flex xu:flex-wrap xu:items-end xu:gap-3">
            {filters.map((f) => (
              <div key={f.key} className={cx('xu:min-w-0', f.type === 'search' ? 'xu:w-full xu:sm:w-72' : 'xu:w-full xu:sm:w-48')}>
                {f.type === 'search' ? (
                  <SearchInput
                    aria-label={f.label}
                    placeholder={f.placeholder ?? `Search ${noun}`}
                    value={text}
                    onValueChange={(v) => { setText(v); if (v === '') { lastCommitted.current = ''; set(f.key, undefined); } }}
                    debounceMs={350}
                    onSearch={(v) => { const t = v.trim(); lastCommitted.current = t; set(f.key, t || undefined); }}
                    loading={refreshing}
                  />
                ) : f.type === 'select' ? (
                  <Select aria-label={f.label} placeholder={f.label} value={typeof values[f.key] === 'string' ? (values[f.key] as string) : ''} onValueChange={(v) => set(f.key, v || undefined)} options={[{ value: '', label: f.allLabel ?? `All ${f.label.toLowerCase()}` }, ...f.options]} />
                ) : f.type === 'multiselect' ? (
                  <MultiSelect placeholder={f.label} options={f.options} value={(values[f.key] as string[] | undefined) ?? []} onValueChange={(v) => set(f.key, v.length ? v : undefined)} />
                ) : (
                  <DateRangePicker value={(values[f.key] as DateRange | undefined) ?? { start: null, end: null }} onValueChange={(v) => set(f.key, v.start || v.end ? v : undefined)} presets />
                )}
              </div>
            ))}
            {toolbar && <div className="xu:ml-auto xu:flex xu:items-center xu:gap-2">{toolbar}</div>}
          </div>
          {filtering && (
            <ul aria-label="Active filters" className="xu:m-0 xu:flex xu:list-none xu:flex-wrap xu:items-center xu:gap-2 xu:p-0">
              {active.map((f) => (
                <li key={f.key}>
                  <span className="xu:inline-flex xu:max-w-full xu:items-center xu:gap-1 xu:rounded-full xu:border xu:border-line xu:bg-field xu:py-0.5 xu:pl-3 xu:pr-1 xu:text-xs xu:font-medium">
                    <span className="xu:truncate">{label(f)}</span>
                    <button type="button" aria-label={`Remove filter ${f.label}`} onClick={() => set(f.key, undefined)} className="xu-focus xu:inline-flex xu:size-6 xu:items-center xu:justify-center xu:rounded-full xu:text-muted xu:hover:bg-accent-soft xu:hover:text-fg">
                      <svg className="xu:size-3" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
                    </button>
                  </span>
                </li>
              ))}
              <li><Button size="sm" variant="ghost" onClick={clearAll}>Clear all</Button></li>
            </ul>
          )}
        </div>
      )}

      {hasSelection && selected.length > 0 && !blocked && !loading && !error && (
        <div
          role="region"
          aria-label="Bulk actions"
          className="xu-surface xu-enter xu:flex xu:flex-wrap xu:items-center xu:justify-between xu:gap-3 xu:rounded-xl xu:px-4 xu:py-2.5 xu:shadow-xu-sm"
        >
          <div className="xu:flex xu:items-center xu:gap-2 xu:text-sm">
            <Badge variant="solid">{selected.length}</Badge>
            <span className="xu:font-medium">selected</span>
            <Button size="sm" variant="ghost" onClick={clearSelection}>Clear</Button>
          </div>
          {bulkActions && <div className="xu:flex xu:flex-wrap xu:items-center xu:gap-2">{bulkActions(selected, clearSelection)}</div>}
        </div>
      )}

      {status && statusMeta ? (
        <div className="xu-surface xu:rounded-2xl">
          <EmptyState
            kind={status}
            title={statusContent?.title ?? statusMeta.title}
            description={statusContent?.description ?? statusMeta.description}
            action={statusContent?.action ?? statusMeta.action}
            secondaryAction={statusContent?.secondaryAction}
          />
        </div>
      ) : nothingYet ? (
        <div className="xu-surface xu:rounded-2xl">
          <EmptyState title={emptyState?.title ?? `No ${noun} yet`} description={emptyState?.description ?? `When there are ${noun}, they will show up here.`} action={emptyState?.action} />
        </div>
      ) : (
        <Table
          caption={tableCaption}
          columns={columns}
          rows={rows}
          rowKey={rowKey}
          sort={sort}
          onSortChange={onSortChange}
          loading={loading}
          refreshing={refreshing}
          error={error}
          onRetry={onRetry}
          selectable={hasSelection}
          selectedKeys={hasSelection ? selected : undefined}
          onSelectedKeysChange={hasSelection ? setSelected : undefined}
          selectionLabel={selectionLabel}
          empty={noResults ? (
            <EmptyState
              kind="no-results"
              title={`No ${noun} match`}
              description={search && committed ? `Nothing matches “${committed}” with the other filters applied. Check the spelling or remove a filter.` : 'Try removing a filter or widening the date range.'}
              action={<Button size="sm" onClick={clearAll}>Clear all filters</Button>}
            />
          ) : undefined}
        />
      )}

      {footer && !blocked && !nothingYet && !error && <ListFooter noun={noun} {...footer} />}
      <div className="xu-sr-only" role="status" aria-live="polite">{status ? statusMeta?.title : loading ? 'Loading' : error ? 'Failed to load' : noResults ? `No ${noun} match` : refreshing ? 'Updating' : `${rows.length} ${noun} shown`}</div>
    </div>
  );
}
