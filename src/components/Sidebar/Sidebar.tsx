import { type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { useIsDesktop } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Drawer } from '../Drawer/Drawer';

export interface SidebarItem {
  label: ReactNode;
  href: string;
  icon?: ReactNode;
  current?: boolean;
  /** Small count or tag at the end, e.g. unread number. */
  badge?: ReactNode;
}
export interface SidebarGroup {
  title?: string;
  items: SidebarItem[];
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
  renderLink?: (item: SidebarItem, props: AnchorHTMLAttributes<HTMLAnchorElement>) => ReactNode;
}

/** A permanent column from `lg` (1024px) up; a slide-in drawer on tablets and phones. */
export function Sidebar(props: SidebarProps) {
  const [scope, rest] = splitScope(props);
  const { groups, header, footer, open = false, onOpenChange, title = 'Navigation', renderLink, className, ...native } = rest;
  const isDesktop = useIsDesktop();

  const body = (
    <nav aria-label={title} className="xu:flex xu:h-full xu:flex-col xu:gap-5">
      {header && <div className="xu:px-1">{header}</div>}
      {groups.map((g, gi) => (
        <div key={gi} className="xu:flex xu:flex-col xu:gap-1">
          {g.title && <p className="xu:m-0 xu:px-3 xu:text-xs xu:font-semibold xu:uppercase xu:tracking-wide xu:text-muted">{g.title}</p>}
          <ul className="xu:m-0 xu:flex xu:list-none xu:flex-col xu:gap-0.5 xu:p-0">
            {g.items.map((item, i) => {
              const p: AnchorHTMLAttributes<HTMLAnchorElement> = {
                href: item.href,
                'aria-current': item.current ? 'page' : undefined,
                onClick: () => onOpenChange?.(false),
                className: cx(
                  'xu-focus xu:flex xu:min-h-10 xu:items-center xu:gap-3 xu:rounded-lg xu:px-3 xu:text-sm xu:font-medium xu:transition-colors xu:pointer-coarse:min-h-11',
                  item.current ? 'xu:bg-accent-soft xu:text-accent' : 'xu:text-fg xu:hover:bg-accent-soft',
                ),
              };
              const content = (
                <>
                  {item.icon && <span className="xu:inline-flex xu:size-5 xu:shrink-0 xu:items-center xu:justify-center" aria-hidden="true">{item.icon}</span>}
                  <span className="xu:min-w-0 xu:flex-1 xu:truncate">{item.label}</span>
                  {item.badge && <span className="xu:rounded-full xu:bg-accent-soft xu:px-2 xu:text-xs xu:text-accent">{item.badge}</span>}
                </>
              );
              return <li key={i}>{renderLink ? renderLink(item, { ...p, children: content }) : <a {...p}>{content}</a>}</li>;
            })}
          </ul>
        </div>
      ))}
      {footer && <div className="xu:mt-auto xu:px-1">{footer}</div>}
    </nav>
  );

  if (isDesktop) {
    return (
      <aside {...native} {...scopeAttrs(scope)} className={cx('xu-surface xu:sticky xu:top-0 xu-scroll xu:h-dvh xu:w-64 xu:shrink-0 xu:overflow-y-auto xu:border-y-0 xu:border-l-0 xu:p-3 xu:text-fg', className)}>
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
