import { createElement, forwardRef, type AnchorHTMLAttributes, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

/* ---------------- Heading ---------------- */
export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement>, ScopeProps {
  /** Semantic level (h1–h6). Pick for the outline of the page, not the look. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Visual size, independent of `level`. Defaults to match the level. */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}
const headingSize = {
  '2xl': 'xu:text-3xl xu:sm:text-5xl xu:tracking-tight xu:leading-[1.08]',
  xl: 'xu:text-2xl xu:sm:text-4xl xu:tracking-tight xu:leading-[1.12]',
  lg: 'xu:text-xl xu:sm:text-2xl xu:tracking-tight xu:leading-tight',
  md: 'xu:text-lg xu:sm:text-xl xu:leading-snug',
  sm: 'xu:text-base xu:sm:text-lg xu:leading-snug',
  xs: 'xu:text-sm xu:sm:text-base xu:leading-snug',
};
const levelDefault = { 1: '2xl', 2: 'xl', 3: 'lg', 4: 'md', 5: 'sm', 6: 'xs' } as const;

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading(props, ref) {
  const [scope, rest] = splitScope(props);
  const { level = 2, size, className, ...native } = rest;
  return createElement(`h${level}`, { ref, ...native, ...scopeAttrs(scope), className: cx('xu:m-0 xu:font-semibold xu:text-fg xu:text-balance', headingSize[size ?? levelDefault[level]], className) });
});

/* ---------------- Text ---------------- */
export interface TextProps extends HTMLAttributes<HTMLElement>, ScopeProps {
  as?: ElementType;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'default' | 'muted' | 'accent' | 'success' | 'warning' | 'danger';
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  /** Cut off with … after this many lines. */
  clamp?: 1 | 2 | 3 | 4;
  /** Readable line length (about 65 characters). */
  measure?: boolean;
}
const textSize = { xs: 'xu:text-xs', sm: 'xu:text-sm', md: 'xu:text-base', lg: 'xu:text-lg', xl: 'xu:text-xl' };
const textTone = {
  default: 'xu:text-fg', muted: 'xu:text-muted', accent: 'xu:text-accent', success: 'xu:text-success', warning: 'xu:text-warning', danger: 'xu:text-danger',
};
const textWeight = { normal: 'xu:font-normal', medium: 'xu:font-medium', semibold: 'xu:font-semibold', bold: 'xu:font-bold' };
const clampCls = { 1: 'xu:line-clamp-1', 2: 'xu:line-clamp-2', 3: 'xu:line-clamp-3', 4: 'xu:line-clamp-4' };

export const Text = forwardRef<HTMLElement, TextProps>(function Text(props, ref) {
  const [scope, rest] = splitScope(props);
  const { as = 'p', size = 'md', tone = 'default', weight = 'normal', clamp, measure, className, ...native } = rest;
  return createElement(as, {
    ref, ...native, ...scopeAttrs(scope),
    className: cx('xu:m-0 xu:leading-relaxed', textSize[size], textTone[tone], textWeight[weight], clamp && clampCls[clamp], measure && 'xu:max-w-[65ch]', className),
  });
});

/* ---------------- Link ---------------- */
export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement>, ScopeProps {
  /** Opens in a new tab safely and tells screen readers. */
  external?: boolean;
  /** Always underline (otherwise only on hover and focus). */
  underline?: boolean;
}
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(props, ref) {
  const [scope, rest] = splitScope(props);
  const { external, underline, className, children, ...native } = rest;
  return (
    <a
      ref={ref}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...native}
      {...scopeAttrs(scope)}
      className={cx(
        'xu-focus xu:inline-flex xu:items-baseline xu:gap-1 xu:rounded-sm xu:font-medium xu:text-accent xu:underline-offset-4 xu:transition-colors xu:duration-150 xu:hover:underline xu:focus-visible:underline',
        underline && 'xu:underline', className,
      )}
    >
      {children}
      {external && (
        <>
          <svg className="xu:size-3 xu:self-center" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 5H5v10h10v-3M11 5h4v4M15 5l-6 6" /></svg>
          <span className="xu-sr-only">(opens in a new tab)</span>
        </>
      )}
    </a>
  );
});

/* ---------------- Kbd & Code ---------------- */
export function Kbd({ className, children, ...native }: HTMLAttributes<HTMLElement>) {
  return (
    <kbd {...native} className={cx('xu:inline-flex xu:min-w-6 xu:items-center xu:justify-center xu:rounded-md xu:border xu:border-line xu:border-b-2 xu:bg-surface-2 xu:px-1.5 xu:py-0.5 xu:font-mono xu:text-xs xu:font-medium xu:text-fg', className)}>
      {children}
    </kbd>
  );
}
export function Code({ className, children, ...native }: HTMLAttributes<HTMLElement> & { children?: ReactNode }) {
  return (
    <code {...native} className={cx('xu:rounded-md xu:bg-accent-soft xu:px-1.5 xu:py-0.5 xu:font-mono xu:text-[0.9em] xu:text-fg', className)}>
      {children}
    </code>
  );
}
