import { Children, forwardRef, isValidElement, useEffect, useId, useImperativeHandle, useMemo, useRef, useState, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { useFieldProps } from '../FormField/FormField';
import { AnchoredPopup } from '../../utils/AnchoredPopup';
import { fieldBase, fieldBorder, fieldSizes } from '../Input/Input';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends ScopeProps {
  /** Options as data. Or pass <option> children instead. */
  options?: SelectOption[];
  /** Shown in the field while nothing is selected. */
  placeholder?: string;
  /** Selected value (controlled). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: 'sm' | 'md' | 'lg';
  /** How many options show before the list scrolls. Default 6. */
  visibleItems?: number;
  /**
   * Search box at the top of the list. `'auto'` (default) shows it only when there are more options than `visibleItems`;
   * `true` / `false` force it on / off.
   */
  searchable?: boolean | 'auto';
  searchPlaceholder?: string;
  /** Shown when the search matches nothing. */
  emptyText?: string;
  /** `ghost` is a borderless, content-width trigger for toolbars and headers (the calendar's month / year). Default `field`. */
  variant?: 'field' | 'ghost';
  invalid?: boolean;
  success?: boolean;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  /** Submits the value with a surrounding <form>. */
  name?: string;
  'aria-describedby'?: string;
  'aria-label'?: string;
  className?: string;
  /** <option> elements, as an alternative to `options`. */
  children?: ReactNode;
}

function optionsFromChildren(children: ReactNode): SelectOption[] {
  const out: SelectOption[] = [];
  Children.forEach(children, (c) => {
    if (!isValidElement(c) || c.type !== 'option') return;
    const p = (c as ReactElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>).props;
    const label = Children.toArray(p.children).join('');
    out.push({ value: String(p.value ?? label), label, disabled: p.disabled });
  });
  return out;
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * Custom select that shares the Combobox popup look on every device. Shows `visibleItems` (6) options, then scrolls;
 * with more options than that it gets a search box.
 * Enter/Space/↓ open, ↑/↓ move, Enter picks, Esc closes, Home/End jump, typing jumps to a match (or filters, with the search box).
 */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(props, ref) {
  const [scope, rest] = splitScope(props);
  const {
    options: optionsProp, placeholder, size = 'md', className, children, value, defaultValue = '', onValueChange,
    name, 'aria-label': ariaLabel, visibleItems = 6, searchable = 'auto', searchPlaceholder = 'Search…', emptyText = 'No matches', variant = 'field',
  } = rest;
  const { invalid, success, id, disabled, required, ...fieldAttrs } = useFieldProps(rest);
  const uid = useId();
  const listId = `${uid}-list`;
  const options = useMemo(() => optionsProp ?? optionsFromChildren(children), [optionsProp, children]);

  const withSearch = searchable === 'auto' ? options.length > visibleItems : searchable;
  const [selected, setSelected] = useControllableState<string>(value, defaultValue, onValueChange);
  const selectedIndex = options.findIndex((o) => o.value === selected);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState('');
  const btnRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => btnRef.current as HTMLButtonElement);
  const listRef = useRef<HTMLUListElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  // With a search box the list is what matches; each row keeps its index in `options` for ids and selection.
  const shown = useMemo(() => {
    const q = norm(query.trim());
    return q ? options.filter((o) => norm(o.label).includes(q)) : options;
  }, [options, query]);
  const typed = useRef({ text: '', at: 0 });

  const openList = () => {
    setQuery('');
    setActive(selectedIndex >= 0 ? selectedIndex : Math.max(options.findIndex((o) => !o.disabled), 0));
    setOpen(true);
  };
  const closeList = (refocus = true) => {
    setOpen(false);
    if (refocus) btnRef.current?.focus();
  };
  useEffect(() => { if (open && withSearch) searchRef.current?.focus({ preventScroll: true }); }, [open, withSearch]);
  useEffect(() => { setActive((a) => Math.min(a, Math.max(shown.length - 1, 0))); }, [shown.length]);
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const choose = (o: SelectOption) => {
    if (o.disabled) return;
    setSelected(o.value);
    closeList();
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
  const jump = (to: number, dir: 1 | -1) => {
    let i = to;
    while (shown[i]?.disabled && i + dir >= 0 && i + dir < shown.length) i += dir;
    if (shown[i]) setActive(i);
  };

  /** Keys shared by the trigger and the search box. Returns true when the key was handled. */
  const navKey = (e: KeyboardEvent<HTMLElement>, typing: boolean): boolean => {
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); if (!open) openList(); else move(1); return true;
      case 'ArrowUp': e.preventDefault(); if (!open) openList(); else move(-1); return true;
      case 'Home': if (open && !typing) { e.preventDefault(); jump(0, 1); return true; } return false;
      case 'End': if (open && !typing) { e.preventDefault(); jump(shown.length - 1, -1); return true; } return false;
      case 'PageDown': if (open) { e.preventDefault(); jump(Math.min(active + visibleItems, shown.length - 1), -1); return true; } return false;
      case 'PageUp': if (open) { e.preventDefault(); jump(Math.max(active - visibleItems, 0), 1); return true; } return false;
      case 'Enter':
        if (e.nativeEvent.isComposing) return false; // IME confirming text
        e.preventDefault();
        if (!open) openList(); else if (shown[active]) choose(shown[active]);
        return true;
      case 'Escape': if (open) { e.preventDefault(); e.stopPropagation(); closeList(); return true; } return false;
      case 'Tab': setOpen(false); return true;
    }
    return false;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' && !typed.current.text) { e.preventDefault(); if (!open) openList(); else if (shown[active]) choose(shown[active]); return; }
    if (navKey(e, false) || e.key === ' ') return;
    // Typeahead (no search box): jump to the next option starting with what was typed.
    if (!withSearch && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now();
      typed.current.text = now - typed.current.at > 600 ? e.key : typed.current.text + e.key;
      typed.current.at = now;
      const q = typed.current.text.toLowerCase();
      const start = open ? active : Math.max(selectedIndex, 0);
      for (let n = 0; n < options.length; n++) {
        const i = (start + (q.length === 1 ? n + 1 : n)) % options.length;
        if (!options[i].disabled && options[i].label.toLowerCase().startsWith(q)) {
          if (open) setActive(i); else setSelected(options[i].value);
          break;
        }
      }
    }
  };

  const activeId = open && shown[active] ? `${uid}-opt-${shown[active].value}` : undefined;

  return (
    <div ref={anchorRef} {...scopeAttrs(scope)} className={cx('xu:relative', variant === 'ghost' ? 'xu:w-auto' : 'xu:w-full', className)} onBlur={(e) => { const to = e.relatedTarget as Node | null; if (!e.currentTarget.contains(to) && !popRef.current?.contains(to)) setOpen(false); }}>
      <button
        ref={btnRef}
        type="button"
        role={withSearch ? undefined : 'combobox'}
        id={id}
        disabled={disabled}
        aria-required={required || undefined}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listId : undefined}
        aria-activedescendant={withSearch ? undefined : activeId}
        aria-label={ariaLabel}
        {...fieldAttrs}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={
          variant === 'ghost'
            ? cx('xu-focus xu:inline-flex xu:h-9 xu:cursor-pointer xu:items-center xu:gap-1 xu:rounded-lg xu:bg-transparent xu:px-2 xu:text-sm xu:font-semibold xu:text-fg xu:transition-colors xu:hover:bg-accent-soft xu:aria-expanded:bg-accent-soft xu:pointer-coarse:h-11 xu:disabled:cursor-not-allowed xu:disabled:opacity-50')
            : cx(fieldBase, fieldBorder(invalid, success), fieldSizes[size], 'xu:flex xu:items-center xu:pr-10 xu:text-left xu:cursor-pointer')
        }
      >
        <span className={cx('xu:truncate', !selectedOption && 'xu:text-muted')}>{selectedOption?.label ?? placeholder ?? ''}</span>
        <svg
          className={cx(
            'xu:size-4 xu:text-muted xu:transition-transform xu:motion-reduce:transition-none',
            variant === 'ghost' ? 'xu:shrink-0' : 'xu:pointer-events-none xu:absolute xu:right-3 xu:top-1/2 xu:-translate-y-1/2',
            open && 'xu:rotate-180',
          )}
          viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"
        >
          <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {name && <input type="hidden" name={name} value={selected} disabled={disabled} />}

      {open && (
        <AnchoredPopup {...scope} anchorRef={anchorRef} popupRef={popRef} matchWidth={variant !== 'ghost'} minWidth={variant === 'ghost' ? '9rem' : undefined} align={variant === 'ghost' ? 'end' : 'start'}>
          {withSearch && (
            <div className="xu:border-b xu:border-line xu:p-2">
              <input
                ref={searchRef}
                type="text"
                role="combobox"
                autoComplete="off"
                aria-expanded="true"
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={activeId}
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                onKeyDown={(e) => { navKey(e, true); }}
                className="xu:h-9 xu:w-full xu:rounded-lg xu:border xu:border-line xu:bg-field xu:px-3 xu:text-sm xu:text-fg xu:outline-none xu:placeholder:text-muted xu:focus-visible:border-accent xu:pointer-coarse:h-11"
              />
            </div>
          )}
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
                id={`${uid}-opt-${o.value}`}
                role="option"
                aria-selected={o.value === selected}
                aria-disabled={o.disabled || undefined}
                data-active={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(o)}
                onMouseMove={() => i !== active && setActive(i)}
                style={{ minHeight: 'var(--xu-opt-h)' }}
                className={cx(
                  'xu:flex xu:cursor-pointer xu:flex-col xu:justify-center xu:rounded-lg xu:px-3 xu:py-1.5 xu:text-sm xu:text-fg',
                  i === active && 'xu:bg-accent-soft',
                  o.value === selected && 'xu:font-semibold xu:text-accent',
                  o.disabled && 'xu:cursor-not-allowed xu:opacity-50',
                )}
              >
                {o.label}
              </li>
            ))}
            {!shown.length && <li role="presentation" className="xu:px-3 xu:py-3 xu:text-sm xu:text-muted">{options.length ? emptyText : 'No options'}</li>}
          </ul>
          {withSearch && <div className="xu-sr-only" role="status" aria-live="polite">{shown.length ? `${shown.length} option${shown.length === 1 ? '' : 's'}` : emptyText}</div>}
        </AnchoredPopup>
      )}
    </div>
  );
});
