import { forwardRef, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { useFieldProps } from '../FormField/FormField';
import { Input, StatusIcon, fieldBase, fieldBorder, fieldSizes, type InputProps } from '../Input/Input';

const iconBtn =
  'xu-focus xu:pointer-events-auto xu:inline-flex xu:size-8 xu:items-center xu:justify-center xu:rounded-md xu:text-muted xu:transition-colors xu:hover:text-fg xu:pointer-coarse:size-11';

/* ---------------- PasswordInput ---------------- */
export type PasswordInputProps = Omit<InputProps, 'type' | 'trailing'> & { showLabel?: string; hideLabel?: string };

/** Password field with a show / hide button. The button is a real toggle (aria-pressed), reachable by keyboard. */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { showLabel = 'Show password', hideLabel = 'Hide password', autoComplete = 'current-password', ...props }, ref,
) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      ref={ref}
      {...props}
      autoComplete={autoComplete}
      type={visible ? 'text' : 'password'}
      trailing={
        <button type="button" className={iconBtn} aria-pressed={visible} aria-label={visible ? hideLabel : showLabel} onClick={() => setVisible((v) => !v)}>
          <svg className="xu:size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="M4 4l16 16" />}
          </svg>
        </button>
      }
    />
  );
});

/* ---------------- SearchInput ---------------- */
export interface SearchInputProps extends Omit<InputProps, 'type' | 'trailing' | 'leading' | 'value' | 'defaultValue' | 'onChange'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called on Enter, and after `debounceMs` of no typing when that is set. */
  onSearch?: (value: string) => void;
  debounceMs?: number;
  /** Show a spinner while results load. */
  loading?: boolean;
  clearLabel?: string;
  /**
   * Search expand: start as a search icon button that widens into the field when pressed. The field opens over the
   * content on its inline-start side, so nothing around it moves. It folds back when it loses focus while empty, or on
   * Escape while empty.
   */
  expandable?: boolean;
  /** Width of the opened field when `expandable`. Default "16rem". */
  expandedWidth?: string;
  /** Name of the icon button when `expandable` and closed. Default "Search". */
  expandLabel?: string;
}

const searchIcon = <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="m13.5 13.5 3.5 3.5" /></svg>;

/** Search field: magnifier, clear button, Esc to clear, Enter or debounced `onSearch`. */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(props, ref) {
  const {
    value, defaultValue = '', onValueChange, onSearch, debounceMs, loading, clearLabel = 'Clear search', placeholder = 'Search…', onKeyDown,
    expandable, expandedWidth = '16rem', expandLabel = 'Search', ...rest
  } = props;
  const [text, setText] = useControllableState<string>(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const setInputRef = (el: HTMLInputElement | null) => {
    inputRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };
  const expanded = !expandable || open || text !== '';
  useEffect(() => { if (expandable && open) inputRef.current?.focus(); }, [expandable, open]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const searchRef = useRef(onSearch);
  searchRef.current = onSearch;

  useEffect(() => {
    if (debounceMs === undefined) return;
    timer.current = setTimeout(() => searchRef.current?.(text), debounceMs);
    return () => clearTimeout(timer.current);
  }, [text, debounceMs]);

  const clear = () => { setText(''); onSearch?.(''); };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.key === 'Enter') onSearch?.(text);
    if (e.key === 'Escape' && text) { e.preventDefault(); clear(); }
    else if (e.key === 'Escape' && expandable) { e.preventDefault(); setOpen(false); toggleRef.current?.focus(); }
  };

  const sizeClass = rest.size === 'sm' ? 'xu-search-x-sm' : rest.size === 'lg' ? 'xu-search-x-lg' : undefined;
  if (expandable && !expanded) {
    return (
      <span className={cx('xu-search-x', sizeClass)}>
        <button ref={toggleRef} type="button" aria-label={expandLabel} aria-expanded={false} onClick={() => setOpen(true)} className="xu-search-x-btn xu-focus">
          {searchIcon}
        </button>
      </span>
    );
  }

  const field = (
    <Input
      ref={setInputRef}
      {...rest}
      onBlur={(e) => { rest.onBlur?.(e); if (expandable && !e.currentTarget.value) setOpen(false); }}
      type="search"
      role="searchbox"
      enterKeyHint="search"
      placeholder={placeholder}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onKeyDown={key}
      aria-busy={loading || undefined}
      className={cx('xu:[&::-webkit-search-cancel-button]:hidden', rest.className)}
      leading={searchIcon}
      trailing={
        loading ? (
          <svg className="xu:size-4 xu:motion-safe:animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        ) : text ? (
          <button type="button" className={iconBtn} aria-label={clearLabel} onClick={clear}>
            <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
          </button>
        ) : null
      }
    />
  );
  return expandable ? (
    <span className={cx('xu-search-x', sizeClass)} style={{ '--xu-search-w': expandedWidth } as CSSProperties}>
      <span className="xu-search-x-field">{field}</span>
    </span>
  ) : field;
});

/* ---------------- NumberInput ---------------- */
export interface NumberInputProps extends ScopeProps {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Decimal places kept when stepping or leaving the field. Default: those of `step`. */
  precision?: number;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  invalid?: boolean;
  success?: boolean;
  required?: boolean;
  id?: string;
  name?: string;
  placeholder?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  decrementLabel?: string;
  incrementLabel?: string;
  className?: string;
}

const decimals = (n: number) => (String(n).split('.')[1] ?? '').length;

/** Number field with − / + buttons, arrow keys, min / max clamping and a spinbutton role. */
export function NumberInput(props: NumberInputProps) {
  const [scope, rest] = splitScope(props);
  const { value, defaultValue = null, onValueChange, min, max, step = 1, precision, size = 'md', name, placeholder, decrementLabel = 'Decrease', incrementLabel = 'Increase', className } = rest;
  const { invalid, success, ...field } = useFieldProps(rest);
  const [num, setNum] = useControllableState<number | null>(value, defaultValue, onValueChange);
  const places = precision ?? decimals(step);
  const [text, setText] = useState(num === null ? '' : num.toFixed(places));
  const editing = useRef(false);

  useEffect(() => { if (!editing.current) setText(num === null ? '' : num.toFixed(places)); }, [num, places]);

  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, Number(n.toFixed(places))));
  const commit = (raw: string) => {
    editing.current = false;
    const parsed = raw.trim() === '' ? null : Number(raw.replace(',', '.'));
    if (parsed === null || Number.isNaN(parsed)) { setNum(null); setText(''); return; }
    const next = clamp(parsed);
    setNum(next);
    setText(next.toFixed(places));
  };
  const bump = (dir: 1 | -1, mult = 1) => { editing.current = false; setNum(clamp((num ?? (min ?? 0)) + dir * step * mult)); };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); bump(1, e.shiftKey ? 10 : 1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); bump(-1, e.shiftKey ? 10 : 1); }
    else if (e.key === 'Enter') commit(text);
  };

  const btn = 'xu-focus xu:inline-flex xu:shrink-0 xu:items-center xu:justify-center xu:text-fg xu:transition-colors xu:hover:bg-accent-soft xu:disabled:cursor-not-allowed xu:disabled:opacity-40 xu:motion-safe:active:scale-90';
  const dim = size === 'sm' ? 'xu:w-9 xu:pointer-coarse:w-11' : size === 'lg' ? 'xu:w-12' : 'xu:w-10 xu:pointer-coarse:w-11';
  const atMin = min !== undefined && num !== null && num <= min;
  const atMax = max !== undefined && num !== null && num >= max;

  return (
    <div {...scopeAttrs(scope)} className={cx('xu:w-full', className)}>
      <div className={cx(fieldBase, fieldBorder(invalid, success), fieldSizes[size], 'xu:flex xu:items-stretch xu:overflow-hidden xu:p-0 xu:focus-within:border-accent xu:focus-within:shadow-[0_0_0_4px_var(--xu-accent-soft)]')}>
        <button type="button" tabIndex={-1} aria-label={decrementLabel} disabled={field.disabled || atMin} onClick={() => bump(-1)} className={cx(btn, dim)}>
          <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 10h10" /></svg>
        </button>
        <input
          {...field}
          aria-label={rest['aria-label']}
          type="text"
          inputMode={places > 0 ? 'decimal' : 'numeric'}
          role="spinbutton"
          aria-valuenow={num ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          placeholder={placeholder}
          value={text}
          onFocus={() => { editing.current = true; }}
          onChange={(e) => setText(e.target.value.replace(/[^\d.,-]/g, ''))}
          onBlur={(e) => commit(e.target.value)}
          onKeyDown={key}
          className="xu:min-w-0 xu:flex-1 xu:bg-transparent xu:text-center xu:tabular-nums xu:text-fg xu:outline-none xu:placeholder:text-muted"
        />
        <button type="button" tabIndex={-1} aria-label={incrementLabel} disabled={field.disabled || atMax} onClick={() => bump(1)} className={cx(btn, dim)}>
          <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 10h10M10 5v10" /></svg>
        </button>
      </div>
      {name && <input type="hidden" name={name} value={num ?? ''} />}
    </div>
  );
}

/* ---------------- TagsInput ---------------- */
export interface TagsInputProps extends ScopeProps {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  placeholder?: string;
  /** Maximum number of tags. */
  max?: number;
  /** Return an error message to reject a tag (e.g. "Not a valid email"). */
  validate?: (tag: string) => string | undefined;
  /** Characters that also add the tag (Enter always does). Default `,`. */
  separators?: string[];
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  invalid?: boolean;
  success?: boolean;
  required?: boolean;
  id?: string;
  name?: string;
  'aria-describedby'?: string;
  className?: string;
}

/** Type and press Enter or comma to add; Backspace removes the last tag; paste a list to add many. */
export function TagsInput(props: TagsInputProps) {
  const [scope, rest] = splitScope(props);
  const { value, defaultValue = [], onValueChange, placeholder = 'Add a tag…', max, validate, separators = [','], size = 'md', name, className } = rest;
  const { invalid, success, id, disabled, ...field } = useFieldProps(rest);
  const [tags, setTags] = useControllableState<string[]>(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState('');
  const [problem, setProblem] = useState<string>();
  const [said, setSaid] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const full = max !== undefined && tags.length >= max;

  const add = (raw: string) => {
    const parts = raw.split(new RegExp(`[${separators.map((s) => s.replace(/[\\\]^-]/g, '\\$&')).join('')}\\n]`)).map((t) => t.trim()).filter(Boolean);
    let next = [...tags];
    for (const t of parts) {
      if (max !== undefined && next.length >= max) { setProblem(`You can add up to ${max}.`); break; }
      if (next.some((x) => x.toLowerCase() === t.toLowerCase())) { setProblem(`"${t}" is already added.`); continue; }
      const err = validate?.(t);
      if (err) { setProblem(err); continue; }
      setProblem(undefined);
      next = [...next, t];
    }
    if (next.length !== tags.length) { setTags(next); setSaid(`Added ${next[next.length - 1]}. ${next.length} total.`); }
    setDraft('');
  };
  const remove = (i: number) => {
    setSaid(`Removed ${tags[i]}.`);
    setTags(tags.filter((_, j) => j !== i));
    setProblem(undefined);
    inputRef.current?.focus();
  };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); if (draft.trim()) add(draft); }
    else if (separators.includes(e.key)) { e.preventDefault(); if (draft.trim()) add(draft); }
    else if (e.key === 'Backspace' && !draft && tags.length) remove(tags.length - 1);
  };
  const msgId = `${id}-msg`;
  const bad = invalid || Boolean(problem);

  return (
    <div {...scopeAttrs(scope)} className={cx('xu:w-full', className)}>
      <div
        onClick={() => inputRef.current?.focus()}
        className={cx(
          fieldBase, fieldBorder(bad, success), 'xu:flex xu:h-auto xu:min-h-10 xu:cursor-text xu:flex-wrap xu:items-center xu:gap-1.5 xu:py-1.5 xu:px-2.5 xu:focus-within:border-accent xu:focus-within:shadow-[0_0_0_4px_var(--xu-accent-soft)]',
          size === 'lg' && 'xu:min-h-12', size === 'sm' && 'xu:min-h-9 xu:text-sm', disabled && 'xu:pointer-events-none xu:opacity-50',
        )}
      >
        {tags.map((t, i) => (
          <span key={t} className="xu-enter xu:inline-flex xu:max-w-full xu:items-center xu:gap-1 xu:rounded-md xu:bg-accent-soft xu:py-0.5 xu:pr-0.5 xu:pl-2 xu:text-sm xu:text-fg">
            <span className="xu:truncate">{t}</span>
            <button type="button" aria-label={`Remove ${t}`} onClick={(e) => { e.stopPropagation(); remove(i); }} className="xu-focus xu:inline-flex xu:size-6 xu:items-center xu:justify-center xu:rounded xu:text-muted xu:hover:text-fg xu:pointer-coarse:size-9">
              <svg className="xu:size-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          {...field}
          aria-invalid={bad || undefined}
          aria-describedby={[field['aria-describedby'], problem ? msgId : undefined].filter(Boolean).join(' ') || undefined}
          disabled={disabled || full}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={key}
          onBlur={() => draft.trim() && add(draft)}
          onPaste={(e) => { const t = e.clipboardData.getData('text'); if (/[,\n]/.test(t)) { e.preventDefault(); add(t); } }}
          placeholder={full ? `Limit of ${max} reached` : tags.length ? '' : placeholder}
          className="xu:min-w-24 xu:flex-1 xu:bg-transparent xu:py-1 xu:text-fg xu:outline-none xu:placeholder:text-muted"
        />
        <StatusIcon invalid={bad} success={success} />
      </div>
      {problem && <p id={msgId} role="alert" className="xu-enter xu:m-0 xu:mt-1.5 xu:text-sm xu:text-danger">{problem}</p>}
      <span className="xu-sr-only" aria-live="polite">{said}</span>
      {name && <input type="hidden" name={name} value={tags.join(',')} />}
    </div>
  );
}

const boxSizes = {
  sm: 'xu:h-9 xu:text-sm xu:pointer-coarse:h-11',
  md: 'xu:h-10 xu:text-sm xu:pointer-coarse:h-11',
  lg: 'xu:h-12 xu:text-base',
};

/* ---------------- PhoneInput ---------------- */
export interface CountryCodeOption { code: string; label: string }
const DEFAULT_CODES: CountryCodeOption[] = [
  { code: '+91', label: 'IN +91' },
  { code: '+1', label: 'US +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+971', label: 'AE +971' },
  { code: '+65', label: 'SG +65' },
  { code: '+61', label: 'AU +61' },
];

export interface PhoneInputProps extends ScopeProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  countryCode?: string;
  defaultCountryCode?: string;
  onCountryCodeChange?: (code: string) => void;
  countryCodes?: CountryCodeOption[];
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  invalid?: boolean;
  success?: boolean;
  required?: boolean;
  id?: string;
  name?: string;
  placeholder?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  className?: string;
}

/** Phone number input with country code selector and digits formatting. */
export function PhoneInput(props: PhoneInputProps) {
  const [scope, rest] = splitScope(props);
  const {
    value, defaultValue = '', onValueChange, countryCode, defaultCountryCode = '+91', onCountryCodeChange,
    countryCodes = DEFAULT_CODES, size = 'md', name, placeholder = '98200 11111', className,
  } = rest;
  const { invalid, success, ...field } = useFieldProps(rest);
  const [code, setCode] = useControllableState(countryCode, defaultCountryCode, onCountryCodeChange);
  const [num, setNum] = useControllableState(value, defaultValue, onValueChange);

  return (
    <div {...scopeAttrs(scope)} className={cx('xu:w-full', className)}>
      <div className={cx(fieldBase, fieldBorder(invalid, success), boxSizes[size], 'xu:flex xu:items-center xu:gap-1 xu:overflow-hidden xu:focus-within:border-accent xu:focus-within:shadow-[0_0_0_4px_var(--xu-accent-soft)]')}>
        <select
          aria-label="Country calling code"
          disabled={field.disabled}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="xu-focus xu:h-full xu:cursor-pointer xu:border-0 xu:border-r xu:border-line xu:bg-transparent xu:pl-3 xu:pr-2 xu:text-xs xu:font-semibold xu:text-fg xu:outline-none"
        >
          {countryCodes.map((c) => (
            <option key={c.code} value={c.code}>{c.label}</option>
          ))}
        </select>
        <input
          {...field}
          aria-label={rest['aria-label']}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={placeholder}
          value={num}
          onChange={(e) => setNum(e.target.value.replace(/[^\d\s-]/g, ''))}
          className="xu:min-w-0 xu:flex-1 xu:bg-transparent xu:px-3 xu:tabular-nums xu:text-fg xu:outline-none xu:placeholder:text-muted"
        />
        {(invalid || success) && (
          <span className="xu:pr-3"><StatusIcon invalid={invalid} success={success} /></span>
        )}
      </div>
      {name && <input type="hidden" name={name} value={num ? `${code} ${num}` : ''} />}
    </div>
  );
}

/* ---------------- CurrencyInput ---------------- */
export interface CurrencyInputProps extends ScopeProps {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  /** Currency symbol shown in the prefix slot. Default `"₹"`. */
  symbol?: string;
  /** BCP 47 locale for grouping formatting on blur. Default `"en-IN"`. */
  locale?: string;
  decimals?: number;
  min?: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  invalid?: boolean;
  success?: boolean;
  required?: boolean;
  id?: string;
  name?: string;
  placeholder?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  className?: string;
}

/** Monetary input with currency prefix, raw editing while focused, and locale-grouped formatting on blur. */
export function CurrencyInput(props: CurrencyInputProps) {
  const [scope, rest] = splitScope(props);
  const {
    value, defaultValue = null, onValueChange, symbol = '₹', locale = 'en-IN', decimals = 2,
    min = 0, max, size = 'md', name, placeholder = '0.00', className,
  } = rest;
  const { invalid, success, ...field } = useFieldProps(rest);
  const [amount, setAmount] = useControllableState<number | null>(value, defaultValue, onValueChange);
  const fmt = (n: number | null) =>
    n === null
      ? ''
      : new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(n);

  const [text, setText] = useState(() => fmt(amount));
  const editing = useRef(false);
  useEffect(() => {
    if (!editing.current) setText(fmt(amount));
  }, [amount, locale, decimals]);

  const clamp = (n: number) => {
    const lo = min ?? -Infinity;
    const hi = max ?? Infinity;
    return Math.min(hi, Math.max(lo, Number(n.toFixed(decimals))));
  };

  const commit = (raw: string) => {
    editing.current = false;
    const cleaned = raw.replace(/,/g, '').trim();
    if (!cleaned) { setAmount(null); setText(''); return; }
    const parsed = Number(cleaned);
    if (Number.isNaN(parsed)) { setAmount(null); setText(''); return; }
    const next = clamp(parsed);
    setAmount(next);
    setText(fmt(next));
  };

  return (
    <div {...scopeAttrs(scope)} className={cx('xu:w-full', className)}>
      <div className={cx(fieldBase, fieldBorder(invalid, success), boxSizes[size], 'xu:flex xu:items-center xu:overflow-hidden xu:focus-within:border-accent xu:focus-within:shadow-[0_0_0_4px_var(--xu-accent-soft)]')}>
        <span aria-hidden="true" className="xu:flex xu:h-full xu:items-center xu:border-r xu:border-line xu:bg-surface-2/60 xu:px-3 xu:text-sm xu:font-semibold xu:text-muted">
          {symbol}
        </span>
        <input
          {...field}
          aria-label={rest['aria-label']}
          type="text"
          inputMode="decimal"
          placeholder={placeholder}
          value={text}
          onFocus={() => {
            editing.current = true;
            setText(amount === null ? '' : String(amount));
          }}
          onChange={(e) => setText(e.target.value.replace(/[^\d.,-]/g, ''))}
          onBlur={(e) => commit(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') commit(text); }}
          className="xu:min-w-0 xu:flex-1 xu:bg-transparent xu:px-3 xu:tabular-nums xu:text-fg xu:outline-none xu:placeholder:text-muted"
        />
        {(invalid || success) && (
          <span className="xu:pr-3"><StatusIcon invalid={invalid} success={success} /></span>
        )}
      </div>
      {name && <input type="hidden" name={name} value={amount ?? ''} />}
    </div>
  );
}
