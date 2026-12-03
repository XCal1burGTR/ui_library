import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface AccordionItem {
  value: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, ScopeProps {
  items: AccordionItem[];
  /** `single` keeps one open at a time. Default `single`. */
  type?: 'single' | 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

/** Disclosure list. Each header is a real button with aria-expanded; panels are labelled regions. */
export function Accordion(props: AccordionProps) {
  const [scope, rest] = splitScope(props);
  const { items, type = 'single', value, defaultValue, onValueChange, className, ...native } = rest;
  const id = useId();
  const [open, setOpen] = useControllableState<string[]>(value, defaultValue ?? [], onValueChange);
  const toggle = (v: string) =>
    setOpen(open.includes(v) ? open.filter((x) => x !== v) : type === 'single' ? [v] : [...open, v]);

  return (
    <div {...native} {...scopeAttrs(scope)} className={cx('xu-surface xu:divide-y xu:divide-line xu:overflow-hidden xu:rounded-2xl', className)}>
      {items.map((item) => {
        const isOpen = open.includes(item.value);
        return (
          <div key={item.value}>
            <h3 className="xu:m-0">
              <button
                type="button"
                id={`${id}-h-${item.value}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-p-${item.value}`}
                disabled={item.disabled}
                onClick={() => toggle(item.value)}
                className="xu-focus xu:flex xu:min-h-12 xu:w-full xu:cursor-pointer xu:items-center xu:justify-between xu:gap-4 xu:px-4 xu:py-3 xu:text-left xu:text-sm xu:font-semibold xu:text-fg xu:transition-colors xu:hover:bg-accent-soft xu:disabled:cursor-not-allowed xu:disabled:opacity-50 xu:sm:px-5"
              >
                {item.title}
                <svg className={cx('xu:size-4 xu:shrink-0 xu:text-muted xu:transition-transform xu:motion-reduce:transition-none', isOpen && 'xu:rotate-180')} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </h3>
            <div className="xu-collapse" data-open={isOpen}>
              <div>
                <div id={`${id}-p-${item.value}`} role="region" aria-labelledby={`${id}-h-${item.value}`} inert={!isOpen} className="xu:px-4 xu:pb-4 xu:text-sm xu:text-muted xu:sm:px-5">
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
