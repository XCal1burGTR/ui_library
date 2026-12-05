import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Button } from '../Button/Button';
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog';

export interface RepeatableRowApi<T> {
  index: number;
  /** Replace this row. */
  update: (next: T) => void;
  remove: () => void;
}

export interface RepeatableListProps<T> extends ScopeProps {
  /** Heading above the rows ("Documents"). */
  legend: ReactNode;
  value?: T[];
  defaultValue?: T[];
  onValueChange?: (rows: T[]) => void;
  /** Creates a blank row for "Add another". */
  createItem: () => T;
  renderRow: (item: T, api: RepeatableRowApi<T>) => ReactNode;
  /** Row heading. A string gets the number added: "Document" → "Document 2". */
  rowTitle?: string | ((item: T, index: number) => ReactNode);
  /** Per-row header slot rendered beside the row title and before Remove (e.g. "Primary" toggle or badge). */
  rowHeader?: (item: T, api: RepeatableRowApi<T>) => ReactNode;
  /** Return true when the row has data: removing it then asks first. Default: always ask nothing. */
  isFilled?: (item: T) => boolean;
  min?: number;
  max?: number;
  addLabel?: string;
  /** Shown while there are no rows. */
  emptyText?: ReactNode;
  /** Adds the "Clear all" button. */
  clearable?: boolean;
  /** Error for the whole list ("Add at least one document"). */
  error?: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
  /** What a row is called in confirmations and aria labels. Default "row". */
  noun?: string;
  className?: string;
}

let uid = 0;
const nextKey = () => `r${++uid}`;

/** Add / remove / clear rows with a max, per-row titles, and a confirmation before dropping a row that has data. */
export function RepeatableList<T>(props: RepeatableListProps<T>) {
  const [scope, rest] = splitScope(props);
  const { legend, value, defaultValue = [], onValueChange, createItem, renderRow, rowTitle, rowHeader, isFilled, min = 0, max, addLabel = 'Add another', emptyText = 'Nothing added yet.', clearable, error, hint, disabled, noun = 'row', className } = rest;
  const [rows, setRows] = useControllableState<T[]>(value, defaultValue, onValueChange);
  // Stable keys, so inputs keep their state when an earlier row is removed.
  const keys = useRef<string[]>([]);
  while (keys.current.length < rows.length) keys.current.push(nextKey());
  if (keys.current.length > rows.length) keys.current.length = rows.length;

  const [confirm, setConfirm] = useState<{ kind: 'row'; index: number } | { kind: 'all' } | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const focusRow = useRef<number | 'add' | null>(null);

  useEffect(() => {
    const target = focusRow.current;
    focusRow.current = null;
    if (target === null) return;
    if (target === 'add') { addRef.current?.focus(); return; }
    const li = listRef.current?.children[target] as HTMLElement | undefined;
    li?.querySelector<HTMLElement>('input,select,textarea,button:not([data-xu-row-action])')?.focus();
  }, [rows.length]);

  const atMax = max !== undefined && rows.length >= max;
  const atMin = rows.length <= min;
  const add = () => { if (!atMax && !disabled) { focusRow.current = rows.length; setRows([...rows, createItem()]); } };
  const removeAt = (i: number) => {
    keys.current.splice(i, 1);
    focusRow.current = rows.length - 1 > 0 ? Math.min(i, rows.length - 2) : 'add';
    setRows(rows.filter((_, j) => j !== i));
  };
  const askRemove = (i: number) => (isFilled?.(rows[i]) ? setConfirm({ kind: 'row', index: i }) : removeAt(i));
  const keepMin = () => Array.from({ length: min }, () => createItem());
  const clearAll = () => { keys.current = []; focusRow.current = 'add'; setRows(keepMin()); };
  const anyFilled = rows.some((r) => isFilled?.(r));
  const title = (item: T, i: number) => (typeof rowTitle === 'function' ? rowTitle(item, i) : `${rowTitle ?? noun.charAt(0).toUpperCase() + noun.slice(1)} ${i + 1}`);

  return (
    <fieldset {...scopeAttrs(scope)} disabled={disabled} aria-invalid={error ? true : undefined} className={cx('xu:m-0 xu:min-w-0 xu:border-0 xu:p-0 xu:text-fg', className)}>
      <legend className="xu:mb-2 xu:flex xu:w-full xu:items-center xu:justify-between xu:gap-2 xu:p-0 xu:text-sm xu:font-medium">
        <span>{legend}{max !== undefined && <span className="xu:ml-2 xu:text-xs xu:font-normal xu:text-muted">{rows.length}/{max}</span>}</span>
        {clearable && rows.length > 0 && !disabled && (
          <button type="button" data-xu-row-action onClick={() => (anyFilled ? setConfirm({ kind: 'all' }) : clearAll())} className="xu-focus xu:rounded xu:px-1 xu:text-xs xu:font-medium xu:text-accent xu:underline-offset-4 xu:hover:underline xu:pointer-coarse:min-h-11">Clear all</button>
        )}
      </legend>

      {rows.length === 0 ? (
        <p className="xu:m-0 xu:rounded-xl xu:border xu:border-dashed xu:border-line xu:p-4 xu:text-center xu:text-sm xu:text-muted">{emptyText}</p>
      ) : (
        <ol ref={listRef} className="xu:m-0 xu:flex xu:list-none xu:flex-col xu:gap-3 xu:p-0">
          {rows.map((item, i) => {
            const api: RepeatableRowApi<T> = {
              index: i,
              update: (next) => setRows(rows.map((r, j) => (j === i ? next : r))),
              remove: () => askRemove(i),
            };
            return (
              <li key={keys.current[i]} className={cx('xu-surface xu:rounded-2xl xu:border xu:p-4', error ? 'xu:border-danger' : 'xu:border-line')}>
                <div className="xu:mb-3 xu:flex xu:flex-wrap xu:items-center xu:justify-between xu:gap-2">
                  <h4 className="xu:m-0 xu:min-w-0 xu:truncate xu:text-sm xu:font-semibold">{title(item, i)}</h4>
                  <div className="xu:ml-auto xu:flex xu:flex-wrap xu:items-center xu:gap-2">
                    {rowHeader?.(item, api)}
                    <Button
                      type="button"
                      data-xu-row-action
                      size="sm"
                      variant="ghost"
                      danger
                      disabled={atMin || disabled}
                      aria-label={`Remove ${typeof rowTitle === 'string' ? rowTitle : noun} ${i + 1}`}
                      onClick={() => askRemove(i)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
                {renderRow(item, api)}
              </li>
            );
          })}
        </ol>
      )}

      {error ? <p role="alert" className="xu:m-0 xu:mt-2 xu:text-sm xu:text-danger">{error}</p> : hint ? <p className="xu:m-0 xu:mt-2 xu:text-xs xu:text-muted">{hint}</p> : null}

      <div className="xu:mt-3 xu:flex xu:flex-wrap xu:items-center xu:gap-3">
        <Button ref={addRef} type="button" variant="outline" size="sm" disabled={atMax || disabled} onClick={add} leadingIcon={<span aria-hidden="true">+</span>}>
          {rows.length === 0 ? addLabel.replace(/ another$/i, '') || addLabel : addLabel}
        </Button>
        {atMax && <span className="xu:text-xs xu:text-muted">Maximum of {max} reached.</span>}
      </div>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(o) => !o && setConfirm(null)}
        danger
        title={confirm?.kind === 'all' ? `Remove all ${noun}s?` : `Remove this ${noun}?`}
        description={confirm?.kind === 'all' ? `Everything you entered in these ${rows.length} ${noun}s will be lost.` : `What you entered in ${confirm?.kind === 'row' ? String(title(rows[confirm.index], confirm.index)) : 'this row'} will be lost.`}
        confirmLabel="Remove"
        cancelLabel="Keep"
        onConfirm={() => { if (confirm?.kind === 'row') removeAt(confirm.index); else clearAll(); setConfirm(null); }}
      />
    </fieldset>
  );
}
