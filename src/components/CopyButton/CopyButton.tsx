import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, type ButtonProps } from '../Button/Button';

export interface CopyButtonProps extends Omit<ButtonProps, 'onClick' | 'children' | 'iconOnly' | 'onCopy'> {
  /** The text to copy. */
  value: string;
  /** Visible text. Omit for an icon-only button (then `aria-label` names what is copied, e.g. "Copy API key"). */
  children?: ReactNode;
  copiedLabel?: string;
  failedLabel?: string;
  /** How long the "Copied" state shows, in ms. Default 2000. */
  resetMs?: number;
  onCopy?: (value: string) => void;
}

const icons = {
  copy: <><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h8" /></>,
  done: <path d="m5 12.5 4.5 4.5L19 7" />,
  fail: <path d="M6 6l12 12M18 6 6 18" />,
};

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  // Older browsers and non-secure pages: a hidden textarea.
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  if (!ok) throw new Error('copy failed');
}

/** Copies text to the clipboard and confirms it (icon swap + a polite announcement). Says so when copying fails. */
export function CopyButton({ value, children, copiedLabel = 'Copied', failedLabel = 'Couldn’t copy', resetMs = 2000, onCopy, variant = 'soft', size = 'md', ...rest }: CopyButtonProps) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await copyText(value);
      setState('copied');
      onCopy?.(value);
    } catch {
      setState('failed');
    }
    timer.current = setTimeout(() => setState('idle'), resetMs);
  };

  const iconOnly = children === undefined;
  const icon = (
    <svg key={state} className="xu-pop-in xu:size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[state === 'idle' ? 'copy' : state === 'copied' ? 'done' : 'fail']}
    </svg>
  );
  return (
    <>
      <Button {...rest} variant={variant} size={size} iconOnly={iconOnly} danger={state === 'failed' || rest.danger} onClick={copy} leadingIcon={icon}>
        {iconOnly ? undefined : state === 'copied' ? copiedLabel : state === 'failed' ? failedLabel : children}
      </Button>
      <span className="xu-sr-only" role="status">{state === 'copied' ? copiedLabel : state === 'failed' ? failedLabel : ''}</span>
    </>
  );
}
