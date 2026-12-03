import { forwardRef, type HTMLAttributes } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface CardProps extends HTMLAttributes<HTMLDivElement>, ScopeProps {
  /** `elevated` shadow, `outlined` border only, `accent` tinted with the accent colour. */
  variant?: 'elevated' | 'outlined' | 'accent';
  /** Hover/press feedback. Pair with an `onClick` or put a link inside. */
  interactive?: boolean;
  /** Inner spacing. Default `md` (16px on phones, 24px from `sm` up). */
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const pads = {
  none: '',
  sm: 'xu:p-3 xu:sm:p-4',
  md: 'xu:p-4 xu:sm:p-6',
  lg: 'xu:p-6 xu:sm:p-8',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(props, ref) {
  const [scope, rest] = splitScope(props);
  const { variant = 'elevated', interactive, padding = 'md', className, ...native } = rest;
  return (
    <div
      ref={ref}
      {...native}
      {...scopeAttrs(scope)}
      className={cx(
        'xu-surface xu:rounded-2xl xu:text-fg',
        pads[padding],
        variant === 'elevated' && 'xu:shadow-xu-md',
        variant === 'accent' && 'xu:!border-accent/40 xu:!bg-accent-soft',
        interactive && 'xu-focus xu:cursor-pointer xu:transition xu:duration-150 xu:hover:-translate-y-0.5 xu:hover:shadow-xu-lg xu:motion-reduce:transition-none xu:motion-reduce:hover:translate-y-0',
        className,
      )}
    />
  );
});

export function CardHeader({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div {...p} className={cx('xu:mb-3 xu:flex xu:flex-col xu:gap-1', className)} />;
}
export function CardTitle({ className, ...p }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 {...p} className={cx('xu:m-0 xu:text-lg xu:font-semibold xu:leading-snug xu:text-fg', className)} />;
}
export function CardDescription({ className, ...p }: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...p} className={cx('xu:m-0 xu:text-sm xu:text-muted', className)} />;
}
export function CardBody({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div {...p} className={cx('xu:text-sm xu:text-fg', className)} />;
}
export function CardFooter({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div {...p} className={cx('xu:mt-4 xu:flex xu:flex-wrap xu:items-center xu:gap-2', className)} />;
}
