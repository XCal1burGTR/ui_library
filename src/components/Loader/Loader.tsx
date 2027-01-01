import { type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

/** The 16 loading loops, in catalogue order. */
export const LOADER_VARIANTS = [
  'comet', 'bounce', 'count', 'spin', 'wave', 'tide', 'matrix', 'infinity',
  'echo', 'rings', 'glide', 'sand', 'atom', 'shift', 'bloom', 'tiles',
] as const;
export type LoaderVariant = (typeof LOADER_VARIANTS)[number];

export interface LoaderProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>, ScopeProps {
  /**
   * `comet` ring with a fading tail; `bounce` four dots hopping in a wave; `count` progress ring with the percentage
   * (pass `value`); `spin` fading radial spokes; `wave` equalizer bars; `tide` a circle filling with a wavy liquid;
   * `matrix` a dot grid with a ripple; `infinity` a figure-eight with a travelling stroke; `echo` rings pulsing out
   * from a dot; `rings` nested arcs at different speeds; `glide` an indeterminate bar with a sliding pill; `sand` an
   * hourglass that flips; `atom` three orbits with electrons; `shift` three chevrons moving forward; `bloom` dots
   * breathing around a centre dot; `tiles` four squares shuffling in a 2x2 grid. Default `comet`.
   */
  variant?: LoaderVariant;
  size?: 'sm' | 'md' | 'lg';
  /** Announced to screen readers (and the progress bar's name for `count`). Default "Loading". */
  label?: string;
  /** `count` only: 0..max. Omit for an indeterminate ring without a number. Use real progress, never a made-up count. */
  value?: number;
  /** `count` only. Default 100. */
  max?: number;
}

// Every loop is drawn in `em`, so the font size is the loader's size (1em box; glide, bounce and infinity are wider).
const fontSizes = { sm: 'xu:text-2xl', md: 'xu:text-[2.5rem]', lg: 'xu:text-[4rem]' };

const k = (n: number, extra?: (i: number) => CSSProperties): ReactNode[] =>
  Array.from({ length: n }, (_, i) => <i key={i} style={{ '--k': i, ...extra?.(i) } as CSSProperties} />);

function Glyph({ variant, pct }: { variant: LoaderVariant; pct?: number }) {
  switch (variant) {
    case 'comet':
      return <i />;
    case 'bounce':
      return <>{k(4)}</>;
    case 'count': {
      const p = pct ?? 25;
      return (
        <>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10" pathLength={100} stroke="currentColor" strokeOpacity="0.16" strokeWidth="2.4" />
            <circle
              cx="12" cy="12" r="10" pathLength={100} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"
              strokeDasharray={`${p} 100`} transform="rotate(-90 12 12)"
            />
          </svg>
          {pct !== undefined && <b>{Math.round(pct)}%</b>}
        </>
      );
    }
    case 'spin':
      return <>{k(12)}</>;
    case 'wave':
      return <>{k(5)}</>;
    case 'tide':
      return <i><i /><i /></i>;
    case 'matrix':
      return <>{k(16, (i) => ({ '--d': (i % 4) + Math.floor(i / 4) }) as CSSProperties)}</>;
    case 'infinity': {
      const d = 'M24 12C30 4 42 4 42 12S30 20 24 12 6 4 6 12 18 20 24 12Z';
      return (
        <svg viewBox="0 0 48 24" fill="none" aria-hidden="true">
          <path d={d} pathLength={100} stroke="currentColor" strokeOpacity="0.16" strokeWidth="2.6" />
          <path className="xu-ld-tail" d={d} pathLength={100} stroke="currentColor" strokeOpacity="0.45" strokeWidth="2.6" strokeLinecap="round" />
          <path className="xu-ld-head" d={d} pathLength={100} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    }
    case 'echo':
      return <>{k(3)}<b /></>;
    case 'rings':
      return <>{k(3)}</>;
    case 'glide':
      return <i />;
    case 'sand':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6.5 3h11M6.5 21h11M8 3c0 5 8 5.5 8 9s-8 4-8 9M16 3c0 5-8 5.5-8 9s8 4 8 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path className="xu-ld-top" d="M9.4 6.4h5.2L12 10.8Z" fill="currentColor" />
          <path className="xu-ld-fall" d="M12 11.4V19" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
          <path className="xu-ld-pile" d="M8.9 19.8h6.2L12 15.6Z" fill="currentColor" />
        </svg>
      );
    case 'atom':
      return (
        <>
          {[0, 1, 2].map((i) => <i key={i} style={{ '--k': i, '--a': `${i * 60}deg` } as CSSProperties}><i><i /></i></i>)}
          <b />
        </>
      );
    case 'shift':
      return <>{k(3)}</>;
    case 'bloom':
      return <>{k(6)}<b /></>;
    case 'tiles':
      return <>{k(4)}</>;
  }
}

/**
 * Sixteen decorative loading loops for pages and empty areas. Paints in the accent (`currentColor`), follows `mode`,
 * `accent` and `glass`, stops moving under reduced motion (a slow fade instead) and uses system colours in forced-colors
 * mode. For a button's own spinner keep using `Button loading` / `Spinner`.
 */
export function Loader(props: LoaderProps) {
  const [scope, rest] = splitScope(props);
  const { variant = 'comet', size = 'md', label = 'Loading', value, max = 100, className, ...native } = rest;
  const pct = variant === 'count' && value !== undefined ? Math.min(100, Math.max(0, (value / (max || 100)) * 100)) : undefined;
  const a11y = pct !== undefined
    ? { role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': value }
    : { role: 'status' };
  return (
    <span
      {...a11y}
      {...native}
      {...scopeAttrs(scope)}
      className={cx('xu:inline-flex xu:items-center xu:justify-center xu:text-accent xu:leading-none', fontSizes[size], className)}
    >
      <span className="xu-ld" data-v={variant} data-determinate={pct !== undefined ? '' : undefined} aria-hidden="true">
        <Glyph variant={variant} pct={pct} />
      </span>
      {pct === undefined && <span className="xu-sr-only">{label}</span>}
    </span>
  );
}
