import { forwardRef, useState, type HTMLAttributes } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement>, ScopeProps {
  /** Image URL. Falls back to initials if missing or broken. */
  src?: string;
  /** Person's full name: used for initials AND as the accessible name. */
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'away' | 'busy' | 'offline';
}

const sizes = {
  xs: 'xu:size-6 xu:text-[10px]',
  sm: 'xu:size-8 xu:text-xs',
  md: 'xu:size-10 xu:text-sm',
  lg: 'xu:size-14 xu:text-lg',
  xl: 'xu:size-20 xu:text-2xl',
};
const statusColor = {
  online: 'xu:bg-success',
  away: 'xu:bg-warning',
  busy: 'xu:bg-danger',
  offline: 'xu:bg-muted',
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(props, ref) {
  const [scope, rest] = splitScope(props);
  const { src, name, size = 'md', status, className, ...native } = rest;
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;
  return (
    <span
      ref={ref}
      role="img"
      aria-label={status ? `${name}, ${status}` : name}
      {...native}
      {...scopeAttrs(scope)}
      className={cx('xu:relative xu:inline-flex xu:shrink-0', sizes[size], className)}
    >
      <span className="xu:inline-flex xu:size-full xu:items-center xu:justify-center xu:overflow-hidden xu:rounded-full xu:bg-accent-soft xu:font-semibold xu:text-accent">
        {showImage ? (
          <img src={src} alt="" className="xu:size-full xu:object-cover" onError={() => setFailed(true)} loading="lazy" decoding="async" />
        ) : (
          <span aria-hidden="true">{initials(name)}</span>
        )}
      </span>
      {status && (
        <span className={cx('xu:absolute xu:bottom-0 xu:right-0 xu:size-[28%] xu:min-h-2 xu:min-w-2 xu:rounded-full xu:ring-2 xu:ring-surface', statusColor[status])} />
      )}
    </span>
  );
});
