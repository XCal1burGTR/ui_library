import { useState } from 'react';
import { Button, Tooltip, useToast } from '../src';

function PackageDownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 8v8a2 2 0 0 1-1 1.7l-7 4a2 2 0 0 1-2 0l-7-4A2 2 0 0 1 3 16V8a2 2 0 0 1 1-1.7l7-4a2 2 0 0 1 2 0l7 4A2 2 0 0 1 21 8Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}

/** Icon button: bundles every component (source + how-to docs + a runnable starter) into a ZIP and downloads it. */
export function ExportButton() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (busy) return;
    setBusy(true);
    try {
      // Loaded on demand so the catalogue itself stays light.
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

  return (
    <Tooltip content="Export all components (ZIP)" side="bottom">
      <Button
        id="export-components"
        iconOnly
        size="sm"
        variant="ghost"
        aria-label="Export all components as a ZIP"
        loading={busy}
        loadingLabel="Preparing export"
        onClick={run}
      >
        <PackageDownloadIcon />
      </Button>
    </Tooltip>
  );
}
