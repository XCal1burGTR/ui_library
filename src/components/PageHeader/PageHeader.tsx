import type { HTMLAttributes, ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Skeleton } from '../Skeleton/Skeleton';

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, ScopeProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Usually a <Breadcrumb>. Shown above the title. */
  breadcrumb?: ReactNode;
  /** Right-aligned buttons / menus. Wrap below the title on narrow screens. */
  actions?: ReactNode;
  /** Small element after the title: a Badge for the status, a count… */
  meta?: ReactNode;
  /** Shows a back button before the title. Give `backHref` instead for a link. */
  onBack?: () => void;
  backHref?: string;
  backLabel?: string;
  /** Skeleton in place of the title and subtitle while the record loads. Actions stay visible. */
  loading?: boolean;
  /** Heading level of the title. Default 1: one per screen. */
  level?: 1 | 2;
}

const Chevron = () => (
  <svg className="xu:size-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m12 5-5 5 5 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const backCls = 'xu-focus xu:inline-flex xu:size-10 xu:shrink-0 xu:items-center xu:justify-center xu:rounded-lg xu:border xu:border-line xu:bg-field xu:text-fg xu:transition-colors xu:hover:border-muted xu:pointer-coarse:size-11';

/** The top of every screen: back button, breadcrumb, title, subtitle and actions, laid out the same way each time. */
export function PageHeader(props: PageHeaderProps) {
  const [scope, rest] = splitScope(props);
  const { title, subtitle, breadcrumb, actions, meta, onBack, backHref, backLabel = 'Back', loading, level = 1, className, ...native } = rest;
  const H = level === 1 ? 'h1' : 'h2';
  return (
    <header {...native} {...scopeAttrs(scope)} className={cx('xu:flex xu:flex-col xu:gap-2 xu:text-fg', className)}>
      {breadcrumb && <div className="xu:min-w-0">{breadcrumb}</div>}
      <div className="xu:flex xu:flex-wrap xu:items-start xu:justify-between xu:gap-x-4 xu:gap-y-3">
        <div className="xu:flex xu:min-w-0 xu:flex-1 xu:basis-64 xu:items-start xu:gap-3">
          {backHref ? (
            <a href={backHref} aria-label={backLabel} className={backCls}><Chevron /></a>
          ) : onBack ? (
            <button type="button" aria-label={backLabel} onClick={onBack} className={backCls}><Chevron /></button>
          ) : null}
          <div className="xu:min-w-0 xu:flex-1">
            {loading ? (
              <div role="status" aria-label="Loading" className="xu:flex xu:flex-col xu:gap-2 xu:py-1">
                <Skeleton shape="text" width="min(16rem, 70%)" height="1.5rem" />
                {subtitle !== undefined && <Skeleton shape="text" width="min(24rem, 90%)" height="0.875rem" />}
              </div>
            ) : (
              <>
                <div className="xu:flex xu:flex-wrap xu:items-center xu:gap-x-3 xu:gap-y-1">
                  <H className="xu:m-0 xu:min-w-0 xu:max-w-full xu:break-words xu:text-xl xu:font-semibold xu:leading-tight xu:sm:text-2xl" title={typeof title === 'string' ? title : undefined}>{title}</H>
                  {meta}
                </div>
                {subtitle && <p className="xu:m-0 xu:mt-1 xu:text-sm xu:text-muted">{subtitle}</p>}
              </>
            )}
          </div>
        </div>
        {actions && <div className="xu:flex xu:max-w-full xu:flex-wrap xu:items-center xu:gap-2 xu:max-sm:w-full">{actions}</div>}
      </div>
    </header>
  );
}
