import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { cx, responsiveVars, scopeAttrs, splitScope, type Responsive, type ScopeProps } from '../../utils/scope';

/** Gap scale in Tailwind spacing steps (1 = 4px). */
type Gap = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12;
const gapRem = (g: Gap) => `${g * 0.25}rem`;

/* ---------------- Container ---------------- */
export interface ContainerProps extends HTMLAttributes<HTMLDivElement>, ScopeProps {
  /** Max content width. Default `xl` (1280px). */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}
const containers = {
  sm: 'xu:max-w-2xl', md: 'xu:max-w-4xl', lg: 'xu:max-w-6xl', xl: 'xu:max-w-7xl', full: 'xu:max-w-none',
};

/** Centred page column with gutters that grow with the screen: 16px → 24px → 32px. */
export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(props, ref) {
  const [scope, rest] = splitScope(props);
  const { size = 'xl', className, ...native } = rest;
  return (
    <div
      ref={ref}
      {...native}
      {...scopeAttrs(scope)}
      className={cx('xu:mx-auto xu:w-full xu:px-4 xu:sm:px-6 xu:lg:px-8', containers[size], className)}
    />
  );
});

/* ---------------- Stack ---------------- */
export interface StackProps extends HTMLAttributes<HTMLDivElement>, ScopeProps {
  /** `column` or `row` — or per breakpoint: `{ base: 'column', md: 'row' }`. */
  direction?: Responsive<'row' | 'column'>;
  gap?: Responsive<Gap>;
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between';
  wrap?: boolean;
}
const aligns = {
  start: 'xu:items-start', center: 'xu:items-center', end: 'xu:items-end', stretch: 'xu:items-stretch', baseline: 'xu:items-baseline',
};
const justifies = {
  start: 'xu:justify-start', center: 'xu:justify-center', end: 'xu:justify-end', between: 'xu:justify-between',
};

/**
 * Flex stack. Responsive props resolve to CSS variables per breakpoint (no JS media listeners,
 * no layout flash): `<Stack direction={{ base: 'column', md: 'row' }} gap={{ base: 3, md: 6 }}>`.
 */
export const Stack = forwardRef<HTMLDivElement, StackProps>(function Stack(props, ref) {
  const [scope, rest] = splitScope(props);
  const { direction = 'column', gap = 4, align, justify, wrap, className, style, ...native } = rest;
  const vars: CSSProperties = {
    ...responsiveVars('dir', direction, (v) => (v === 'row' ? 'row' : 'column'), 'column'),
    ...responsiveVars('gap', gap, gapRem, 4 as Gap),
    ...style,
  };
  return (
    <div
      ref={ref}
      {...native}
      {...scopeAttrs(scope)}
      style={vars}
      className={cx(
        'xu:flex xu:[flex-direction:var(--xu-dir-base)] xu:[gap:var(--xu-gap-base)]',
        'xu:sm:[flex-direction:var(--xu-dir-sm)] xu:sm:[gap:var(--xu-gap-sm)]',
        'xu:md:[flex-direction:var(--xu-dir-md)] xu:md:[gap:var(--xu-gap-md)]',
        'xu:lg:[flex-direction:var(--xu-dir-lg)] xu:lg:[gap:var(--xu-gap-lg)]',
        align && aligns[align],
        justify && justifies[justify],
        wrap && 'xu:flex-wrap',
        className,
      )}
    />
  );
});

/* ---------------- Grid ---------------- */
export interface GridProps extends HTMLAttributes<HTMLDivElement>, ScopeProps {
  /** Column count, or per breakpoint: `{ base: 1, sm: 2, lg: 4 }`. */
  columns?: Responsive<1 | 2 | 3 | 4 | 5 | 6 | 12>;
  gap?: Responsive<Gap>;
  /** Auto-fit as many columns as fit, each at least this wide, e.g. `16rem`. Overrides `columns`. */
  minChildWidth?: string;
}

export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(props, ref) {
  const [scope, rest] = splitScope(props);
  const { columns = 1, gap = 4, minChildWidth, className, style, ...native } = rest;
  const vars: CSSProperties = {
    ...responsiveVars('cols', columns, (n) => `repeat(${n}, minmax(0, 1fr))`, 1),
    ...responsiveVars('gap', gap, gapRem, 4 as Gap),
    ...(minChildWidth ? { ['--xu-auto-cols' as string]: `repeat(auto-fit, minmax(min(${minChildWidth}, 100%), 1fr))` } : null),
    ...style,
  };
  return (
    <div
      ref={ref}
      {...native}
      {...scopeAttrs(scope)}
      style={vars}
      className={cx(
        'xu:grid xu:[gap:var(--xu-gap-base)] xu:sm:[gap:var(--xu-gap-sm)] xu:md:[gap:var(--xu-gap-md)] xu:lg:[gap:var(--xu-gap-lg)]',
        minChildWidth
          ? 'xu:[grid-template-columns:var(--xu-auto-cols)]'
          : 'xu:[grid-template-columns:var(--xu-cols-base)] xu:sm:[grid-template-columns:var(--xu-cols-sm)] xu:md:[grid-template-columns:var(--xu-cols-md)] xu:lg:[grid-template-columns:var(--xu-cols-lg)]',
        className,
      )}
    />
  );
});
