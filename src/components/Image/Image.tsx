import { forwardRef, useEffect, useState, type ImgHTMLAttributes } from 'react';
import { useDelayedFlag } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'width' | 'height'>, ScopeProps {
  src: string;
  /** Required. Use alt="" only for purely decorative images. */
  alt: string;
  /** The box is reserved up front so the page never jumps when the image arrives. e.g. "16/9", "1/1", "4/3". Default "16/9". */
  ratio?: string;
  fit?: 'cover' | 'contain';
  rounded?: 'none' | 'md' | 'xl' | 'full';
  /** Tiny blurred preview (a data URL, BlurHash/ThumbHash decoded to an image…) shown in the same box until the real image loads. */
  placeholder?: string;
  /** Image shown if `src` fails. When both fail the box shows a message and a retry button. */
  fallbackSrc?: string;
  /** Skip lazy loading for images at the top of the page. */
  priority?: boolean;
  wrapperClassName?: string;
}

const radius = { none: '', md: 'xu:rounded-lg', xl: 'xu:rounded-2xl', full: 'xu:rounded-full' };

/** Image with a reserved box (no layout shift), blur placeholder, lazy loading, fade-in, and a retryable error state. */
export const Image = forwardRef<HTMLImageElement, ImageProps>(function Image(props, ref) {
  const [scope, rest] = splitScope(props);
  const { src, alt, ratio = '16/9', fit = 'cover', rounded = 'xl', placeholder, fallbackSrc, priority, wrapperClassName, className, onLoad, onError, ...native } = rest;
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [current, setCurrent] = useState(src);
  const [attempt, setAttempt] = useState(0);
  const showShimmer = useDelayedFlag(state === 'loading' && !placeholder, 300); // nothing flashes on fast or cached loads

  useEffect(() => { setCurrent(src); setState('loading'); }, [src]);

  return (
    <div
      {...scopeAttrs(scope)}
      className={cx('xu:relative xu:w-full xu:overflow-hidden xu:bg-surface-2', radius[rounded], showShimmer && 'xu-shimmer', wrapperClassName)}
      style={{ aspectRatio: ratio }}
    >
      {placeholder && state !== 'loaded' && (
        <img src={placeholder} alt="" aria-hidden="true" className="xu:absolute xu:inset-0 xu:size-full xu:scale-110 xu:object-cover xu:blur-xl" />
      )}
      {state !== 'error' && (
        <img
          key={attempt}
          ref={ref}
          src={current}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          {...native}
          onLoad={(e) => { setState('loaded'); onLoad?.(e); }}
          onError={(e) => {
            if (fallbackSrc && current !== fallbackSrc) setCurrent(fallbackSrc);
            else setState('error');
            onError?.(e);
          }}
          className={cx(
            'xu:absolute xu:inset-0 xu:size-full xu:transition-opacity xu:duration-500 xu:ease-out',
            fit === 'cover' ? 'xu:object-cover' : 'xu:object-contain',
            state === 'loaded' ? 'xu:opacity-100' : 'xu:opacity-0',
            className,
          )}
        />
      )}
      {state === 'error' && (
        <div className="xu-enter xu:absolute xu:inset-0 xu:flex xu:flex-col xu:items-center xu:justify-center xu:gap-2 xu:p-3 xu:text-center xu:text-sm xu:text-muted">
          {/* The picture's stand-in is the role="img"; the retry button sits beside it so screen readers can reach it. */}
          <div role="img" aria-label={alt ? `${alt} (could not load)` : 'Image could not load'} className="xu:flex xu:flex-col xu:items-center xu:gap-2">
            <svg className="xu:size-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m21 16-5-5-8 8" />
            </svg>
            <span>Couldn’t load this image</span>
          </div>
          <button type="button" onClick={() => { setCurrent(src); setState('loading'); setAttempt((a) => a + 1); }} className="xu-focus xu:min-h-9 xu:rounded-md xu:px-3 xu:font-medium xu:text-accent xu:hover:bg-accent-soft xu:pointer-coarse:min-h-11">
            Try again
          </button>
        </div>
      )}
    </div>
  );
});
