import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { AnchoredPopup } from '../../utils/AnchoredPopup';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { useFieldProps } from '../FormField/FormField';
import { fieldBase, fieldBorder, fieldSizes } from '../Input/Input';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface ComboboxProps extends ScopeProps {
  options: ComboboxOption[];
  /** Selected option value (controlled). */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Fires on every keystroke — use it to fetch options from a server. */
  onInputChange?: (query: string) => void;
  /**
   * Async search: called (debounced) with what the user typed, and once with '' when the list opens. Fetch and pass the
   * results as `options` + `loading`. Implies `filter={false}`.
   */
  onSearch?: (query: string) => void;
  /** Wait this long after the last keystroke before `onSearch`. Default 250 ms. */
  searchDelay?: number;
  /** Don't call `onSearch` until the query is at least this long (shows `minCharsText`). Default 0. */
  minChars?: number;
  /** Turn off built-in filtering when `options` already come filtered from a server. */
  filter?: boolean;
  /** The last search failed: shown in the list with a "Try again" button (needs `onRetry`). */
  error?: ReactNode;
  onRetry?: () => void;
  /**
   * A row under the options: "Create new", "Can't find them?"… Pass a node, or a function that gets the typed text
   * and a `close` helper, e.g. `({ query, close }) => <button onClick={() => { create(query); close(); }}>Create “{query}”</button>`.
   */
  footer?: ReactNode | ((ctx: { query: string; close: () => void }) => ReactNode);
  /** Options visible before the list scrolls. Default 6. */
  visibleItems?: number;
  placeholder?: string;
  /** Shows "Loading…" in the list while options are being fetched. */
  loading?: boolean;
  /** Message when nothing matches. */
  emptyText?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  id?: string;
  name?: string;
  'aria-describedby'?: string;
  'aria-label'?: string;
  className?: string;
}

/**
 * Searchable select following the WAI-ARIA 1.2 combobox pattern:
 * ↓/↑ move, Enter picks, Esc closes (then clears), Home/End jump, typing filters.
 * DOM focus never leaves the input; the highlighted option is announced via aria-activedescendant.
 */
export function Combobox(props: ComboboxProps) {
  const [scope, rest] = splitScope(props);
  const {
    options, value, defaultValue = null, onValueChange, onInputChange, onSearch, searchDelay = 250, minChars = 0, filter: filterProp = true, error, onRetry, footer, visibleItems = 6, placeholder, loading,
    emptyText = 'No matches', size = 'md', className, name, 'aria-label': ariaLabel,
  } = rest;
  const field = useFieldProps(rest);
  const { invalid, success, ...fieldAttrs } = field;
  const uid = useId();
  const listId = `${uid}-list`;

  const [selected, setSelected] = useControllableState<string | null>(value, defaultValue, onValueChange);
  const filter = onSearch ? false : filterProp;
  // Server results replace `options`: remember the picked one so its label stays in the box.
  const [picked, setPicked] = useState<ComboboxOption | null>(null);
  const selectedOption = options.find((o) => o.value === selected) ?? (picked && picked.value === selected ? picked : null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null); // null = show the selected label
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef(onSearch);
  searchRef.current = onSearch;

  const text = query ?? selectedOption?.label ?? '';
  const shown = useMemo(() => {
    if (error) return []; // the options on hand belong to an earlier query: don't present them as this one's results
    if (!filter || query === null || query === '') return options;
    const q = query.toLowerCase();
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query, filter, error]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  // Debounced server search: every keystroke after `searchDelay` of quiet, and once when the list opens.
  useEffect(() => {
    if (!open || !searchRef.current) return;
    const q = query ?? '';
    if (q.length < minChars) return;
    const t = setTimeout(() => searchRef.current?.(q), query === null ? 0 : searchDelay);
    return () => clearTimeout(t);
  }, [query, open, searchDelay, minChars]);

  const choose = (o: ComboboxOption) => {
    if (o.disabled) return;
    setPicked(o);
    setSelected(o.value);
    setQuery(null);
    setOpen(false);
  };
  const close = () => {
    setOpen(false);
    setQuery(null); // snap the text back to the selected label
  };

  const move = (dir: 1 | -1) => {
    if (!shown.length) return;
    let i = active;
    for (let n = 0; n < shown.length; n++) {
      i = (i + dir + shown.length) % shown.length;
      if (!shown[i].disabled) break;
    }
    setActive(i);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); if (!open) setOpen(true); else move(1); break;
      case 'ArrowUp': e.preventDefault(); if (!open) setOpen(true); else move(-1); break;
      case 'Home': if (open) { e.preventDefault(); setActive(0); } break;
      case 'End': if (open) { e.preventDefault(); setActive(Math.max(shown.length - 1, 0)); } break;
      case 'Enter': if (open && shown[active]) { e.preventDefault(); choose(shown[active]); } break;
      case 'Escape':
        if (open) { e.preventDefault(); close(); }
        else if (selected) { e.preventDefault(); setSelected(null); setQuery(null); } // second Esc clears, and stays in the dialog
        break;
      case 'Tab': close(); break;
    }
  };

  const activeId = open && shown[active] ? `${uid}-opt-${active}` : undefined;

  return (
    <div ref={anchorRef} {...scopeAttrs(scope)} className={cx('xu:relative xu:w-full', className)} onBlur={(e) => { const to = e.relatedTarget as Node | null; if (!e.currentTarget.contains(to) && !popRef.current?.contains(to)) close(); }}>
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeId}
        aria-label={ariaLabel}
        {...fieldAttrs}
        placeholder={placeholder}
        value={text}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); onInputChange?.(e.target.value); }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className={cx(fieldBase, fieldBorder(invalid, success), fieldSizes[size], 'xu:pr-10')}
      />
      {name && <input type="hidden" name={name} value={selected ?? ''} />}
      <button
        type="button"
        tabIndex={-1}
        aria-label={open ? 'Close options' : 'Show options'}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => { setOpen((o) => !o); inputRef.current?.focus(); }}
        className="xu:absolute xu:inset-y-0 xu:right-0 xu:flex xu:w-10 xu:items-center xu:justify-center xu:text-muted"
      >
        <svg className={cx('xu:size-4 xu:transition-transform xu:motion-reduce:transition-none', open && 'xu:rotate-180')} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <AnchoredPopup {...scope} anchorRef={anchorRef} popupRef={popRef} matchWidth>
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={ariaLabel ?? 'Options'}
            style={{ maxHeight: `calc(${Math.max(1, visibleItems)} * var(--xu-opt-h) + 0.5rem)` }}
            className="xu-scroll xu:m-0 xu:min-h-0 xu:list-none xu:overflow-y-auto xu:overflow-x-hidden xu:p-1 xu:[--xu-opt-h:2.5rem] xu:pointer-coarse:[--xu-opt-h:3rem]"
          >
            {shown.map((o, i) => (
              <li
                key={o.value}
                id={`${uid}-opt-${i}`}
                role="option"
                aria-selected={o.value === selected}
                aria-disabled={o.disabled || undefined}
                data-active={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(o)}
                onMouseMove={() => setActive(i)}
                style={{ minHeight: 'var(--xu-opt-h)' }}
                className={cx(
                  'xu:flex xu:cursor-pointer xu:flex-col xu:justify-center xu:rounded-lg xu:px-3 xu:py-1.5 xu:text-sm xu:text-fg',
                  i === active && 'xu:bg-accent-soft',
                  o.value === selected && 'xu:font-semibold xu:text-accent',
                  o.disabled && 'xu:cursor-not-allowed xu:opacity-50',
                )}
              >
                {o.label}
                {o.description && <span className="xu:text-xs xu:font-normal xu:text-muted">{o.description}</span>}
              </li>
            ))}
            {error && !loading && (
              <li role="presentation" className="xu:flex xu:items-center xu:justify-between xu:gap-3 xu:px-3 xu:py-3 xu:text-sm xu:text-danger">
                <span>{error}</span>
                {onRetry && <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onRetry} className="xu-focus xu:shrink-0 xu:rounded xu:px-2 xu:py-1 xu:text-xs xu:font-semibold xu:text-accent xu:hover:underline">Try again</button>}
              </li>
            )}
            {!error && minChars > 0 && (query ?? '').length < minChars && <li role="presentation" className="xu:px-3 xu:py-3 xu:text-sm xu:text-muted">Type at least {minChars} characters.</li>}
            {!error && !shown.length && !loading && (query ?? '').length >= minChars && <li role="presentation" className="xu:px-3 xu:py-3 xu:text-sm xu:text-muted">{emptyText}</li>}
            {loading && <li role="presentation" className="xu:px-3 xu:py-3 xu:text-sm xu:text-muted">Loading…</li>}
          </ul>
          {footer && (
            <div onMouseDown={(e) => e.preventDefault()} className="xu:border-t xu:border-line xu:p-1">
              {typeof footer === 'function' ? footer({ query: query ?? '', close }) : footer}
            </div>
          )}
        </AnchoredPopup>
      )}

      {/* Announces result counts without moving focus. */}
      <div className="xu-sr-only" role="status" aria-live="polite">
        {open ? (loading ? 'Loading results' : shown.length ? `${shown.length} result${shown.length === 1 ? '' : 's'} available` : emptyText) : ''}
      </div>
    </div>
  );
}
