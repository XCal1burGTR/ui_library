import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangelogRelease } from './parseChangelog';

export interface VersionManifest {
  version: string;
  buildId?: string;
  builtAt?: string;
  summary?: string;
  latestRelease?: ChangelogRelease;
}

export interface UseVersionCheckOptions {
  /** Currently running app/library version (e.g. from package.json). */
  currentVersion: string;
  /** Currently running build identifier emitted at build time. */
  currentBuildId?: string;
  /** URL to the deployed version manifest. Defaults to './version.json'. */
  manifestUrl?: string;
  /** Polling interval in ms. Set to 0 to disable periodic polling. Default 60_000. */
  intervalMs?: number;
  /** Enable background polling & focus checks. Default true. */
  enabled?: boolean;
  /** Custom manifest fetcher (for tests, proxies, or preview simulations). */
  fetcher?: () => Promise<VersionManifest | null>;
  /** Called once for each newly discovered version/build. */
  onUpdateAvailable?: (remote: VersionManifest) => void;
  /** Optional override used when triggering a page refresh. */
  onRefresh?: () => void;
}

export interface UseVersionCheckResult {
  updateAvailable: boolean;
  remote: VersionManifest | null;
  checking: boolean;
  lastCheckedAt: number | null;
  checkNow: () => Promise<boolean>;
  refresh: () => void;
  dismissUpdate: () => void;
}

export function isRemoteVersionNewer(
  remote: VersionManifest,
  currentVersion: string,
  currentBuildId?: string,
): boolean {
  if (!remote || !remote.version) return false;
  if (remote.version !== currentVersion) return true;
  if (currentBuildId && remote.buildId && remote.buildId !== currentBuildId) return true;
  return false;
}

function resolveDefaultManifestUrl(): string {
  if (typeof window === 'undefined') return '/version.json';
  const basePath = window.location.pathname.endsWith('/')
    ? window.location.pathname
    : `${window.location.pathname.slice(0, window.location.pathname.lastIndexOf('/') + 1)}`;
  return `${window.location.origin}${basePath}version.json`;
}

export function useVersionCheck({
  currentVersion,
  currentBuildId,
  manifestUrl,
  intervalMs = 60_000,
  enabled = true,
  fetcher,
  onUpdateAvailable,
  onRefresh,
}: UseVersionCheckOptions): UseVersionCheckResult {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [remote, setRemote] = useState<VersionManifest | null>(null);
  const [checking, setChecking] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<number | null>(null);

  const inflight = useRef<Promise<boolean> | null>(null);
  const notifiedKey = useRef<string | null>(null);
  const lastAutoCheck = useRef(0);
  const onUpdateRef = useRef(onUpdateAvailable);
  onUpdateRef.current = onUpdateAvailable;

  const checkNow = useCallback(async (): Promise<boolean> => {
    if (inflight.current) return inflight.current;

    const run = (async () => {
      setChecking(true);
      try {
        let data: VersionManifest | null = null;
        if (fetcher) {
          data = await fetcher();
        } else {
          const url = manifestUrl || resolveDefaultManifestUrl();
          const sep = url.includes('?') ? '&' : '?';
          const res = await fetch(`${url}${sep}t=${Date.now()}`, {
            cache: 'no-store',
            headers: { Accept: 'application/json' },
          });
          if (!res.ok) return false;
          data = (await res.json()) as VersionManifest;
        }

        setLastCheckedAt(Date.now());
        if (!data) return false;
        setRemote(data);

        const newer = isRemoteVersionNewer(data, currentVersion, currentBuildId);
        setUpdateAvailable(newer);
        if (newer) {
          const key = `${data.version}:${data.buildId ?? ''}`;
          if (notifiedKey.current !== key) {
            notifiedKey.current = key;
            onUpdateRef.current?.(data);
          }
        }
        return newer;
      } catch {
        return false;
      } finally {
        setChecking(false);
        inflight.current = null;
      }
    })();

    inflight.current = run;
    return run;
  }, [fetcher, manifestUrl, currentVersion, currentBuildId]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const maybeAutoCheck = () => {
      const now = Date.now();
      if (now - lastAutoCheck.current < 15_000) return;
      lastAutoCheck.current = now;
      void checkNow();
    };

    const initialTimer = window.setTimeout(maybeAutoCheck, 2500);
    const interval = intervalMs > 0 ? window.setInterval(maybeAutoCheck, intervalMs) : undefined;
    const onFocus = () => maybeAutoCheck();
    const onVis = () => {
      if (document.visibilityState === 'visible') maybeAutoCheck();
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVis);

    return () => {
      window.clearTimeout(initialTimer);
      if (interval !== undefined) window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [enabled, intervalMs, checkNow]);

  const refresh = useCallback(() => {
    if (onRefresh) {
      onRefresh();
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  }, [onRefresh]);

  const dismissUpdate = useCallback(() => {
    setUpdateAvailable(false);
  }, []);

  return {
    updateAvailable,
    remote,
    checking,
    lastCheckedAt,
    checkNow,
    refresh,
    dismissUpdate,
  };
}
