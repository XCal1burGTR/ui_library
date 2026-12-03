import { type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface ChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'onClick'>, ScopeProps {
  children: ReactNode;
  /** Makes the chip a selectable filter (aria-pressed). */
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  /** Adds a remove button. Its name is "Remove <label>". */
  onRemove?: () => void;
  /** Plain-text label used for the remove button's accessible name. */
  label?: string;
}

/** Tag / filter chip. Selectable, removable, or both. */
export function Chip(props: ChipProps) {
  const [scope, rest] = splitScope(props);
  const { children, selected, onSelectedChange, onRemove, label, className, ...native } = rest;
  const look = selected ? 'xu:border-accent-solid xu:bg-accent-solid xu:text-accent-solid-fg' : 'xu:border-line xu:bg-field xu:text-fg';
  const text = label ?? (typeof children === 'string' ? children : 'item');
  return (
    <span {...native} {...scopeAttrs(scope)} className={cx('xu:inline-flex xu:items-center xu:rounded-full xu:border xu:text-sm xu:font-medium', look, className)}>
      {onSelectedChange ? (
        <button type="button" aria-pressed={!!selected} onClick={() => onSelectedChange(!selected)} className={cx('xu-focus xu:min-h-8 xu:rounded-full xu:px-3 xu:pointer-coarse:min-h-11', onRemove && 'xu:pr-1')}>
          {children}
        </button>
      ) : (
        <span className={cx('xu:px-3 xu:py-1', onRemove && 'xu:pr-1')}>{children}</span>
      )}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${text}`} className="xu-focus xu:mr-1 xu:inline-flex xu:size-6 xu:items-center xu:justify-center xu:rounded-full xu:hover:bg-black/10 xu:pointer-coarse:size-9">
          <svg className="xu:size-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" /></svg>
        </button>
      )}
    </span>
  );
}
