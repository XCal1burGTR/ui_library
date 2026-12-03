import { type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface DividerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, ScopeProps {
  orientation?: 'horizontal' | 'vertical';
  /** Text in the middle of a horizontal divider, e.g. "or". */
  children?: ReactNode;
}

export function Divider(props: DividerProps) {
  const [scope, rest] = splitScope(props);
  const { orientation = 'horizontal', children, className, ...native } = rest;
  if (orientation === 'vertical') {
    return <div role="separator" aria-orientation="vertical" {...native} {...scopeAttrs(scope)} className={cx('xu:w-px xu:self-stretch xu:bg-line', className)} />;
  }
  return (
    <div role="separator" {...native} {...scopeAttrs(scope)} className={cx('xu:flex xu:items-center xu:gap-3 xu:text-xs xu:text-muted', className)}>
      <span className="xu:h-px xu:flex-1 xu:bg-line" />
      {children && <span>{children}</span>}
      {children && <span className="xu:h-px xu:flex-1 xu:bg-line" />}
    </div>
  );
}
