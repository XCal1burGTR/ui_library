import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

interface TabsCtx { id: string; value: string; setValue: (v: string) => void }
const Ctx = createContext<TabsCtx | null>(null);
const useTabs = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('Tabs parts must be used inside <Tabs>');
  return c;
};

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, ScopeProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

/** <Tabs defaultValue="a"><TabList><Tab value="a">A</Tab></TabList><TabPanel value="a">…</TabPanel></Tabs> */
export function Tabs(props: TabsProps) {
  const [scope, rest] = splitScope(props);
  const { value, defaultValue, onValueChange, className, ...native } = rest;
  const id = useId();
  const [current, setCurrent] = useControllableState(value, defaultValue ?? '', onValueChange);
  return (
    <Ctx.Provider value={{ id, value: current, setValue: setCurrent }}>
      <div {...native} {...scopeAttrs(scope)} className={cx('xu:w-full', className)} />
    </Ctx.Provider>
  );
}

export function TabList({ className, onKeyDown, children, ...native }: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const { value } = useTabs();
  const [ind, setInd] = useState<{ x: number; y: number; w: number } | null>(null);
  // A single accent bar slides under the selected tab (also across rows when the tabs wrap) instead of each tab drawing its own border.
  const measure = () => {
    const el = ref.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    setInd(el ? { x: el.offsetLeft, y: el.offsetTop + el.offsetHeight - 2, w: el.offsetWidth } : null);
  };
  useLayoutEffect(measure, [value, children]);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(measure);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  // Roving tabindex: arrow keys move between tabs, Tab leaves the list.
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    const tabs = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)') ?? []);
    const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const target = tabs[(next + tabs.length) % tabs.length];
    target.focus();
    target.click(); // automatic activation: focus selects
  };
  return (
    <div
      ref={ref}
      role="tablist"
      {...native}
      onKeyDown={onKey}
      // Wraps onto a second row on narrow screens: never scrolls sideways, never overflows the page.
      className={cx('xu:relative xu:flex xu:flex-wrap xu:gap-x-1 xu:border-b xu:border-line', className)}
    >
      {children}
      {ind && (
        <span
          aria-hidden="true"
          className="xu:pointer-events-none xu:absolute xu:left-0 xu:top-0 xu:h-0.5 xu:rounded-full xu:bg-accent xu:transition-[transform,width] xu:duration-300 xu:ease-[cubic-bezier(0.2,0.8,0.2,1)] xu:motion-reduce:transition-none"
          style={{ transform: `translate(${ind.x}px, ${ind.y}px)`, width: ind.w }}
        />
      )}
    </div>
  );
}

export interface TabProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'onClick'> {
  value: string;
  disabled?: boolean;
  children: ReactNode;
}

export function Tab({ value, className, disabled, ...native }: TabProps) {
  const { id, value: current, setValue } = useTabs();
  const selected = current === value;
  return (
    <button
      type="button"
      role="tab"
      id={`${id}-tab-${value}`}
      aria-selected={selected}
      aria-controls={`${id}-panel-${value}`}
      tabIndex={selected ? 0 : -1}
      disabled={disabled}
      onClick={() => setValue(value)}
      {...native}
      className={cx(
        'xu-focus xu:inline-flex xu:min-h-10 xu:max-w-full xu:items-center xu:rounded-t-md xu:px-4 xu:text-sm xu:font-medium xu:break-words xu:transition-colors xu:pointer-coarse:min-h-11',
        'xu:disabled:cursor-not-allowed xu:disabled:opacity-50',
        selected ? 'xu:text-accent' : 'xu:text-muted xu:hover:text-fg',
        className,
      )}
    />
  );
}

export function TabPanel({ value, className, ...native }: HTMLAttributes<HTMLDivElement> & { value: string }) {
  const { id, value: current } = useTabs();
  if (current !== value) return null;
  return (
    <div
      role="tabpanel"
      id={`${id}-panel-${value}`}
      aria-labelledby={`${id}-tab-${value}`}
      tabIndex={0}
      {...native}
      className={cx('xu-focus xu:pt-4 xu:text-fg', className)}
    />
  );
}
