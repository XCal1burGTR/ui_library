import { createContext, useContext, useEffect, useMemo, useState, type HTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx, scopeAttrs, type Accent, type Mode } from '../../utils/scope';
import '../../styles/load';

export interface ThemeState {
  mode: Mode;
  accent: Accent;
  glass: boolean;
  setMode: (m: Mode) => void;
  setAccent: (a: Accent) => void;
  setGlass: (g: boolean) => void;
}

const ThemeContext = createContext<ThemeState | null>(null);

export interface ThemeProviderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  children?: ReactNode;
  /** `light`, `dark`, or `system` (follows the OS). Default `system`. */
  defaultMode?: Mode;
  /** Brand accent: purple | blue | teal | green | orange | red | pink | black. Default `purple`. */
  defaultAccent?: Accent;
  /** Frosted-glass surfaces, light and dark. Default `false`. */
  defaultGlass?: boolean;
  /** Paint the themed page background and fill the available height. Default `false`. */
  page?: boolean;
  /** Persist the visitor's choices in localStorage under this key. Omit to disable. */
  storageKey?: string;
}

interface Stored { mode?: Mode; accent?: Accent; glass?: boolean }

function readStored(key?: string): Stored {
  if (!key || typeof localStorage === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}') as Stored;
  } catch {
    return {};
  }
}

/**
 * Sets the theme for everything inside it. Wrap your app (or any subtree) once.
 * Individual components can still override with their own `mode` / `accent` / `glass` props.
 */
export function ThemeProvider({
  children, defaultMode = 'system', defaultAccent = 'purple', defaultGlass = false,
  page = false, storageKey, className, style, ...rest
}: ThemeProviderProps) {
  const [initial] = useState(() => readStored(storageKey));
  const [mode, setMode] = useState<Mode>(initial.mode ?? defaultMode);
  const [accent, setAccent] = useState<Accent>(initial.accent ?? defaultAccent);
  const [glass, setGlass] = useState<boolean>(initial.glass ?? defaultGlass);

  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ mode, accent, glass }));
    } catch { /* storage may be blocked; theme still works for the session */ }
  }, [storageKey, mode, accent, glass]);

  // `page` also themes <html>: native scrollbars, overscroll background and form-control colours follow the theme.
  useEffect(() => {
    if (!page || typeof document === 'undefined') return;
    const el = document.documentElement;
    const attrs = { 'data-xu-theme': mode, 'data-xu-accent': accent, 'data-xu-glass': String(glass), 'data-xu-scroll': '' };
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return () => Object.keys(attrs).forEach((k) => el.removeAttribute(k));
  }, [page, mode, accent, glass]);

  const value = useMemo(() => ({ mode, accent, glass, setMode, setAccent, setGlass }), [mode, accent, glass]);

  return (
    <ThemeContext.Provider value={value}>
      <div
        {...rest}
        {...scopeAttrs({ mode, accent, glass })}
        className={cx('xu-root', page && 'xu-page', className)}
        style={page ? style : { display: 'contents', ...style }}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

/** Read and change the theme: `const { mode, setMode, accent, setAccent, glass, setGlass } = useTheme()` */
export function useTheme(): ThemeState {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

/** Same as useTheme but returns null outside a provider (used internally by portals). */
export function useOptionalTheme(): ThemeState | null {
  return useContext(ThemeContext);
}

/** Render children into document.body while keeping the active theme (portals escape the provider's DOM). */
export function Portal({ children }: { children: ReactNode }) {
  const theme = useOptionalTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <div
      className="xu-root"
      style={{ display: 'contents' }}
      {...scopeAttrs({ mode: theme?.mode, accent: theme?.accent, glass: theme?.glass })}
    >
      {children}
    </div>,
    document.body,
  );
}
