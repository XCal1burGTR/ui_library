import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cx, responsiveVars, scopeAttrs, splitScope, type Responsive, type ScopeProps } from '../../utils/scope';

type Span = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
type Gap = 2 | 3 | 4 | 5 | 6 | 8;

export interface FormGridProps extends HTMLAttributes<HTMLDivElement>, ScopeProps {
  gap?: Gap;
}

/** 12-column responsive field grid. One column on phones; each <FormGridItem> picks its width per breakpoint. */
export function FormGrid(props: FormGridProps) {
  const [scope, rest] = splitScope(props);
  const { gap = 4, className, style, ...native } = rest;
  return <div {...native} {...scopeAttrs(scope)} style={{ gap: `${gap * 0.25}rem`, ...style }} className={cx('xu:grid xu:grid-cols-12 xu:items-start', className)} />;
}

export interface FormGridItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Columns out of 12: a number, or per breakpoint `{ base: 12, sm: 6, lg: 4 }`. Default 12 (full row). */
  span?: Responsive<Span>;
  /** Start a new row before this item. */
  newRow?: boolean;
}

/** One cell of a <FormGrid>. Use `span={12}` for a textarea or a section divider. */
export function FormGridItem({ span = 12, newRow, className, style, ...native }: FormGridItemProps) {
  const vars: CSSProperties = responsiveVars('sp', span, (n: Span) => (newRow ? `1 / span ${n}` : `span ${n}`), 12);
  return (
    <div
      {...native}
      style={{ ...vars, ...style }}
      className={cx(
        'xu:min-w-0 xu:[grid-column:var(--xu-sp-base)] xu:sm:[grid-column:var(--xu-sp-sm)] xu:md:[grid-column:var(--xu-sp-md)] xu:lg:[grid-column:var(--xu-sp-lg)]',
        className,
      )}
    />
  );
}

export interface FormSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** Right side of the heading row (a "Required" hint, a Clear button…). */
  action?: ReactNode;
  gap?: Gap;
  children?: ReactNode;
}

/** A titled group of fields: heading + description above its own 12-column grid. */
export function FormSection({ title, description, action, gap = 4, className, children, ...native }: FormSectionProps) {
  return (
    <section {...native} className={cx('xu:flex xu:flex-col xu:gap-3 xu:text-fg', className)}>
      <div className="xu:flex xu:items-start xu:justify-between xu:gap-3 xu:border-b xu:border-line xu:pb-2">
        <div className="xu:min-w-0">
          <h3 className="xu:m-0 xu:text-sm xu:font-semibold">{title}</h3>
          {description && <p className="xu:m-0 xu:text-xs xu:text-muted">{description}</p>}
        </div>
        {action}
      </div>
      <FormGrid gap={gap}>{children}</FormGrid>
    </section>
  );
}
