import { type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface Step {
  label: ReactNode;
  description?: ReactNode;
}
export interface StepperProps extends HTMLAttributes<HTMLOListElement>, ScopeProps {
  steps: Step[];
  /** 0-based index of the current step. */
  current: number;
}

/** Progress through a multi-step flow. Vertical on phones, horizontal from `sm`. */
export function Stepper(props: StepperProps) {
  const [scope, rest] = splitScope(props);
  const { steps, current, className, ...native } = rest;
  return (
    <ol {...native} {...scopeAttrs(scope)} className={cx('xu:m-0 xu:flex xu:list-none xu:flex-col xu:gap-4 xu:p-0 xu:sm:flex-row xu:sm:gap-2', className)}>
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={i} aria-current={active ? 'step' : undefined} className="xu:flex xu:flex-1 xu:items-start xu:gap-3 xu:sm:flex-col xu:sm:gap-2">
            <div className="xu:flex xu:items-center xu:gap-2 xu:sm:w-full">
              <span
                className={cx(
                  'xu:inline-flex xu:size-8 xu:shrink-0 xu:items-center xu:justify-center xu:rounded-full xu:text-sm xu:font-semibold',
                  done || active ? 'xu:bg-accent-solid xu:text-accent-solid-fg' : 'xu:border xu:border-line xu:bg-field xu:text-muted',
                )}
              >
                {done ? (
                  <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                ) : (
                  i + 1
                )}
              </span>
              {i < steps.length - 1 && <span aria-hidden="true" className={cx('xu:hidden xu:h-0.5 xu:flex-1 xu:rounded xu:sm:block', done ? 'xu:bg-accent' : 'xu:bg-line')} />}
            </div>
            <div className="xu:text-sm">
              <p className={cx('xu:m-0 xu:font-medium', active ? 'xu:text-fg' : 'xu:text-muted')}>
                {s.label}
                <span className="xu-sr-only">{done ? ' (completed)' : active ? ' (current step)' : ''}</span>
              </p>
              {s.description && <p className="xu:m-0 xu:text-xs xu:text-muted">{s.description}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
