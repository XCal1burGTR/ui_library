import type { CSSProperties } from 'react';

export const ACCENTS = ['purple', 'blue', 'teal', 'green', 'orange', 'red', 'pink', 'black'] as const;
export type Accent = (typeof ACCENTS)[number];

/** `system` follows the OS via prefers-color-scheme (pure CSS, no JS). */
export type Mode = 'light' | 'dark' | 'system';

/** `true` frosted glass, `'liquid'` the same glass with a brighter rim, deeper blur and stronger colour pull-through, `false` solid. */
export type Glass = boolean | 'liquid';

/**
 * Theme props accepted by EVERY Xtremisx component. They are optional: when omitted, the
 * component inherits whatever the nearest <ThemeProvider> (or parent component) set.
 */
export interface ScopeProps {
  /** Colour mode for this component and its children. */
  mode?: Mode;
  /** Brand accent for this component and its children. */
  accent?: Accent;
  /**
   * Frosted-glass surfaces (works in light and dark). `'liquid'` opts into Liquid Glass: it is regular glass
   * (`data-xu-glass="true"`) plus `data-xu-liquid="true"`, so everything that styles glass keeps working.
   */
  glass?: Glass;
}

export function scopeAttrs({ mode, accent, glass }: ScopeProps) {
  return {
    'data-xu-theme': mode,
    'data-xu-accent': accent,
    'data-xu-glass': glass === undefined ? undefined : String(glass !== false),
    // Only set for liquid, so `glass` / `glass={false}` render exactly the same attributes as before.
    'data-xu-liquid': glass === 'liquid' ? 'true' : undefined,
  } as const;
}

/** Split theme props off the rest so they never leak onto DOM elements. */
export function splitScope<T extends ScopeProps>(props: T) {
  const { mode, accent, glass, ...rest } = props;
  return [{ mode, accent, glass } as ScopeProps, rest] as const;
}

/** Join class names, skipping falsy values. */
export function cx(...parts: Array<string | number | bigint | boolean | null | undefined>): string {
  return parts.filter((p) => typeof p === 'string' && p).join(' ');
}

export const BREAKPOINTS = ['base', 'sm', 'md', 'lg'] as const;
export type Breakpoint = (typeof BREAKPOINTS)[number];

/** A value, or a value per breakpoint (mobile-first, missing breakpoints inherit the previous one). */
export type Responsive<T> = T | Partial<Record<Breakpoint, T>>;

/** Resolve a Responsive<T> to one value per breakpoint as CSS custom properties. */
export function responsiveVars<T>(
  prefix: string,
  value: Responsive<T> | undefined,
  format: (v: T) => string,
  fallback: T,
): CSSProperties {
  const isMap = typeof value === 'object' && value !== null && !Array.isArray(value);
  const map = (isMap ? value : { base: value ?? fallback }) as Partial<Record<Breakpoint, T>>;
  const vars: Record<string, string> = {};
  let current: T = map.base ?? fallback;
  for (const bp of BREAKPOINTS) {
    if (map[bp] !== undefined) current = map[bp] as T;
    vars[`--xu-${prefix}-${bp}`] = format(current);
  }
  return vars as CSSProperties;
}
