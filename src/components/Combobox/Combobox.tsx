import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useControllableState } from '../../hooks';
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
  /** Turn off built-in filtering when `options` already come filtered from a server. */
  filter?: boolean;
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
    options, value, defaultValue = null, onValueChange, onInputChange, filter = true, placeholder, loading,
    emptyText = 'No matches', size = 'md', className, name, 'aria-label': ariaLabel,
  } = rest;
  const field = useFieldProps(rest);
  const { invalid, success, ...fieldAttrs } = field;
  const uid = useId();
  const listId = `${uid}-list`;

  const [selected, setSelected] = useControllableState<string | null>(value, defaultValue, onValueChange);
  const selectedOption = options.find((o) => o.value === selected) ?? null;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null); // null = show the selected label
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const text = query ?? selectedOption?.label ?? '';
  const shown = useMemo(() => {
    if (!filter || query === null || query === '') return options;
    const q = query.toLowerCase();
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query, filter]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const choose = (o: ComboboxOption) => {
    if (o.disabled) return;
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
        else if (selected) { setSelected(null); setQuery(null); } // second Esc clears
        break;
      case 'Tab': close(); break;
    }
  };

  const activeId = open && shown[active] ? `${uid}-opt-${active}` : undefined;

  return (
    <div {...scopeAttrs(scope)} className={cx('xu:relative xu:w-full', className)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) close(); }}>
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
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={ariaLabel ?? 'Options'}
          className="xu-surface xu:absolute xu:left-0 xu:right-0 xu:top-full xu:z-50 xu:mt-1 xu-scroll xu-pop xu:max-h-60 xu:list-none xu:overflow-y-auto xu:rounded-xl xu:p-1 xu:shadow-xu-lg"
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
              className={cx(
                'xu:flex xu:min-h-10 xu:cursor-pointer xu:flex-col xu:justify-center xu:rounded-lg xu:px-3 xu:py-1.5 xu:text-sm xu:text-fg xu:pointer-coarse:min-h-12',
                i === active && 'xu:bg-accent-soft',
                o.value === selected && 'xu:font-semibold xu:text-accent',
                o.disabled && 'xu:cursor-not-allowed xu:opacity-50',
              )}
            >
              {o.label}
              {o.description && <span className="xu:text-xs xu:font-normal xu:text-muted">{o.description}</span>}
            </li>
          ))}
          {!shown.length && !loading && <li role="presentation" className="xu:px-3 xu:py-3 xu:text-sm xu:text-muted">{emptyText}</li>}
          {loading && <li role="presentation" className="xu:px-3 xu:py-3 xu:text-sm xu:text-muted">Loading…</li>}
        </ul>
      )}

      {/* Announces result counts without moving focus. */}
      <div className="xu-sr-only" role="status" aria-live="polite">
        {open ? (loading ? 'Loading results' : shown.length ? `${shown.length} result${shown.length === 1 ? '' : 's'} available` : emptyText) : ''}
      </div>
    </div>
  );
}
