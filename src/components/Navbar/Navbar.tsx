import { useEffect, useId, useState, type AnchorHTMLAttributes, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { useEscapeKey, useIsDesktop } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface NavItem {
  label: ReactNode;
  href: string;
  current?: boolean;
}

export interface NavbarProps extends Omit<HTMLAttributes<HTMLElement>, 'children'>, ScopeProps {
  /** Logo / product name, usually wrapped in a link. */
  brand: ReactNode;
  links?: NavItem[];
  /** Right-hand area: theme switch, avatar, sign-in button… */
  actions?: ReactNode;
  /** Stay pinned to the top while scrolling. */
  sticky?: boolean;
  /**
   * Render links with your router, e.g.
   * `renderLink={(item, props) => <NavLink to={item.href} {...props}>{item.label}</NavLink>}`.
   */
  renderLink?: (item: NavItem, props: AnchorHTMLAttributes<HTMLAnchorElement>) => ReactNode;
  /** Called whenever a navigation link (desktop or mobile) is clicked. */
  onLinkClick?: (item: NavItem, event: MouseEvent<HTMLAnchorElement>) => void;
  menuLabel?: string;
}

const linkCls = (current?: boolean) =>
  cx(
    'xu-focus xu:inline-flex xu:min-h-10 xu:items-center xu:rounded-lg xu:px-2.5 xu:text-sm xu:whitespace-nowrap xu:transition-colors xu:pointer-coarse:min-h-11',
    current
      ? 'xu:bg-accent-soft xu:text-accent xu:font-semibold xu:shadow-[inset_0_-2px_0_var(--xu-accent)]'
      : 'xu:font-medium xu:text-muted xu:hover:bg-surface-2 xu:hover:text-fg',
  );

/** Top bar: inline links from `md` up, a disclosure menu (aria-expanded) on phones. */
export function Navbar(props: NavbarProps) {
  const [scope, rest] = splitScope(props);
  const { brand, links = [], actions, sticky, renderLink, onLinkClick, menuLabel = 'Menu', className, ...native } = rest;
  const [open, setOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const panelId = useId();

  useEscapeKey(() => setOpen(false), open);
  // Leaving the phone layout while the menu is open would leave stale state behind.
  useEffect(() => { if (isDesktop) setOpen(false); }, [isDesktop]);

  const renderItem = (item: NavItem) => {
    const p: AnchorHTMLAttributes<HTMLAnchorElement> = {
      href: item.href,
      'aria-current': item.current ? 'page' : undefined,
      className: linkCls(item.current),
      onClick: (e) => {
        setOpen(false);
        onLinkClick?.(item, e);
      },
    };
    return renderLink ? renderLink(item, p) : <a {...p}>{item.label}</a>;
  };

  return (
    <header
      {...native}
      {...scopeAttrs(scope)}
      className={cx('xu-surface xu:z-40 xu:w-full xu:border-x-0 xu:border-t-0 xu:text-fg', sticky && 'xu:sticky xu:top-0', className)}
    >
      <nav aria-label="Main" className="xu:mx-auto xu:flex xu:flex-wrap xu:min-h-14 xu:w-full xu:max-w-7xl xu:items-center xu:gap-2 xu:px-4 xu:sm:px-6 xu:lg:px-8">
        <div className="xu:mr-2 xu:flex xu:items-center xu:font-semibold">{brand}</div>
        <ul className="xu-nav-links xu:m-0 xu:hidden xu:min-w-0 xu:list-none xu:flex-wrap xu:items-center xu:gap-1 xu:p-0 xu:md:flex">
          {links.map((l, i) => <li key={i}>{renderItem(l)}</li>)}
        </ul>
        <div className="xu:ml-auto xu:flex xu:items-center xu:gap-2">
          {actions}
          <button
            type="button"
            className="xu-focus xu:inline-flex xu:size-10 xu:items-center xu:justify-center xu:rounded-lg xu:text-fg xu:hover:bg-accent-soft xu:md:hidden xu:pointer-coarse:size-11"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={menuLabel}
            onClick={() => setOpen((o) => !o)}
          >
            <svg className="xu:size-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="m5 5 10 10M15 5 5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
            </svg>
          </button>
        </div>
      </nav>
      <div id={panelId} hidden={!open} className="xu:border-t xu:border-line xu:px-4 xu:py-2 xu:md:hidden">
        <ul className="xu-nav-links xu:m-0 xu:flex xu:list-none xu:flex-col xu:gap-1 xu:p-0">
          {links.map((l, i) => <li key={i} className="xu:flex xu:*:flex-1">{renderItem(l)}</li>)}
        </ul>
      </div>
    </header>
  );
}
