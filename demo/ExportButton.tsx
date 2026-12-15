import { useState } from 'react';
import { Alert, Button, Dialog, OtpInput, Tooltip, useToast } from '../src';

function PackageDownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 8v8a2 2 0 0 1-1 1.7l-7 4a2 2 0 0 1-2 0l-7-4A2 2 0 0 1 3 16V8a2 2 0 0 1 1-1.7l7-4a2 2 0 0 1 2 0l7 4A2 2 0 0 1 21 8Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}

// ---- passcode gate -------------------------------------------------------------------------------------------
// The build reads VITE_EXPORT_PASSCODE_HASH (SHA-256 hex of the 6-digit code, see .env.example). The code itself is never
// stored. This is a client-side deterrent: the hash ships in the page and the repo is public, so it is not access control.
const PASSCODE_HASH = (import.meta.env.VITE_EXPORT_PASSCODE_HASH ?? '').trim().toLowerCase();
const CODE_LENGTH = 6;
const MAX_ATTEMPTS = 5;
const LOCK_MS = 60_000;

// Module level, so closing and reopening the dialog does not reset the throttle. All of it resets on page reload.
let unlocked = false;
let failures = 0;
let lockedUntil = 0;

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Compares without stopping at the first difference. */
function sameHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Icon button: asks for the passcode, then bundles every component (source + how-to docs + a runnable starter) into a ZIP and downloads it. */
export function ExportButton() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const run = async () => {
    if (busy) return;
    setBusy(true);
    try {
      // Loaded on demand, and only after the passcode is right, so neither the catalogue nor a locked session pays for it.
      const { exportComponents } = await import('./export/exportComponents');
      const result = await exportComponents();
      toast({
        title: 'Components exported',
        description: `${result.filename} · ${result.components} components, ${result.files} files (${(result.size / 1024).toFixed(0)} KB). Unzip it and read README.md.`,
        status: 'success',
      });
    } catch (err) {
      toast({
        title: "Couldn't export components",
        description: err instanceof Error ? err.message : 'Something went wrong while building the ZIP.',
        status: 'danger',
      });
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    setOpen(false);
    setCode('');
    setError(null);
  };

  const verify = async (value: string) => {
    if (checking || value.length !== CODE_LENGTH) return;
    const wait = lockedUntil - Date.now();
    if (wait > 0) {
      setError(`Too many wrong attempts. Try again in ${Math.ceil(wait / 1000)} seconds.`);
      setCode('');
      return;
    }
    if (!PASSCODE_HASH) {
      setError('Export is locked: no passcode is configured for this build.');
      return;
    }
    if (!globalThis.crypto?.subtle) {
      setError('Export needs a secure page (https or localhost) to check the passcode.');
      return;
    }
    setChecking(true);
    try {
      const ok = sameHex(await sha256Hex(value), PASSCODE_HASH);
      if (ok) {
        unlocked = true;
        failures = 0;
        close();
        void run();
        return;
      }
      failures += 1;
      if (failures >= MAX_ATTEMPTS) {
        failures = 0;
        lockedUntil = Date.now() + LOCK_MS;
        setError(`Too many wrong attempts. Locked for ${LOCK_MS / 1000} seconds.`);
      } else {
        setError(`Wrong passcode. ${MAX_ATTEMPTS - failures} ${MAX_ATTEMPTS - failures === 1 ? 'try' : 'tries'} left.`);
      }
      setCode('');
    } catch {
      setError("Couldn't check the passcode. Try again.");
    } finally {
      setChecking(false);
    }
  };

  const onClick = () => {
    if (busy) return;
    if (unlocked) void run();
    else setOpen(true);
  };

  return (
    <>
      <Tooltip content="Export all components (ZIP)" side="bottom">
        <Button
          id="export-components"
          iconOnly
          size="sm"
          variant="ghost"
          aria-label="Export all components as a ZIP"
          loading={busy}
          loadingLabel="Preparing export"
          onClick={onClick}
        >
          <PackageDownloadIcon />
        </Button>
      </Tooltip>

      <Dialog
        size="sm"
        open={open}
        onOpenChange={(o) => (o ? setOpen(true) : close())}
        title="Enter the export passcode"
        description="The export is protected. Enter the 6-digit passcode to download the component pack."
        footer={
          <>
            <Button variant="ghost" onClick={close}>Cancel</Button>
            <Button loading={checking} disabled={code.length !== CODE_LENGTH} onClick={() => void verify(code)}>Unlock and download</Button>
          </>
        }
      >
        <div className="xu:flex xu:flex-col xu:gap-3 xu:px-4 xu:pb-4 xu:sm:px-6">
          <OtpInput
            length={CODE_LENGTH}
            value={code}
            onValueChange={(v) => { setCode(v); if (error) setError(null); }}
            onComplete={(v) => void verify(v)}
            invalid={Boolean(error)}
            disabled={checking}
            aria-label="Export passcode"
          />
          {error && <Alert status="danger" role="alert">{error}</Alert>}
        </div>
      </Dialog>
    </>
  );
}
