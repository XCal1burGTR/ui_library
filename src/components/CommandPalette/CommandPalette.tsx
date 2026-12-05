import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx, splitScope, type ScopeProps } from '../../utils/scope';
import { Modal } from '../Dialog/Modal';

export interface CommandItem {
  id: string;
  label: string;
  /** Section heading. Items without one go first, ungrouped. */
  group?: string;
  icon?: ReactNode;
  /** Extra words that should match, e.g. ['invoice', 'bill'] for "Billing". */
  keywords?: string[];
  /** Hint on the right, e.g. "G then P". Display only. */
  shortcut?: string;
  description?: string;
  disabled?: boolean;
  /** Runs when picked. The palette closes first. */
  onSelect: () => void;
}

export interface CommandPaletteProps extends ScopeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CommandItem[];
  placeholder?: string;
  emptyText?: string;
  /** Shows "Searching…" for items that arrive from a server. */
  loading?: boolean;
  /** Fires on every keystroke so you can fetch more items. */
  onQueryChange?: (query: string) => void;
  /** Turn off built-in filtering when `items` are already filtered by the server. */
  filter?: boolean;
  /** Open / close with Ctrl+K or ⌘K. Default true. */
  hotkey?: boolean;
  label?: string;
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function score(item: CommandItem, q: string): number {
  const label = norm(item.label);
  if (label === q) return 100;
  if (label.startsWith(q)) return 80;
  if (label.split(/\s+/).some((w) => w.startsWith(q))) return 60;
  if (label.includes(q)) return 40;
  if (item.keywords?.some((k) => norm(k).includes(q)) || (item.group && norm(item.group).includes(q)) || (item.description && norm(item.description).includes(q))) return 20;
  return 0;
}

/** Ctrl/⌘+K command palette: type to filter, ↑/↓ move, Enter runs, Esc closes. Built on the native dialog (focus trap, inert page). */
export function CommandPalette(props: CommandPaletteProps) {
  const [scope, rest] = splitScope(props);
  const { open, onOpenChange, items, placeholder = 'Type a command or search…', emptyText = 'No results', loading, onQueryChange, filter = true, hotkey = true, label = 'Command palette' } = rest;
  const uid = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  // Global shortcut. Stays out of the way of Ctrl+K inside other editors only if hotkey={false}.
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!openRef.current);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hotkey, onOpenChange]);

  useEffect(() => { if (!open) { setQuery(''); setActive(0); } }, [open]);

  const shown = useMemo(() => {
    const q = norm(query.trim());
    const list = !filter || !q ? items : items.map((it) => ({ it, s: score(it, q) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.it);
    // Group in order of first appearance; ungrouped items first.
    const order: string[] = [''];
    for (const it of list) if (!order.includes(it.group ?? '')) order.push(it.group ?? '');
    return order.flatMap((g) => list.filter((it) => (it.group ?? '') === g));
  }, [items, query, filter]);

  useEffect(() => { setActive((a) => Math.min(a, Math.max(shown.length - 1, 0))); }, [shown.length]);
  useEffect(() => { listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' }); }, [active, open]);

  const run = (it: CommandItem | undefined) => {
    if (!it || it.disabled) return;
    onOpenChange(false);
    it.onSelect();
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
    if (e.nativeEvent.isComposing) return; // IME in progress: Enter confirms the composition, not the command
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); move(1); break;
      case 'ArrowUp': e.preventDefault(); move(-1); break;
      case 'Home': if (!query) { e.preventDefault(); setActive(0); } break;
      case 'End': if (!query) { e.preventDefault(); setActive(Math.max(shown.length - 1, 0)); } break;
      case 'Enter': e.preventDefault(); run(shown[active]); break;
    }
  };

  let lastGroup: string | undefined;
  return (
    <Modal
      {...scope}
      open={open}
      onOpenChange={onOpenChange}
      aria-label={label}
      className="xu-palette"
      panelClassName="xu:flex xu:max-h-[min(30rem,80dvh)] xu:flex-col xu:overflow-hidden xu:rounded-2xl"
    >
      <div className="xu:flex xu:items-center xu:gap-3 xu:border-b xu:border-line xu:px-4">
        <svg className="xu:size-5 xu:shrink-0 xu:text-muted" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="m13.5 13.5 3.5 3.5" /></svg>
        <input
          type="text"
          role="combobox"
          autoComplete="off"
          autoFocus
          aria-expanded="true"
          aria-controls={`${uid}-list`}
          aria-autocomplete="list"
          aria-activedescendant={shown[active] ? `${uid}-o-${active}` : undefined}
          aria-label={label}
          placeholder={placeholder}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); onQueryChange?.(e.target.value); }}
          onKeyDown={onKeyDown}
          className="xu:h-14 xu:w-full xu:min-w-0 xu:border-0 xu:bg-transparent xu:text-base xu:text-fg xu:outline-none xu:placeholder:text-muted"
        />
        <kbd className="xu:hidden xu:shrink-0 xu:rounded-md xu:border xu:border-line xu:px-1.5 xu:py-0.5 xu:text-[0.7rem] xu:text-muted xu:sm:inline">Esc</kbd>
      </div>
      <ul ref={listRef} id={`${uid}-list`} role="listbox" aria-label={label} className="xu-scroll xu:m-0 xu:min-h-0 xu:flex-1 xu:list-none xu:overflow-y-auto xu:p-2">
        {shown.map((it, i) => {
          const heading = it.group && it.group !== lastGroup ? it.group : null;
          lastGroup = it.group;
          return (
            <li key={it.id} role="presentation">
              {heading && <div role="presentation" className="xu:px-3 xu:pb-1 xu:pt-3 xu:text-[0.7rem] xu:font-semibold xu:uppercase xu:tracking-wide xu:text-muted">{heading}</div>}
              <div
                id={`${uid}-o-${i}`}
                role="option"
                aria-selected={i === active}
                aria-disabled={it.disabled || undefined}
                data-active={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => i !== active && setActive(i)}
                onClick={() => run(it)}
                className={cx(
                  'xu:flex xu:min-h-11 xu:cursor-pointer xu:items-center xu:gap-3 xu:rounded-xl xu:px-3 xu:py-2 xu:text-sm xu:text-fg',
                  i === active && 'xu:bg-accent-soft',
                  it.disabled && 'xu:cursor-not-allowed xu:opacity-50',
                )}
              >
                {it.icon && <span aria-hidden="true" className="xu:flex xu:size-5 xu:shrink-0 xu:items-center xu:justify-center xu:text-muted">{it.icon}</span>}
                <span className="xu:min-w-0 xu:flex-1">
                  <span className="xu:block xu:truncate xu:font-medium">{it.label}</span>
                  {it.description && <span className="xu:block xu:truncate xu:text-xs xu:text-muted">{it.description}</span>}
                </span>
                {it.shortcut && <kbd className="xu:shrink-0 xu:rounded-md xu:border xu:border-line xu:px-1.5 xu:py-0.5 xu:text-[0.7rem] xu:text-muted">{it.shortcut}</kbd>}
              </div>
            </li>
          );
        })}
        {!shown.length && !loading && <li role="presentation" className="xu:px-3 xu:py-8 xu:text-center xu:text-sm xu:text-muted">{emptyText}{query.trim() && <> for “{query.trim()}”</>}</li>}
        {loading && <li role="presentation" className="xu:px-3 xu:py-3 xu:text-center xu:text-sm xu:text-muted">Searching…</li>}
      </ul>
      <div className="xu-sr-only" role="status" aria-live="polite">{loading ? 'Searching' : shown.length ? `${shown.length} result${shown.length === 1 ? '' : 's'}` : emptyText}</div>
    </Modal>
  );
}
