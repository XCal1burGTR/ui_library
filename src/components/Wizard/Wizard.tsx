import { useState, type ReactNode } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { Stepper } from '../Stepper/Stepper';

export interface WizardStep {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  content: ReactNode;
  /** Optional sync or async check before moving past this step. Return `false` (or reject) to stay on the current step. */
  validate?: () => boolean | Promise<boolean>;
  /** Inline error banner for this step. */
  error?: ReactNode;
}

export interface WizardProps extends ScopeProps {
  steps: WizardStep[];
  current?: number;
  defaultCurrent?: number;
  onCurrentChange?: (step: number) => void;
  onComplete?: () => void | Promise<void>;
  backLabel?: string;
  nextLabel?: string;
  completeLabel?: string;
  className?: string;
}

/** Multi-step flow wrapping `Stepper` with validation, loading state, and Back / Next / Complete controls. */
export function Wizard(props: WizardProps) {
  const [scope, rest] = splitScope(props);
  const {
    steps, current, defaultCurrent = 0, onCurrentChange, onComplete,
    backLabel = 'Back', nextLabel = 'Continue', completeLabel = 'Finish', className,
  } = rest;
  const [idx, setIdx] = useControllableState<number>(current, defaultCurrent, onCurrentChange);
  const [busy, setBusy] = useState(false);

  const safeIdx = Math.min(Math.max(0, idx), Math.max(0, steps.length - 1));
  const step = steps[safeIdx];
  const last = safeIdx === steps.length - 1;

  const advance = async () => {
    if (!step || busy) return;
    setBusy(true);
    try {
      const ok = step.validate ? await step.validate() : true;
      if (!ok) return;
      if (last) await onComplete?.();
      else setIdx(safeIdx + 1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div {...scopeAttrs(scope)} className={cx('xu:flex xu:flex-col xu:gap-5 xu:text-fg', className)}>
      <Stepper current={safeIdx} steps={steps.map((s) => ({ label: s.label, description: s.description }))} />

      <div className="xu-surface xu:rounded-2xl xu:p-4 xu:sm:p-6">
        {step?.error && (
          <Alert status="danger" className="xu:mb-4">{step.error}</Alert>
        )}
        <div>{step?.content}</div>

        <div className="xu:mt-6 xu:flex xu:flex-wrap xu:items-center xu:justify-between xu:gap-3 xu:border-t xu:border-line xu:pt-4">
          <span className="xu:text-xs xu:text-muted">Step {safeIdx + 1} of {steps.length}</span>
          <div className="xu:flex xu:items-center xu:gap-2">
            {safeIdx > 0 && (
              <Button variant="outline" disabled={busy} onClick={() => setIdx(safeIdx - 1)}>
                {backLabel}
              </Button>
            )}
            <Button loading={busy} onClick={advance}>
              {last ? completeLabel : nextLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
