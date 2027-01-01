import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

/** Controlled + uncontrolled in one hook: pass `value` to control, `defaultValue` otherwise. */
export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChangeRef.current?.(next);
    },
    [controlled],
  );
  return [current, set];
}

/** Subscribe to a CSS media query. Returns `fallback` during SSR. */
export function useMediaQuery(query: string, fallback = false): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', cb);
      return () => mql.removeEventListener('change', cb);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => fallback,
  );
}

export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');
export const useIsMobile = () => useMediaQuery('(max-width: 639px)');
export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** Turns true only after `active` has been true for `ms` — stops skeletons flashing on fast loads. */
export function useDelayedFlag(active: boolean, ms: number): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!active) {
      setOn(false);
      return;
    }
    const t = setTimeout(() => setOn(true), ms);
    return () => clearTimeout(t);
  }, [active, ms]);
  return on;
}

/** Call `handler` when a pointer goes down outside every ref in `refs`. */
export function useClickOutside(
  refs: Array<React.RefObject<HTMLElement | null>>,
  handler: () => void,
  enabled = true,
) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  useEffect(() => {
    if (!enabled) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (refs.some((r) => r.current?.contains(target))) return;
      if ((target as Element).closest?.('[data-xu-popup]')) return; // a dropdown opened from inside the thing we guard
      handlerRef.current();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);
}

// Escape layers: only the most recently opened layer handles Escape, and it consumes the key (preventDefault), so a
// popup inside a Dialog or Drawer closes itself without the browser also closing the native <dialog> around it.
const escapeLayers: Array<{ current: () => void }> = [];
function onEscapeLayerKey(e: KeyboardEvent) {
  if (e.key !== 'Escape' || e.defaultPrevented || escapeLayers.length === 0) return;
  e.preventDefault();
  escapeLayers[escapeLayers.length - 1].current();
}

/** Call `handler` on Escape while `enabled`. The newest enabled caller wins, and the Escape is consumed. */
export function useEscapeKey(handler: () => void, enabled = true) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  useEffect(() => {
    if (!enabled) return;
    escapeLayers.push(handlerRef);
    if (escapeLayers.length === 1) document.addEventListener('keydown', onEscapeLayerKey);
    return () => {
      const i = escapeLayers.lastIndexOf(handlerRef);
      if (i >= 0) escapeLayers.splice(i, 1);
      if (escapeLayers.length === 0) document.removeEventListener('keydown', onEscapeLayerKey);
    };
  }, [enabled]);
}
