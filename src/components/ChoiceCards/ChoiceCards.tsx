import { useEffect, useId, useLayoutEffect, useRef, useState, type FieldsetHTMLAttributes, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface ChoiceOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

interface BaseProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange' | 'defaultValue' | 'value'>, ScopeProps {
  /** Group label, read with every option. */
  legend: ReactNode;
  options: ChoiceOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Adds the red asterisk and `required` on the radios, so the browser blocks an empty submit. */
  required?: boolean;
  /** Error message. Turns the group red and is announced. */
  error?: ReactNode;
  hint?: ReactNode;
  /** Shows a "Clear" button once something is chosen (and allows clicking the active option to unselect). Only for optional groups. */
  clearable?: boolean;
  name?: string;
}

export interface ChoiceCardsProps extends BaseProps {
  /** Columns per breakpoint. Default 1 on phones, 2 from sm, 3 from lg when there are 3+ options. */
  columns?: 1 | 2 | 3 | 4;
}
export interface ChipChoiceProps extends BaseProps {
  /** `chips` (default) renders pill chips; `segmented` renders a unified SegmentedControl tray with a sliding thumb. */
  look?: 'chips' | 'segmented';
  fullWidth?: boolean;
}

const cols = { 1: '', 2: 'xu:sm:grid-cols-2', 3: 'xu:sm:grid-cols-2 xu:lg:grid-cols-3', 4: 'xu:sm:grid-cols-2 xu:lg:grid-cols-4' } as const;

function Group(props: (ChoiceCardsProps | ChipChoiceProps) & { variant: 'cards' | 'chips' }) {
  const [scope, rest] = splitScope(props);
  const { variant, legend, options, value, defaultValue = null, onValueChange, required, error, hint, clearable, name, disabled, className, ...more } = rest;
  const columns = (rest as ChoiceCardsProps).columns ?? (options.length >= 3 ? 3 : options.length === 2 ? 2 : 1);
  const look = variant === 'chips' ? ((rest as ChipChoiceProps).look ?? 'chips') : 'chips';
  const fullWidth = variant === 'chips' ? Boolean((rest as ChipChoiceProps).fullWidth) : false;
  delete (more as { columns?: unknown }).columns;
  delete (more as { look?: unknown }).look;
  delete (more as { fullWidth?: unknown }).fullWidth;

  const [current, setCurrent] = useControllableState<string | null>(value, defaultValue, onValueChange);
  const uid = useId();
  const auto = useId();
  const msgId = error ? `${uid}-err` : hint ? `${uid}-hint` : undefined;
  const segmented = variant === 'chips' && look === 'segmented';

  const segRef = useRef<HTMLDivElement>(null);
  const [ind, setInd] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const measure = () => {
    if (!segmented) return;
    const el = segRef.current?.querySelector<HTMLElement>('[data-selected="true"]');
    setInd(el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null);
  };
  useLayoutEffect(measure, [segmented, current, options, fullWidth]);
  useEffect(() => {
    if (!segmented || !segRef.current) return;
    const ro = new ResizeObserver(measure);
    ro.observe(segRef.current);
    return () => ro.disconnect();
  }, [segmented]);

  return (
    <fieldset
      {...more}
      {...scopeAttrs(scope)}
      disabled={disabled}
      aria-invalid={error ? true : undefined}
      aria-describedby={[more['aria-describedby'], msgId].filter(Boolean).join(' ') || undefined}
      className={cx('xu:m-0 xu:min-w-0 xu:border-0 xu:p-0 xu:text-fg', className)}
    >
      <legend className="xu:mb-2 xu:flex xu:w-full xu:items-center xu:justify-between xu:gap-2 xu:p-0 xu:text-sm xu:font-medium">
        <span>
          {legend}
          {required && <><span aria-hidden="true" className="xu:ml-0.5 xu:text-danger">*</span><span className="xu-sr-only"> (required)</span></>}
        </span>
        {clearable && current !== null && !disabled && (
          <button type="button" onClick={() => setCurrent(null)} className="xu-focus xu:rounded xu:px-1 xu:text-xs xu:font-medium xu:text-accent xu:underline-offset-4 xu:hover:underline xu:pointer-coarse:min-h-11">Clear</button>
        )}
      </legend>
      <div
        ref={segmented ? segRef : undefined}
        className={
          variant === 'cards'
            ? cx('xu:grid xu:grid-cols-1 xu:gap-3', cols[columns])
            : segmented
              ? cx('xu:relative xu:inline-flex xu:flex-wrap xu:gap-0.5 xu:rounded-[0.625rem] xu:border xu:bg-surface-2 xu:p-1', error ? 'xu:border-danger' : 'xu:border-(--xu-s-border)', fullWidth && 'xu:flex xu:w-full')
              : 'xu:flex xu:flex-wrap xu:gap-2'
        }
      >
        {segmented && ind && (
          <span
            aria-hidden="true"
            className="xu:pointer-events-none xu:absolute xu:left-0 xu:top-0 xu:rounded-[0.4375rem] xu:border xu:border-[light-dark(rgb(0_0_0/0.07),rgb(255_255_255/0.1))] xu:bg-surface xu:shadow-xu-sm xu:transition-[transform,width,height] xu:duration-220 xu:ease-[cubic-bezier(0.2,0.8,0.2,1)] xu:motion-reduce:transition-none"
            style={{ transform: `translate(${ind.x}px, ${ind.y}px)`, width: ind.w, height: ind.h }}
          />
        )}
        {options.map((o) => {
          const active = current === o.value;
          return (
            <label
              key={o.value}
              data-selected={active || undefined}
              className={cx(
                'xu:relative xu:cursor-pointer xu:select-none xu:transition-colors xu:duration-150 xu:motion-reduce:transition-none',
                'xu:has-[:focus-visible]:outline-2 xu:has-[:focus-visible]:outline-offset-2 xu:has-[:focus-visible]:outline-accent',
                'xu:has-[:disabled]:cursor-not-allowed xu:has-[:disabled]:opacity-50',
                variant === 'cards'
                  ? cx(
                      'xu:flex xu:items-start xu:gap-3 xu:rounded-2xl xu:border xu:bg-field xu:p-4',
                      error ? 'xu:border-danger' : 'xu:border-(--xu-s-border) xu:hover:border-muted',
                      'xu:has-[:checked]:border-accent xu:has-[:checked]:bg-accent-soft',
                    )
                  : segmented
                    ? cx(
                        'xu:z-10 xu:inline-flex xu:h-8 xu:items-center xu:justify-center xu:gap-1.5 xu:rounded-[0.4375rem] xu:px-3.5 xu:text-sm xu:font-medium xu:tracking-[-0.01em] xu:pointer-coarse:h-11',
                        fullWidth && 'xu:flex-1',
                        active ? cx('xu:text-fg', !ind && 'xu:bg-surface xu:shadow-xu-sm') : 'xu:text-muted xu:hover:text-fg',
                      )
                    : cx(
                        'xu:inline-flex xu:min-h-9 xu:items-center xu:gap-2 xu:rounded-full xu:border xu:bg-field xu:px-4 xu:text-sm xu:font-medium xu:pointer-coarse:min-h-11',
                        error ? 'xu:border-danger' : 'xu:border-(--xu-s-border) xu:hover:border-muted',
                        'xu:has-[:checked]:border-accent xu:has-[:checked]:bg-accent-soft xu:has-[:checked]:font-semibold xu:has-[:checked]:text-accent',
                      ),
              )}
            >
              <input
                type="radio"
                name={name ?? auto}
                value={o.value}
                checked={active}
                disabled={o.disabled}
                required={required}
                onChange={() => setCurrent(o.value)}
                onClick={() => { if (clearable && active && !o.disabled) setCurrent(null); }}
                className="xu-sr-only"
              />
              {o.icon && <span aria-hidden="true" className={cx('xu:flex xu:shrink-0 xu:items-center xu:justify-center', variant === 'cards' ? 'xu:size-10 xu:rounded-xl xu:bg-surface xu:text-accent' : 'xu:size-4')}>{o.icon}</span>}
              <span className={cx('xu:min-w-0', !segmented && 'xu:flex-1')}>
                <span className={cx('xu:block', variant === 'cards' && 'xu:text-sm xu:font-semibold')}>{o.label}</span>
                {variant === 'cards' && o.description && <span className="xu:mt-0.5 xu:block xu:text-xs xu:text-muted">{o.description}</span>}
              </span>
              {variant === 'cards' && (
                <span aria-hidden="true" className={cx('xu:mt-0.5 xu:flex xu:size-5 xu:shrink-0 xu:items-center xu:justify-center xu:rounded-full xu:border-2', active ? 'xu:border-accent xu:bg-accent-solid' : 'xu:border-muted/60')}>
                  {active && <svg className="xu:size-3 xu:text-accent-solid-fg" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 10.5 3.5 3.5L15 6.5" /></svg>}
                </span>
              )}
            </label>
          );
        })}
      </div>
      {options.length === 0 && <p className="xu:m-0 xu:text-sm xu:text-muted">No options available.</p>}
      {error ? (
        <p id={`${uid}-err`} role="alert" className="xu:m-0 xu:mt-2 xu:text-sm xu:text-danger">{error}</p>
      ) : hint ? (
        <p id={`${uid}-hint`} className="xu:m-0 xu:mt-2 xu:text-xs xu:text-muted">{hint}</p>
      ) : null}
    </fieldset>
  );
}

/** Large radio cards (icon, title, description): registration method, referral type… A real radio group underneath. */
export function ChoiceCards(props: ChoiceCardsProps) { return <Group {...props} variant="cards" />; }
/** Single choice as compact pills or a unified segmented control (`look="segmented"`). Same API, no descriptions. */
export function ChipChoice(props: ChipChoiceProps) { return <Group {...props} variant="chips" />; }
