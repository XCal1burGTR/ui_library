import { Fragment, type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface BreadcrumbItem {
  label: ReactNode;
  /** Omit on the last item (the current page). */
  href?: string;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement>, ScopeProps {
  items: BreadcrumbItem[];
  renderLink?: (item: BreadcrumbItem, props: AnchorHTMLAttributes<HTMLAnchorElement>) => ReactNode;
}

const link = 'xu-focus xu:inline-flex xu:min-h-8 xu:items-center xu:rounded xu:text-muted xu:underline-offset-4 xu:hover:text-fg xu:hover:underline xu:pointer-coarse:min-h-11';

/** Phones show only "← Parent" (one tap up a level); tablets and up show the full trail. */
export function Breadcrumb(props: BreadcrumbProps) {
  const [scope, rest] = splitScope(props);
  const { items, renderLink, className, ...native } = rest;
  const parent = items.length > 1 ? items[items.length - 2] : undefined;
  const render = (item: BreadcrumbItem, extra: AnchorHTMLAttributes<HTMLAnchorElement> = {}) => {
    const p = { href: item.href, className: link, ...extra };
    return renderLink ? renderLink(item, p) : <a {...p}>{item.label}</a>;
  };

  return (
    <nav aria-label="Breadcrumb" {...native} {...scopeAttrs(scope)} className={cx('xu:text-sm', className)}>
      <ol className="xu:m-0 xu:flex xu:list-none xu:flex-wrap xu:items-center xu:gap-1.5 xu:p-0">
        {parent?.href && (
          <li className="xu:sm:hidden">{render(parent, { 'aria-label': 'Back to parent page' })}</li>
        )}
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <Fragment key={i}>
              <li className="xu:flex xu:items-center xu:gap-1.5 xu:max-sm:hidden">
                {last || !item.href ? (
                  <span aria-current={last ? 'page' : undefined} className="xu:font-medium xu:text-fg">{item.label}</span>
                ) : (
                  render(item)
                )}
                {!last && <span aria-hidden="true" className="xu:text-muted">/</span>}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
