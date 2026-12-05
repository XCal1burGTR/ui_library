import { useId, useState, type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { useControllableState, useIsDesktop } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Drawer } from '../Drawer/Drawer';

export interface SidebarItem {
  label: ReactNode;
  href: string;
  icon?: ReactNode;
  current?: boolean;
  /** Small count or tag at the end, e.g. unread number. */
  badge?: ReactNode;
  /** Not available. Shown dimmed, not a link, announced as unavailable. */
  disabled?: boolean;
  /** Not built yet: disabled, plus a "Soon" tag (or your own text). */
  soon?: boolean | string;
}
export interface SidebarGroup {
  title?: string;
  items: SidebarItem[];
  /** Let people fold this group by clicking its title. */
  collapsible?: boolean;
  /** Start folded (only with `collapsible`). The group holding the current page always starts open. */
  defaultCollapsed?: boolean;
}

export interface SidebarProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, ScopeProps {
  groups: SidebarGroup[];
  header?: ReactNode;
  footer?: ReactNode;
  /** Drawer state below `lg`. Wire it to a menu button in your top bar. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Title of the mobile drawer. */
  title?: string;
  /** Narrow icon rail on desktop: labels hide (kept as tooltips and for screen readers). Never applies to the drawer. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Show the collapse / expand button at the bottom of the desktop column. */
  collapsible?: boolean;
  renderLink?: (item: SidebarItem, props: AnchorHTMLAttributes<HTMLAnchorElement>) => ReactNode;
}

const chevron = (open: boolean) => (
  <svg className={cx('xu:size-3.5 xu:shrink-0 xu:transition-transform xu:duration-200 xu:motion-reduce:transition-none', !open && 'xu:-rotate-90')} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 8 5 5 5-5" /></svg>
);

/** A permanent column from `lg` (1024px) up (optionally folded to an icon rail); a slide-in drawer on tablets and phones. */
export function Sidebar(props: SidebarProps) {
  const [scope, rest] = splitScope(props);
  const {
    groups, header, footer, open = false, onOpenChange, title = 'Navigation', renderLink, className,
    collapsed: collapsedProp, defaultCollapsed = false, onCollapsedChange, collapsible, ...native
  } = rest;
  const isDesktop = useIsDesktop();
  const uid = useId();
  const [collapsedState, setCollapsed] = useControllableState<boolean>(collapsedProp, defaultCollapsed, onCollapsedChange);
  const rail = isDesktop && collapsedState;
  // Folded groups, by index. The group that holds the current page is never folded at the start.
  const [folded, setFolded] = useState<Record<number, boolean>>(() =>
    Object.fromEntries(groups.map((g, i) => [i, Boolean(g.collapsible && g.defaultCollapsed && !g.items.some((it) => it.current))])),
  );

  const body = (
    <nav aria-label={title} className="xu:flex xu:h-full xu:flex-col xu:gap-5">
      {header && <div className={cx('xu:px-1', rail && 'xu:flex xu:justify-center xu:overflow-hidden')}>{header}</div>}
      {groups.map((g, gi) => {
        const isFolded = Boolean(g.collapsible && folded[gi]) && !rail;
        const listId = `${uid}-g${gi}`;
        return (
          <div key={gi} className="xu:flex xu:flex-col xu:gap-1">
            {g.title && !rail && (
              g.collapsible ? (
                <button
                  type="button"
                  aria-expanded={!isFolded}
                  aria-controls={listId}
                  onClick={() => setFolded((f) => ({ ...f, [gi]: !f[gi] }))}
                  className="xu-focus xu:flex xu:min-h-8 xu:w-full xu:items-center xu:justify-between xu:gap-2 xu:rounded-md xu:px-3 xu:text-left xu:text-xs xu:font-semibold xu:uppercase xu:tracking-wide xu:text-muted xu:transition-colors xu:hover:text-fg"
                >
                  {g.title}
                  {chevron(!isFolded)}
                </button>
              ) : (
                <p className="xu:m-0 xu:px-3 xu:text-xs xu:font-semibold xu:uppercase xu:tracking-wide xu:text-muted">{g.title}</p>
              )
            )}
            {g.title && rail && gi > 0 && <hr className="xu:mx-3 xu:my-0 xu:border-0 xu:border-t xu:border-line" />}
            <div className="xu-collapse" data-open={isFolded ? 'false' : 'true'}>
              <div inert={isFolded || undefined}>
              <ul id={listId} className="xu:m-0 xu:flex xu:list-none xu:flex-col xu:gap-0.5 xu:p-0">
                {g.items.map((item, i) => {
                  const off = item.disabled || Boolean(item.soon);
                  const tag = item.soon ? (typeof item.soon === 'string' ? item.soon : 'Soon') : null;
                  const label = typeof item.label === 'string' ? item.label : undefined;
                  const cls = cx(
                    'xu:flex xu:min-h-10 xu:items-center xu:rounded-lg xu:text-sm xu:font-medium xu:transition-colors xu:pointer-coarse:min-h-11',
                    rail ? 'xu:relative xu:justify-center xu:px-0' : 'xu:gap-3 xu:px-3',
                  );
                  const content = (
                    <>
                      {item.icon && <span className="xu:inline-flex xu:size-5 xu:shrink-0 xu:items-center xu:justify-center" aria-hidden="true">{item.icon}</span>}
                      <span className={cx('xu:min-w-0 xu:flex-1 xu:truncate', rail && 'xu-sr-only')}>{item.label}</span>
                      {tag && !rail && <span className="xu:shrink-0 xu:rounded-full xu:border xu:border-line xu:px-2 xu:text-[0.6875rem] xu:font-medium xu:uppercase xu:tracking-wide xu:text-muted">{tag}</span>}
                      {item.badge && !rail && <span className="xu:shrink-0 xu:rounded-full xu:bg-accent-soft xu:px-2 xu:text-xs xu:text-accent">{item.badge}</span>}
                      {item.badge && rail && <span className="xu:absolute xu:right-2 xu:top-2 xu:size-2 xu:rounded-full xu:bg-accent" aria-hidden="true" />}
                    </>
                  );
                  if (off) {
                    // Not a link: nothing to follow, so it is not focusable or clickable, and says so to screen readers.
                    return (
                      <li key={i}>
                        <span aria-disabled="true" title={rail ? label : undefined} className={cx(cls, 'xu:cursor-not-allowed xu:text-muted xu:opacity-60')}>
                          {content}
                          {tag && <span className="xu-sr-only">, not available yet</span>}
                        </span>
                      </li>
                    );
                  }
                  const p: AnchorHTMLAttributes<HTMLAnchorElement> = {
                    href: item.href,
                    'aria-current': item.current ? 'page' : undefined,
                    title: rail ? label : undefined,
                    onClick: () => onOpenChange?.(false),
                    className: cx('xu-focus', cls, item.current ? 'xu:bg-accent-soft xu:text-accent' : 'xu:text-fg xu:hover:bg-accent-soft'),
                  };
                  return <li key={i}>{renderLink ? renderLink(item, { ...p, children: content }) : <a {...p}>{content}</a>}</li>;
                })}
              </ul>
              </div>
            </div>
          </div>
        );
      })}
      {footer && !rail && <div className="xu:mt-auto xu:px-1">{footer}</div>}
      {isDesktop && collapsible && (
        <button
          type="button"
          onClick={() => setCollapsed(!collapsedState)}
          aria-pressed={collapsedState}
          aria-label={collapsedState ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsedState ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cx('xu-focus xu:flex xu:min-h-10 xu:items-center xu:rounded-lg xu:text-sm xu:font-medium xu:text-muted xu:transition-colors xu:hover:bg-accent-soft xu:hover:text-fg', rail ? 'xu:justify-center' : 'xu:gap-3 xu:px-3', (!footer || rail) && 'xu:mt-auto')}
        >
          <svg className={cx('xu:size-5 xu:shrink-0 xu:transition-transform xu:duration-200 xu:motion-reduce:transition-none', rail && 'xu:rotate-180')} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m11.5 6-4 4 4 4M15.5 4v12" /></svg>
          {!rail && 'Collapse'}
        </button>
      )}
    </nav>
  );

  if (isDesktop) {
    return (
      <aside
        {...native}
        {...scopeAttrs(scope)}
        data-collapsed={rail || undefined}
        className={cx(
          'xu-surface xu:sticky xu:top-0 xu-scroll xu:h-dvh xu:shrink-0 xu:overflow-y-auto xu:overflow-x-hidden xu:border-y-0 xu:border-l-0 xu:text-fg xu:transition-[width,padding] xu:duration-200 xu:motion-reduce:transition-none',
          rail ? 'xu:w-[4.5rem] xu:p-2' : 'xu:w-64 xu:p-3',
          className,
        )}
      >
        {body}
      </aside>
    );
  }
  return (
    <Drawer {...scope} open={open} onOpenChange={(o) => onOpenChange?.(o)} side="left" title={title}>
      {body}
    </Drawer>
  );
}
