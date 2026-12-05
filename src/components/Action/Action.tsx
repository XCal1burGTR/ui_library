import { type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { DropdownMenu, type MenuEntry } from '../DropdownMenu/DropdownMenu';
import { Tooltip } from '../Tooltip/Tooltip';

export type ActionIconName = 'edit' | 'view' | 'delete' | 'copy' | 'duplicate' | 'archive' | 'download';

export interface ActionItem {
  /** Action label (used for tooltip + aria-label on inline buttons, and text in the overflow menu). */
  label: string;
  /** Built-in icon name (`edit`, `view`, `delete`, `copy`, `duplicate`, `archive`, `download`) or custom icon node. */
  icon?: ActionIconName | ReactNode;
  onSelect: () => void;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  /**
   * Where to render this action:
   * - `inline`: icon button directly in the cell
   * - `menu`: inside the `•••` overflow dropdown
   * - `auto` (default): up to `maxInline` non-danger actions with an icon appear inline; the rest go into the `•••` menu
   */
  placement?: 'inline' | 'menu' | 'auto';
}

export type ActionEntry = ActionItem | { type: 'separator' };

export interface ActionProps extends ScopeProps {
  /** Declarative list of actions (plus optional separators). */
  items?: ActionEntry[];
  /** Convenience shorthand: adds an Edit action (with pencil icon). */
  onEdit?: () => void;
  /** Convenience shorthand: adds a View action (with eye icon). */
  onView?: () => void;
  /** Convenience shorthand: adds a destructive Delete action (with trash icon, placed in the overflow menu by default). */
  onDelete?: () => void;
  editLabel?: string;
  viewLabel?: string;
  deleteLabel?: string;
  /** Maximum number of `auto` actions rendered inline before overflowing into `•••`. Default `1`. */
  maxInline?: number;
  /** Row subject used to qualify accessible names (e.g. `"Edit Aarav Mehta"`). */
  rowLabel?: string;
  /** Accessible name for the `•••` overflow menu. Default `"More actions"`. */
  menuLabel?: string;
  align?: 'start' | 'end';
  size?: 'sm' | 'md';
  className?: string;
}

const ICONS: Record<ActionIconName, ReactNode> = {
  edit: <><path d="M13.5 3.5a1.8 1.8 0 0 1 2.5 2.5L6.5 15.5 3 16.5l1-3.5 9.5-9.5Z" /><path d="m11.5 5.5 2.5 2.5" /></>,
  view: <><path d="M2 10s3.2-5.5 8-5.5S18 10 18 10s-3.2 5.5-8 5.5S2 10 2 10Z" /><circle cx="10" cy="10" r="2.3" /></>,
  delete: <path d="M4 5.5h12M7.5 5.5V4h5v1.5m-6 0 .6 10a1 1 0 0 0 1 .9h3.8a1 1 0 0 0 1-.9l.6-10" />,
  copy: <><rect x="7" y="7" width="9" height="9" rx="1.8" /><path d="M4.5 13H4a1.5 1.5 0 0 1-1.5-1.5V4A1.5 1.5 0 0 1 4 2.5h7.5A1.5 1.5 0 0 1 13 4v.5" /></>,
  duplicate: <><rect x="7" y="7" width="9" height="9" rx="1.8" /><path d="M11.5 9.5v4M9.5 11.5h4M4.5 13H4a1.5 1.5 0 0 1-1.5-1.5V4A1.5 1.5 0 0 1 4 2.5h7.5A1.5 1.5 0 0 1 13 4v.5" /></>,
  archive: <><rect x="3" y="3.5" width="14" height="3.5" rx="1" /><path d="M4.5 7v8.5a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V7M8 10.5h4" /></>,
  download: <path d="M10 3.5v9m0 0-3.5-3.5M10 12.5l3.5-3.5M4 16h12" />,
};

function renderIcon(icon: ActionItem['icon']): ReactNode {
  if (!icon) return null;
  if (typeof icon === 'string' && icon in ICONS) {
    return (
      <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {ICONS[icon as ActionIconName]}
      </svg>
    );
  }
  return icon;
}

const iconBtnBase =
  'xu-focus xu:inline-flex xu:items-center xu:justify-center xu:rounded-full xu:transition-colors xu:duration-150 xu:cursor-pointer ' +
  'xu:disabled:cursor-not-allowed xu:disabled:opacity-40 xu:motion-safe:active:scale-95';

/** Row actions cell for tables and lists: quiet inline icon button(s) + a portalled `•••` overflow menu. */
export function Action(props: ActionProps) {
  const [scope, rest] = splitScope(props);
  const {
    items = [], onEdit, onView, onDelete, editLabel = 'Edit', viewLabel = 'View', deleteLabel = 'Delete',
    maxInline = 1, rowLabel, menuLabel = 'More actions', align = 'end', size = 'sm', className,
  } = rest;

  const combined: ActionEntry[] = [];
  if (onEdit) combined.push({ label: editLabel, icon: 'edit', onSelect: onEdit });
  if (onView) combined.push({ label: viewLabel, icon: 'view', onSelect: onView });
  combined.push(...items);
  if (onDelete) {
    if (combined.length > 0) combined.push({ type: 'separator' });
    combined.push({ label: deleteLabel, icon: 'delete', danger: true, placement: 'menu', onSelect: onDelete });
  }

  const inline: ActionItem[] = [];
  const rawMenu: ActionEntry[] = [];
  let autoCount = 0;

  for (const entry of combined) {
    if ('type' in entry && entry.type === 'separator') {
      rawMenu.push(entry);
      continue;
    }
    const item = entry as ActionItem;
    const mode = item.placement ?? 'auto';
    const canAutoInline = mode === 'auto' && !item.danger && Boolean(item.icon) && autoCount < maxInline;
    if (mode === 'inline' || canAutoInline) {
      if (mode === 'auto') autoCount++;
      inline.push(item);
    } else {
      rawMenu.push(item);
    }
  }

  // Trim leading, trailing, and consecutive separators after inline extraction.
  const menuEntries: MenuEntry[] = [];
  for (const entry of rawMenu) {
    if ('type' in entry && entry.type === 'separator') {
      if (menuEntries.length > 0 && !('type' in menuEntries[menuEntries.length - 1] && menuEntries[menuEntries.length - 1].type === 'separator')) {
        menuEntries.push({ type: 'separator' });
      }
      continue;
    }
    const item = entry as ActionItem;
    menuEntries.push({
      label: item.label,
      icon: renderIcon(item.icon),
      onSelect: item.onSelect,
      shortcut: item.shortcut,
      danger: item.danger,
      disabled: item.disabled,
    });
  }
  if (menuEntries.length > 0 && 'type' in menuEntries[menuEntries.length - 1] && menuEntries[menuEntries.length - 1].type === 'separator') {
    menuEntries.pop();
  }

  const dim = size === 'md' ? 'xu:size-9 xu:pointer-coarse:size-11' : 'xu:size-8 xu:pointer-coarse:size-11';
  const qualify = (base: string) => (rowLabel ? `${base} ${rowLabel}` : base);

  return (
    <div
      {...scopeAttrs(scope)}
      onClick={(e) => e.stopPropagation()}
      className={cx('xu:inline-flex xu:items-center xu:justify-end xu:gap-1', className)}
    >
      {inline.map((item, idx) => (
        <Tooltip key={`${item.label}-${idx}`} content={item.label}>
          <button
            type="button"
            disabled={item.disabled}
            aria-label={qualify(item.label)}
            onClick={item.onSelect}
            className={cx(
              iconBtnBase,
              dim,
              item.danger
                ? 'xu:text-danger xu:hover:bg-danger/10'
                : 'xu:text-muted xu:hover:bg-surface-2 xu:hover:text-fg',
            )}
          >
            {renderIcon(item.icon)}
          </button>
        </Tooltip>
      ))}
      {menuEntries.length > 0 && (
        <DropdownMenu
          align={align}
          label={rowLabel ? `${menuLabel} for ${rowLabel}` : menuLabel}
          items={menuEntries}
          trigger={
            <button
              type="button"
              aria-label={rowLabel ? `${menuLabel} for ${rowLabel}` : menuLabel}
              className={cx(iconBtnBase, dim, 'xu:text-muted xu:hover:bg-surface-2 xu:hover:text-fg xu:aria-expanded:bg-surface-2 xu:aria-expanded:text-fg')}
            >
              <svg className="xu:size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <circle cx="4.5" cy="10" r="1.4" />
                <circle cx="10" cy="10" r="1.4" />
                <circle cx="15.5" cy="10" r="1.4" />
              </svg>
            </button>
          }
        />
      )}
    </div>
  );
}

export const RowActions = Action;
