import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Badge, type BadgeProps } from '../Badge';
import { Banner } from '../Banner';
import { Button } from '../Button';
import { Dialog } from '../Dialog';
import { useToast } from '../Toast';
import { parseChangelog, type ChangelogCategory, type ChangelogRelease } from './parseChangelog';
import { useVersionCheck, type UseVersionCheckResult, type VersionManifest } from './useVersionCheck';

export interface ChangelogProps extends ScopeProps {
  /** Currently running app/library version (e.g. __XU_VERSION__). */
  currentVersion: string;
  /** Currently running build id emitted at build time (e.g. __XU_BUILD_ID__). */
  currentBuildId?: string;
  /** Structured release entries (overrides `markdown` when supplied). */
  releases?: ChangelogRelease[];
  /** Raw markdown changelog (e.g. imported from `CHANGELOG.md?raw`). */
  markdown?: string;
  /** URL to deployed `version.json` manifest. */
  manifestUrl?: string;
  /** Polling interval in ms (0 disables auto-polling). Default 60_000. */
  checkIntervalMs?: number;
  /** Show a subtle toast with a Refresh button whenever a newer deploy is detected. Default true. */
  notifyOnUpdate?: boolean;
  /** Optional storage key to remember the last seen version for the unread dot. */
  storageKey?: string;
  /** Modal heading. Default "What's new". */
  title?: string;
  /** Optional custom trigger or controlled open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Optional shared hook result (lets parent/toolbar trigger checks or preview updates). */
  versionCheck?: UseVersionCheckResult;
  /** Optional custom fetcher passed down to `useVersionCheck`. */
  fetcher?: () => Promise<VersionManifest | null>;
  /** Custom refresh callback (defaults to `window.location.reload()`). */
  onRefresh?: () => void;
  /** Show the subtle inline refresh/check button beside the version pill. Default true. */
  showRefreshButton?: boolean;
  /** Hide the trigger UI when embedding programmatically or using external controls. */
  hideTrigger?: boolean;
  className?: string;
}

const categoryStatus: Record<string, BadgeProps['status']> = {
  Added: 'success',
  Improved: 'info',
  Changed: 'info',
  Fixed: 'warning',
  Deprecated: 'warning',
  Removed: 'danger',
  Security: 'danger',
};

function renderInlineCode(text: string): ReactNode {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={i}
          className="xu:rounded xu:border xu:border-border xu:bg-surface-2 xu:px-1 xu:py-0.5 xu:font-mono xu:text-[0.8em] xu:text-fg"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={i} className="xu:font-semibold xu:text-fg">{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function ReleaseBlock({
  release,
  badge,
}: {
  release: ChangelogRelease;
  badge?: ReactNode;
}) {
  return (
    <article className="xu:rounded-xl xu:border xu:border-border xu:bg-surface-2/50 xu:p-3.5 xu:sm:p-4">
      <header className="xu:flex xu:flex-wrap xu:items-center xu:justify-between xu:gap-2">
        <div className="xu:flex xu:items-center xu:gap-2">
          <span className="xu:font-mono xu:text-sm xu:font-semibold xu:text-fg">v{release.version}</span>
          {badge}
          {release.title && <span className="xu:text-xs xu:font-medium xu:text-muted">· {release.title}</span>}
        </div>
        {release.date && <time className="xu:text-xs xu:text-muted">{release.date}</time>}
      </header>
      {release.summary && <p className="xu:m-0 xu:mt-2 xu:text-xs xu:text-muted">{release.summary}</p>}
      {release.changes.length > 0 && (
        <ul className="xu:m-0 xu:mt-3 xu:flex xu:list-none xu:flex-col xu:gap-2 xu:p-0">
          {release.changes.map((c, idx) => {
            const cat = (c.category ?? 'Changed') as ChangelogCategory;
            const badgeStatus = categoryStatus[cat];
            return (
              <li key={idx} className="xu:flex xu:items-start xu:gap-2 xu:text-xs xu:leading-relaxed xu:text-muted">
                <Badge
                  variant={badgeStatus ? 'soft' : 'outline'}
                  status={badgeStatus}
                  className="xu:mt-0.5 xu:shrink-0"
                >
                  {cat}
                </Badge>
                <span className="xu:min-w-0 xu:text-fg/90">{renderInlineCode(c.text)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}

function RefreshIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg
      className={cx('xu:size-3.5 xu:shrink-0', spinning && 'xu:animate-spin xu:motion-reduce:animate-none')}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        d="M16.5 10a6.5 6.5 0 1 1-1.9-4.6M16.5 3.5v3.2h-3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface ChangelogDialogProps extends ScopeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  currentVersion: string;
  releases: ChangelogRelease[];
  updateAvailable?: boolean;
  remote?: VersionManifest | null;
  checking?: boolean;
  lastCheckedAt?: number | null;
  onCheckNow?: () => Promise<boolean> | void;
  onRefresh?: () => void;
}

export function ChangelogDialog({
  open,
  onOpenChange,
  title = "What's new",
  currentVersion,
  releases,
  updateAvailable = false,
  remote,
  checking = false,
  lastCheckedAt,
  onCheckNow,
  onRefresh,
  mode,
  accent,
  glass,
}: ChangelogDialogProps) {
  const checkedLabel = useMemo(() => {
    if (!lastCheckedAt) return null;
    return new Date(lastCheckedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }, [lastCheckedAt]);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      mode={mode}
      accent={accent}
      glass={glass}
      title={(
        <span className="xu:inline-flex xu:flex-wrap xu:items-center xu:gap-2">
          <span>{title}</span>
          <Badge variant="soft">v{currentVersion}</Badge>
        </span>
      )}
      description="Release history, component upgrades, and deployment status."
      footer={(
        <div className="xu:flex xu:w-full xu:flex-wrap xu:items-center xu:justify-between xu:gap-2">
          <span className="xu:text-xs xu:text-muted">
            {checking
              ? 'Checking for latest changes…'
              : updateAvailable && remote
                ? `v${remote.version} is live`
                : checkedLabel
                  ? `Checked at ${checkedLabel} · Up to date`
                  : `Running v${currentVersion}`}
          </span>
          <div className="xu:flex xu:items-center xu:gap-2">
            {onCheckNow && !updateAvailable && (
              <Button size="sm" variant="outline" loading={checking} onClick={() => void onCheckNow()}>
                <RefreshIcon spinning={false} />
                Check for updates
              </Button>
            )}
            {updateAvailable && onRefresh && (
              <Button size="sm" onClick={onRefresh}>
                <RefreshIcon spinning={false} />
                Refresh to v{remote?.version ?? 'latest'}
              </Button>
            )}
            <Button size="sm" variant={updateAvailable ? 'outline' : 'soft'} onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </div>
      )}
    >
      <div className="xu:flex xu:flex-col xu:gap-3">
        {updateAvailable && remote && (
          <Banner
            status="info"
            title={`Version ${remote.version} is available`}
            action={onRefresh ? (
              <Button size="sm" onClick={onRefresh}>
                Refresh
              </Button>
            ) : undefined}
          >
            {remote.summary || 'A newer deployment is ready. Refresh to load the latest changes.'}
          </Banner>
        )}

        {updateAvailable && remote?.latestRelease && remote.latestRelease.version !== currentVersion && (
          <ReleaseBlock
            release={remote.latestRelease}
            badge={<Badge variant="soft" status="info">Pending refresh</Badge>}
          />
        )}

        {releases.length === 0 ? (
          <p className="xu:m-0 xu:py-4 xu:text-center xu:text-xs xu:text-muted">No release notes found.</p>
        ) : (
          releases.map((rel) => (
            <ReleaseBlock
              key={rel.version}
              release={rel}
              badge={rel.version === currentVersion ? <Badge variant="soft" status="success" dot>Current</Badge> : undefined}
            />
          ))
        )}
      </div>
    </Dialog>
  );
}

/**
 * Subtle version pill + changelog drawer + automatic deployment update watcher.
 * Displays a toast matching Xtremisx UI with a Refresh button whenever a newer deploy lands.
 */
export function Changelog(props: ChangelogProps) {
  const [scope, rest] = splitScope(props);
  const {
    currentVersion,
    currentBuildId,
    releases: releasesProp,
    markdown,
    manifestUrl,
    checkIntervalMs = 60_000,
    notifyOnUpdate = true,
    storageKey,
    title = "What's new",
    open: openProp,
    onOpenChange,
    versionCheck: externalCheck,
    fetcher,
    onRefresh,
    showRefreshButton = true,
    hideTrigger = false,
    className,
  } = rest;
  const toastApi = useToast();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = openProp ?? internalOpen;
  const setOpen = useCallback((next: boolean) => {
    onOpenChange?.(next);
    if (openProp === undefined) setInternalOpen(next);
  }, [onOpenChange, openProp]);

  const [hasUnread, setHasUnread] = useState(() => {
    if (!storageKey || typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(storageKey) !== currentVersion;
    } catch {
      return false;
    }
  });

  const releases = useMemo(
    () => releasesProp ?? (markdown ? parseChangelog(markdown) : []),
    [releasesProp, markdown],
  );

  const openFromToast = useCallback(() => setOpen(true), [setOpen]);
  const lastToastKey = useRef<string | null>(null);

  const emitUpdateToast = useCallback((manifest: VersionManifest) => {
    if (!notifyOnUpdate) return;
    const key = `${manifest.version}:${manifest.buildId ?? ''}`;
    if (lastToastKey.current === key) return;
    lastToastKey.current = key;
    toastApi.toast({
      status: 'info',
      duration: 0,
      title: `Update available · v${manifest.version}`,
      description: manifest.summary || 'New changes have been deployed. Refresh to update.',
      secondaryAction: {
        label: 'Changes',
        onClick: openFromToast,
        dismissOnClick: false,
      },
      action: {
        label: 'Refresh',
        onClick: () => {
          if (onRefresh) onRefresh();
          else if (typeof window !== 'undefined') window.location.reload();
        },
      },
    });
  }, [notifyOnUpdate, toastApi, openFromToast, onRefresh]);

  const internalCheck = useVersionCheck({
    currentVersion,
    currentBuildId,
    manifestUrl,
    intervalMs: checkIntervalMs,
    enabled: !externalCheck,
    fetcher,
    onRefresh,
  });

  const vc = externalCheck ?? internalCheck;

  useEffect(() => {
    if (vc.updateAvailable && vc.remote) {
      emitUpdateToast(vc.remote);
    }
  }, [vc.updateAvailable, vc.remote, emitUpdateToast]);

  useEffect(() => {
    if (!open || !storageKey || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(storageKey, currentVersion);
    } catch {
      // ignore private storage restrictions
    }
    setHasUnread(false);
  }, [open, storageKey, currentVersion]);

  const handleManualCheck = async () => {
    if (vc.updateAvailable) {
      vc.refresh();
      return;
    }
    const foundUpdate = await vc.checkNow();
    if (!foundUpdate) {
      toastApi.toast({
        status: 'success',
        duration: 3500,
        title: `Up to date · v${currentVersion}`,
        description: 'No newer deployment found. View recent release notes anytime.',
        action: {
          label: 'Changelog',
          onClick: () => setOpen(true),
        },
      });
    }
  };

  return (
    <>
      {!hideTrigger && (
        <div
          {...scopeAttrs(scope)}
          className={cx(
            'xu-changelog-trigger xu:inline-flex xu:items-center xu:rounded-full xu:border xu:border-border xu:bg-surface-2/80 xu:p-0.5 xu:text-xs xu:transition-colors',
            vc.updateAvailable && 'xu:border-accent/40 xu:bg-accent-soft/60',
            className,
          )}
        >
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`Version ${currentVersion}. Open changelog`}
            title={`Version ${currentVersion} · View changelog`}
            className="xu-focus xu:inline-flex xu:min-h-7 xu:items-center xu:gap-1.5 xu:rounded-full xu:px-2.5 xu:font-mono xu:font-medium xu:text-fg xu:transition-colors xu:hover:bg-surface xu:pointer-coarse:min-h-10"
          >
            {(vc.updateAvailable || hasUnread) && (
              <span
                aria-hidden="true"
                className={cx(
                  'xu:size-1.5 xu:rounded-full',
                  vc.updateAvailable ? 'xu:bg-accent xu:animate-pulse xu:motion-reduce:animate-none' : 'xu:bg-info',
                )}
              />
            )}
            <span>v{currentVersion}</span>
          </button>

          {showRefreshButton && (
            <>
              <span aria-hidden="true" className="xu:h-3.5 xu:w-px xu:bg-border" />
              <button
                type="button"
                onClick={handleManualCheck}
                disabled={vc.checking}
                aria-label={
                  vc.updateAvailable
                    ? `Refresh to load version ${vc.remote?.version ?? 'latest'}`
                    : 'Check for latest changes'
                }
                title={
                  vc.updateAvailable
                    ? `New version v${vc.remote?.version ?? 'latest'} ready — click to refresh`
                    : 'Check for updates'
                }
                className={cx(
                  'xu-focus xu:inline-flex xu:min-h-7 xu:items-center xu:gap-1 xu:rounded-full xu:px-2 xu:text-xs xu:font-medium xu:transition-colors xu:pointer-coarse:min-h-10',
                  vc.updateAvailable
                    ? 'xu:text-accent xu:hover:bg-accent-soft'
                    : 'xu:text-muted xu:hover:bg-surface xu:hover:text-fg',
                )}
              >
                <RefreshIcon spinning={vc.checking} />
                {vc.updateAvailable && <span className="xu:pr-0.5 xu:font-semibold">Refresh</span>}
              </button>
            </>
          )}
        </div>
      )}

      <ChangelogDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        currentVersion={currentVersion}
        releases={releases}
        updateAvailable={vc.updateAvailable}
        remote={vc.remote}
        checking={vc.checking}
        lastCheckedAt={vc.lastCheckedAt}
        onCheckNow={vc.checkNow}
        onRefresh={vc.refresh}
        mode={scope.mode}
        accent={scope.accent}
        glass={scope.glass}
      />
    </>
  );
}
