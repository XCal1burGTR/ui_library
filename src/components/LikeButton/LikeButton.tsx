import { forwardRef, useId, useState, type ButtonHTMLAttributes, type CSSProperties } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface LikeButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'children'>, ScopeProps {
  /** Controlled liked state. */
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** Accessible name. It stays the same when liked (the pressed state is announced). Default "Like". */
  label?: string;
  /** Optional count shown next to the heart, and read out after the label. */
  count?: number;
  size?: 'sm' | 'md' | 'lg';
  /** `red` (default) for a classic like, or `accent` to follow the theme accent. */
  tone?: 'red' | 'accent';
}

const HEART = 'M12 20.6s-7.6-4.5-9.1-9.4C1.8 7.7 4 4.6 7.3 4.6c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.3 0 5.5 3.1 4.4 6.6-1.5 4.9-9.1 9.4-9.1 9.4Z';

/**
 * Liquid heart: a like toggle (`aria-pressed`) whose heart fills with liquid from the bottom and bursts when liked.
 * Pair it with optimistic UI: update at once and roll back quietly if the server says no. Reduced motion fills it
 * without the wave or the burst.
 */
export const LikeButton = forwardRef<HTMLButtonElement, LikeButtonProps>(function LikeButton(props, ref) {
  const [scope, rest] = splitScope(props);
  const { pressed, defaultPressed = false, onPressedChange, label = 'Like', count, size = 'md', tone = 'red', className, onClick, style, ...native } = rest;
  const [on, setOn] = useControllableState(pressed, defaultPressed, onPressedChange);
  const [burst, setBurst] = useState(0); // bumps on each like, so the burst replays; never on first paint
  const clip = `xu-like-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={on}
      {...native}
      {...scopeAttrs(scope)}
      data-size={size}
      data-tone={tone}
      style={style as CSSProperties}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (!on) setBurst((b) => b + 1);
        setOn(!on);
      }}
      className={cx('xu-like xu-focus', className)}
    >
      <span className="xu-sr-only">{label}</span>
      <span className="xu-like-heart" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <defs>
            <clipPath id={clip}><path d={HEART} /></clipPath>
          </defs>
          <g clipPath={`url(#${clip})`}>
            <g className="xu-like-liquid">
              <path className="xu-like-wave" d="M-24 6c4 0 4-2 8-2s4 2 8 2 4-2 8-2 4 2 8 2 4-2 8-2 4 2 8 2 4-2 8-2 4 2 8 2V30H-24Z" />
            </g>
          </g>
          <path className="xu-like-outline" d={HEART} fill="none" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
        {on && burst > 0 && (
          <span key={burst} className="xu-like-burst">
            {Array.from({ length: 6 }, (_, i) => <i key={i} style={{ '--k': i } as CSSProperties} />)}
          </span>
        )}
      </span>
      {count !== undefined && <span className="xu-like-count">{count}</span>}
    </button>
  );
});
