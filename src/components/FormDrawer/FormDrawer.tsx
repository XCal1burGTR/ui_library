import { useEffect, useState, type ReactNode } from 'react';
import { cx, type ScopeProps } from '../../utils/scope';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog';
import { Drawer } from '../Drawer/Drawer';
import { EmptyState } from '../EmptyState/EmptyState';
import { Skeleton } from '../Skeleton/Skeleton';

export interface FormDrawerConflict {
  message?: ReactNode;
  onKeepMine: () => void;
  onUseLatest: () => void;
}

export interface FormDrawerProps extends ScopeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  children?: ReactNode;
  /** Runs on Save. May be async: the footer shows "Saving…", Cancel and Esc are blocked, a throw shows the error and keeps the drawer open. */
  onSave: () => void | Promise<void>;
  /** True when the form has unsaved edits: closing then asks "Discard changes?". */
  dirty?: boolean;
  /** Close by itself after a successful save. Default true. */
  closeOnSave?: boolean;
  /** Shows a skeleton instead of the form while the record loads. */
  loading?: boolean;
  /** Shows this message with "Try again" instead of the form (the record couldn't load). */
  loadError?: ReactNode;
  onRetry?: () => void;
  /** Someone else saved while this drawer was open. */
  conflict?: FormDrawerConflict | null;
  saveLabel?: string;
  cancelLabel?: string;
  /** Disable Save without an error (form invalid). Use `saveHint` to say why. */
  saveDisabled?: boolean;
  saveHint?: ReactNode;
  /** Extra footer content on the left, e.g. a Delete button. */
  footerStart?: ReactNode;
  /** Message used when `onSave` throws without one. */
  saveErrorMessage?: string;
  width?: string;
  side?: 'left' | 'right';
}

/**
 * Side drawer for editing a record: scrolling body, sticky Cancel / Save footer, and all the states in between:
 * loading skeleton, load error + retry, "someone else changed this", saving, save error and a discard-changes confirm.
 */
export function FormDrawer(props: FormDrawerProps) {
  const {
    open, onOpenChange, title, children, onSave, dirty, closeOnSave = true, loading, loadError, onRetry, conflict, saveLabel = 'Save', cancelLabel = 'Cancel',
    saveDisabled, saveHint, footerStart, saveErrorMessage = "Couldn't save. Your changes are still here: try again.", width = '32rem', side = 'right', mode, accent, glass,
  } = props;
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [askDiscard, setAskDiscard] = useState(false);
  useEffect(() => { if (open) { setSaveError(null); setSaving(false); } }, [open]);

  const blocked = Boolean(loading || loadError);
  const requestClose = () => {
    if (saving) return;
    if (dirty && !blocked) setAskDiscard(true);
    else onOpenChange(false);
  };
  const save = async () => {
    if (saving || saveDisabled || blocked) return;
    setSaving(true);
    setSaveError(null);
    try {
      await onSave();
      if (closeOnSave) onOpenChange(false);
    } catch (e) {
      setSaveError(e instanceof Error && e.message ? e.message : saveErrorMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Drawer
        mode={mode}
        accent={accent}
        glass={glass}
        open={open}
        onOpenChange={(o) => (o ? onOpenChange(true) : requestClose())}
        dismissible={!saving}
        side={side}
        title={title}
        style={{ ['--xu-drawer-w' as string]: width }}
        footer={
          <>
            {saveError && <div className="xu:w-full"><Alert status="danger" title="Not saved">{saveError}</Alert></div>}
            {footerStart && <div className="xu:mr-auto xu:flex xu:items-center xu:gap-2">{footerStart}</div>}
            {saveHint && !saving && <span className="xu:mr-auto xu:self-center xu:text-xs xu:text-muted">{saveHint}</span>}
            <Button variant="ghost" onClick={requestClose} disabled={saving}>{cancelLabel}</Button>
            <Button onClick={save} loading={saving} loadingLabel="Saving" disabled={saveDisabled || blocked}>{saveLabel}</Button>
          </>
        }
      >
        {conflict && !blocked && (
          <div className="xu:mb-4">
            <Alert
              status="warning"
              title="This record changed"
              action={<><Button size="sm" variant="outline" onClick={conflict.onKeepMine}>Keep mine</Button><Button size="sm" onClick={conflict.onUseLatest}>Use latest</Button></>}
            >
              {conflict.message ?? 'Someone else saved changes while you were editing.'}
            </Alert>
          </div>
        )}
        {loading ? (
          <div role="status" aria-label="Loading" className="xu:flex xu:flex-col xu:gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="xu:flex xu:flex-col xu:gap-2"><Skeleton shape="text" width="30%" height="0.875rem" /><Skeleton shape="rect" height="2.5rem" /></div>
            ))}
          </div>
        ) : loadError ? (
          <EmptyState compact kind="error" title="Couldn't load this record" description={loadError} action={onRetry && <Button size="sm" onClick={onRetry}>Try again</Button>} />
        ) : (
          <fieldset disabled={saving} className={cx('xu:m-0 xu:min-w-0 xu:border-0 xu:p-0', saving && 'xu:opacity-70')}>{children}</fieldset>
        )}
      </Drawer>
      <ConfirmDialog
        mode={mode}
        accent={accent}
        glass={glass}
        open={askDiscard}
        onOpenChange={setAskDiscard}
        danger
        title="Discard changes?"
        description="You have unsaved changes. If you leave now they will be lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        onConfirm={() => { setAskDiscard(false); onOpenChange(false); }}
      />
    </>
  );
}
