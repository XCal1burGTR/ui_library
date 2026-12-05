import { type HTMLAttributes } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Avatar, type AvatarProps } from '../Avatar/Avatar';

export interface AvatarGroupItem {
  name: string;
  src?: string;
  status?: AvatarProps['status'];
}

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement>, ScopeProps {
  items: AvatarGroupItem[];
  /** Maximum avatars shown before collapsing the rest into a `+N` counter. Default `4`. */
  max?: number;
  size?: AvatarProps['size'];
  /** Accessible name for the group, e.g. `"Care team"`. */
  label?: string;
}

const sizes: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'xu:size-6 xu:text-[10px]',
  sm: 'xu:size-8 xu:text-xs',
  md: 'xu:size-10 xu:text-sm',
  lg: 'xu:size-14 xu:text-base',
  xl: 'xu:size-20 xu:text-xl',
};
const overlap: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'xu:-space-x-1',
  sm: 'xu:-space-x-1.5',
  md: 'xu:-space-x-2',
  lg: 'xu:-space-x-3',
  xl: 'xu:-space-x-4',
};

/** Stacked overlapping avatars with an automatic `+N` overflow badge. */
export function AvatarGroup(props: AvatarGroupProps) {
  const [scope, rest] = splitScope(props);
  const { items, max = 4, size = 'md', label = 'People', className, ...native } = rest;
  const shown = items.slice(0, max);
  const extra = Math.max(0, items.length - shown.length);

  return (
    <div
      role="group"
      aria-label={`${label} (${items.length})`}
      {...native}
      {...scopeAttrs(scope)}
      className={cx('xu:inline-flex xu:items-center', overlap[size], className)}
    >
      {shown.map((item, i) => (
        <Avatar
          key={`${item.name}-${i}`}
          name={item.name}
          src={item.src}
          status={item.status}
          size={size}
          className="xu:rounded-full xu:ring-2 xu:ring-surface"
        />
      ))}
      {extra > 0 && (
        <span
          aria-label={`${extra} more`}
          className={cx(
            'xu:relative xu:inline-flex xu:shrink-0 xu:items-center xu:justify-center xu:rounded-full xu:bg-surface-2 xu:font-semibold xu:text-fg xu:ring-2 xu:ring-surface',
            sizes[size],
          )}
        >
          +{extra}
        </span>
      )}
    </div>
  );
}
