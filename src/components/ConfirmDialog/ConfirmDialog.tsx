import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '../Button/Button';
import { Dialog, type DialogProps } from '../Dialog/Dialog';

export interface ConfirmDialogProps extends Omit<DialogProps, 'footer' | 'children' | 'showClose'> {
  /** Name the thing and the consequence: "Delete 'Q3 report.pdf' (24 MB)? This can't be undone." */
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Destructive styling for the confirm button. */
  danger?: boolean;
  /** May be async. The dialog stays open with the button loading, closes on success, and shows the error if it throws. */
  onConfirm: () => void | Promise<void>;
  /** Message shown if `onConfirm` throws. */
  errorMessage?: string;
}

/**
 * A "Are you sure?" dialog done properly: specific button verbs, focus starts on Cancel for destructive actions,
 * the confirm button shows progress and can't be double-clicked, and a failure keeps the dialog open with the reason.
 */
export function ConfirmDialog({ open, onOpenChange, onConfirm, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger, errorMessage = 'Something went wrong. Nothing was changed. Try again.', title, description, ...rest }: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (open) setError(null); }, [open]);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : errorMessage);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      {...rest}
      open={open}
      onOpenChange={(o) => { if (!busy) onOpenChange(o); }} // no closing mid-request
      size="sm"
      title={title}
      description={description}
      showClose={false}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={busy} autoFocus={danger}>{cancelLabel}</Button>
          <Button danger={danger} loading={busy} loadingLabel="Working" onClick={confirm}>{confirmLabel}</Button>
        </>
      }
    >
      {error && <p role="alert" className="xu-enter xu:m-0 xu:rounded-lg xu:border xu:border-danger/40 xu:bg-danger/10 xu:p-3 xu:text-sm xu:text-fg">{error}</p>}
    </Dialog>
  );
}
