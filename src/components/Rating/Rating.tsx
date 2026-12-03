import { useId, useState } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface RatingProps extends ScopeProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  max?: number;
  /** Display only (e.g. average reviews). Rendered as an image with a text alternative. */
  readOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** Group label, e.g. "Rate this product". */
  'aria-label'?: string;
  className?: string;
}
const sizes = { sm: 'xu:size-4', md: 'xu:size-6', lg: 'xu:size-8' };
const star = 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8-4.3-4.1 5.9-.9L12 3.5Z';

/** Star rating. Input mode is a native radio group (arrow keys work); readOnly is a labelled image. */
export function Rating(props: RatingProps) {
  const [scope, rest] = splitScope(props);
  const { value, defaultValue = 0, onValueChange, max = 5, readOnly, size = 'md', className, 'aria-label': label = 'Rating' } = rest;
  const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange);
  const [hover, setHover] = useState(0);
  const name = useId();
  const shown = hover || current;
  const Star = ({ on }: { on: boolean }) => (
    <svg className={cx(sizes[size], on ? 'xu:text-warning' : 'xu:text-line')} viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      <path d={star} />
    </svg>
  );

  if (readOnly) {
    return (
      <span role="img" aria-label={`${label}: ${current} out of ${max}`} {...scopeAttrs(scope)} className={cx('xu:inline-flex xu:gap-0.5', className)}>
        {Array.from({ length: max }, (_, i) => <Star key={i} on={i < current} />)}
      </span>
    );
  }

  return (
    <div role="radiogroup" aria-label={label} {...scopeAttrs(scope)} className={cx('xu:inline-flex xu:gap-0.5', className)} onMouseLeave={() => setHover(0)}>
      {Array.from({ length: max }, (_, i) => {
        const n = i + 1;
        return (
          <label key={n} onMouseEnter={() => setHover(n)} className="xu:relative xu:inline-flex xu:cursor-pointer xu:rounded xu:p-0.5 xu:has-focus-visible:outline-2 xu:has-focus-visible:outline-accent xu:pointer-coarse:p-1.5">
            <input type="radio" name={name} value={n} checked={current === n} onChange={() => setCurrent(n)} aria-label={`${n} star${n > 1 ? 's' : ''}`} className="xu-sr-only" />
            <Star on={n <= shown} />
          </label>
        );
      })}
    </div>
  );
}
