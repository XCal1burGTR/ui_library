import { createContext, forwardRef, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type HTMLAttributes } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

const sizes = {
  sm: 'xu:h-9 xu:min-w-9 xu:px-3 xu:text-sm xu:rounded-[0.4375rem] xu:pointer-coarse:h-11 xu:pointer-coarse:min-w-11',
  md: 'xu:h-10 xu:min-w-10 xu:px-3.5 xu:text-sm xu:rounded-[0.5rem] xu:pointer-coarse:h-11 xu:pointer-coarse:min-w-11',
  lg: 'xu:h-12 xu:min-w-12 xu:px-4 xu:text-base xu:rounded-[0.625rem]',
};
const groupSizes = {
  sm: 'xu:h-8 xu:min-w-8 xu:px-2.5 xu:text-sm xu:rounded-[0.375rem] xu:pointer-coarse:h-10 xu:pointer-coarse:min-w-10',
  md: 'xu:h-8 xu:min-w-8 xu:px-3 xu:text-sm xu:rounded-[0.4375rem] xu:pointer-coarse:h-11 xu:pointer-coarse:min-w-11',
  lg: 'xu:h-10 xu:min-w-10 xu:px-4 xu:text-base xu:rounded-[0.5rem]',
};
const toggleBase =
  'xu-tgl xu-focus xu:inline-flex xu:items-center xu:justify-center xu:gap-2 xu:font-medium xu:tracking-[-0.01em] xu:whitespace-nowrap xu:select-none xu:cursor-pointer ' +
  'xu:disabled:cursor-not-allowed xu:disabled:opacity-50';

export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'>, ScopeProps {
  /** Controlled pressed state. */
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  variant?: 'soft' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

/** A button that stays pressed (bold, favourite, mute). Uses aria-pressed; label must not change with state. */
export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(props, ref) {
  const [scope, rest] = splitScope(props);
  const { pressed, defaultPressed = false, onPressedChange, variant = 'outline', size = 'md', className, onClick, ...native } = rest;
  const [on, setOn] = useControllableState(pressed, defaultPressed, onPressedChange);
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={on}
      {...native}
      {...scopeAttrs(scope)}
      onClick={(e) => { onClick?.(e); if (!e.defaultPrevented) setOn(!on); }}
      data-variant={variant}
      data-size={size}
      className={cx(toggleBase, sizes[size], className)}
    />
  );
});

/* ---------------- ToggleGroup ---------------- */
interface GroupCtx {
  values: string[];
  toggle: (v: string) => void;
  size: 'sm' | 'md' | 'lg';
  variant: 'soft' | 'outline';
}
const Ctx = createContext<GroupCtx | null>(null);

interface BaseGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, ScopeProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'soft' | 'outline';
}
export type ToggleGroupProps = BaseGroupProps &
  (
    | { type?: 'single'; value?: string | null; defaultValue?: string | null; onValueChange?: (v: string | null) => void }
    | { type: 'multiple'; value?: string[]; defaultValue?: string[]; onValueChange?: (v: string[]) => void }
  );

/** Group of toggles: `type="single"` (like a toolbar choice) or `type="multiple"` (like text styles). */
export function ToggleGroup(props: ToggleGroupProps) {
  const [scope, rest] = splitScope(props);
  const { size = 'md', variant = 'outline', className, ...more } = rest;
  const { type, value, defaultValue, onValueChange, ...native } = more as typeof more & {
    type?: 'single' | 'multiple'; value?: unknown; defaultValue?: unknown; onValueChange?: (v: never) => void;
  };
  const multiple = type === 'multiple';
  const toArr = (v: unknown): string[] | undefined => (v === undefined ? undefined : Array.isArray(v) ? (v as string[]) : v ? [v as string] : []);
  const [values, setValues] = useControllableState<string[]>(toArr(value), toArr(defaultValue) ?? [], (next) =>
    (onValueChange as ((v: unknown) => void) | undefined)?.(multiple ? next : (next[0] ?? null)),
  );
  const toggle = (v: string) =>
    setValues(multiple ? (values.includes(v) ? values.filter((x) => x !== v) : [...values, v]) : values[0] === v ? [] : [v]);
  return (
    <Ctx.Provider value={{ values, toggle, size, variant }}>
      <div
        role="group"
        {...native}
        {...scopeAttrs(scope)}
        className={cx('xu-tgl-group xu:inline-flex xu:flex-wrap xu:items-center xu:gap-1 xu:rounded-xl xu:border xu:border-line xu:bg-surface-2/80 xu:p-1 xu:backdrop-blur-(--xu-s-blur)', className)}
      />
    </Ctx.Provider>
  );
}

export function ToggleGroupItem({ value, className, ...native }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> & { value: string }) {
  const g = useContext(Ctx);
  if (!g) throw new Error('<ToggleGroupItem> must be used inside <ToggleGroup>');
  const on = g.values.includes(value);
  return (
    <button
      type="button"
      aria-pressed={on}
      {...native}
      onClick={(e) => { native.onClick?.(e); g.toggle(value); }}
      data-variant={g.variant}
      data-size={g.size}
      className={cx(toggleBase, groupSizes[g.size], className)}
    />
  );
}

/* ---------------- SegmentedControl ---------------- */
export interface SegmentedOption { value: string; label: string; disabled?: boolean }
export interface SegmentedControlProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, ScopeProps {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  /** Required: names the group for screen readers. */
  'aria-label': string;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  /** Allow clicking the active option again to clear the selection (`""`). */
  clearable?: boolean;
  name?: string;
}

/** Pick one (or none when `clearable`) of a few views (Day / Week / Month). Native radios: arrow keys work for free. */
export function SegmentedControl(props: SegmentedControlProps) {
  const [scope, rest] = splitScope(props);
  const { options, value, defaultValue, onValueChange, size = 'md', fullWidth, clearable, name, className, ...native } = rest;
  const [current, setCurrent] = useControllableState(value, defaultValue ?? (clearable ? '' : (options[0]?.value ?? '')), onValueChange);
  const autoName = useId();
  const group = name ?? `seg-${autoName}`;
  const ref = useRef<HTMLDivElement>(null);
  const [ind, setInd] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  const measure = () => {
    const el = ref.current?.querySelector<HTMLElement>('[data-selected="true"]');
    setInd(el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null);
  };
  useLayoutEffect(measure, [current, options, size, fullWidth]);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(measure);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      role="radiogroup"
      {...native}
      {...scopeAttrs(scope)}
      className={cx('xu:relative xu:inline-flex xu:max-w-full xu:flex-wrap xu:gap-0.5 xu:rounded-[0.625rem] xu:border xu:border-line xu:bg-surface-2 xu:p-1', fullWidth && 'xu:flex xu:w-full', className)}
    >
      {ind && (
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
              'xu:relative xu:z-10 xu:inline-flex xu:cursor-pointer xu:select-none xu:items-center xu:justify-center xu:rounded-[0.4375rem] xu:font-medium xu:tracking-[-0.01em] xu:transition-colors xu:duration-150 xu:has-focus-visible:outline-2 xu:has-focus-visible:outline-offset-2 xu:has-focus-visible:outline-accent xu:has-disabled:cursor-not-allowed xu:has-disabled:opacity-50',
              fullWidth && 'xu:flex-1',
              size === 'sm' ? 'xu:h-7 xu:px-2.5 xu:text-xs xu:pointer-coarse:h-10' : size === 'lg' ? 'xu:h-10 xu:px-5 xu:text-base' : 'xu:h-8 xu:px-3.5 xu:text-sm xu:pointer-coarse:h-11',
              active ? cx('xu:text-fg', !ind && 'xu:bg-surface xu:shadow-xu-sm') : 'xu:text-muted xu:hover:text-fg',
            )}
          >
            <input
              type="radio"
              name={group}
              value={o.value}
              checked={active}
              disabled={o.disabled}
              onChange={() => setCurrent(o.value)}
              onClick={() => { if (clearable && active && !o.disabled) setCurrent(''); }}
              className="xu-sr-only"
            />
            {o.label}
          </label>
        );
      })}
    </div>
  );
}
