import { type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { CopyButton } from '../CopyButton/CopyButton';

export interface DescriptionItem {
  label: ReactNode;
  value?: ReactNode;
  /** Optional helper line under the value. */
  hint?: ReactNode;
  /** Number of columns this item spans on wider screens. */
  span?: 1 | 2 | 3;
  /** Adds an inline copy button for identifiers, phone numbers, codes, etc. */
  copyValue?: string;
}

export interface DescriptionListProps extends Omit<HTMLAttributes<HTMLDListElement>, 'children'>, ScopeProps {
  items: DescriptionItem[];
  /** Column count from the `sm` breakpoint up. Default `2`. */
  columns?: 1 | 2 | 3;
  /** `card` (default) wraps in a bordered surface with dividers; `plain` is borderless; `striped` alternates rows. */
  variant?: 'card' | 'plain' | 'striped';
  /** Shown when an item's `value` is null, undefined, or `""`. Default `"—"`. */
  emptyText?: ReactNode;
}

const colCls = {
  1: 'xu:grid-cols-1',
  2: 'xu:grid-cols-1 xu:sm:grid-cols-2',
  3: 'xu:grid-cols-1 xu:sm:grid-cols-2 xu:lg:grid-cols-3',
};
const spanCls = {
  1: '',
  2: 'xu:sm:col-span-2',
  3: 'xu:sm:col-span-2 xu:lg:col-span-3',
};

/** Structured label/value detail grid for view/record pages. */
export function DescriptionList(props: DescriptionListProps) {
  const [scope, rest] = splitScope(props);
  const { items, columns = 2, variant = 'card', emptyText = '—', className, ...native } = rest;

  return (
    <dl
      {...native}
      {...scopeAttrs(scope)}
      className={cx(
        'xu:m-0 xu:grid xu:text-fg',
        colCls[columns],
        variant === 'card' && 'xu-surface xu:overflow-hidden xu:rounded-2xl xu:divide-y xu:divide-line',
        variant === 'striped' && 'xu-surface xu:overflow-hidden xu:rounded-2xl',
        variant === 'plain' && 'xu:gap-x-6 xu:gap-y-4',
        className,
      )}
    >
      {items.map((item, i) => {
        const empty = item.value === undefined || item.value === null || item.value === '';
        return (
          <div
            key={i}
            className={cx(
              'xu:min-w-0',
              item.span && spanCls[item.span],
              variant !== 'plain' && 'xu:px-4 xu:py-3.5 xu:sm:px-5',
              variant === 'striped' && i % 2 === 1 && 'xu:bg-surface-2/60',
            )}
          >
            <dt className="xu:text-xs xu:font-medium xu:text-muted">{item.label}</dt>
            <dd className="xu:m-0 xu:mt-1 xu:flex xu:items-center xu:gap-2 xu:text-sm xu:font-medium">
              <span className={cx('xu:min-w-0 xu:break-words', empty && 'xu:font-normal xu:text-muted')}>
                {empty ? emptyText : item.value}
              </span>
              {!empty && item.copyValue && (
                <CopyButton
                  value={item.copyValue}
                  size="sm"
                  variant="ghost"
                  aria-label={`Copy ${typeof item.label === 'string' ? item.label : 'value'}`}
                />
              )}
            </dd>
            {item.hint && <p className="xu:m-0 xu:mt-0.5 xu:text-xs xu:text-muted">{item.hint}</p>}
          </div>
        );
      })}
    </dl>
  );
}
