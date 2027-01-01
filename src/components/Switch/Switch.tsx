import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export type SwitchShape =
  | 'refined'
  | 'slant'
  | 'round'
  | 'cyber'
  | 'quantum'
  | 'liquid'
  | 'hologram'
  | 'kinetic';

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>, ScopeProps {
  label?: ReactNode;
  description?: ReactNode;
  /** Visual style: classic (`refined`, `slant`, `round`) or futuristic animated (`cyber`, `quantum`, `liquid`, `hologram`, `kinetic`). */
  shape?: SwitchShape;
  /** ON / OFF text inside the track. Default true; `false` makes a compact switch. */
  labels?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** Text inside the track. Keep them short (ON / OFF, YES / NO). */
  onLabel?: string;
  offLabel?: string;
  /** Toggle squash: the knob stretches along the track while it travels, then settles back. Off under reduced motion. */
  squash?: boolean;
}

/** An on/off setting that applies immediately (use Checkbox for choices submitted with a form). */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(props, ref) {
  const [scope, rest] = splitScope(props);
  const { label, description, shape = 'refined', labels = true, size = 'md', onLabel = 'ON', offLabel = 'OFF', squash, className, onChange, ...native } = rest;
  // The squash only plays after a real change, never on first paint.
  const [moved, setMoved] = useState(false);
  return (
    <label
      {...scopeAttrs(scope)}
      className={cx('xu:inline-flex xu:items-start xu:gap-3 xu:cursor-pointer xu:has-disabled:cursor-not-allowed xu:has-disabled:opacity-50 xu:min-h-7 xu:pointer-coarse:min-h-11 xu:pointer-coarse:items-center', className)}
    >
      <span className="xu-sw" data-shape={shape} data-size={size} data-labels={labels} data-squash={squash && moved ? '' : undefined}>
        {/* The input comes first so the track, thumb and labels can react to :checked. */}
        <input ref={ref} type="checkbox" role="switch" {...native} onChange={(e) => { if (squash) setMoved(true); onChange?.(e); }} className="xu-focus" />
        <span className="xu-sw-track" aria-hidden="true">
          <span className="xu-sw-track-fx" />
        </span>
        <span className="xu-sw-label xu-sw-on" aria-hidden="true">{onLabel}</span>
        <span className="xu-sw-label xu-sw-off" aria-hidden="true">{offLabel}</span>
        <span className="xu-sw-thumb" aria-hidden="true">
          <span className="xu-sw-thumb-core" />
        </span>
      </span>
      {(label || description) && (
        <span className="xu:flex xu:flex-col xu:text-sm xu:leading-7">
          {label && <span className="xu:font-medium xu:text-fg">{label}</span>}
          {description && <span className="xu:text-muted xu:leading-5">{description}</span>}
        </span>
      )}
    </label>
  );
});
