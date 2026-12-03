import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { fieldBase, fieldBorder } from '../Input/Input';

export interface OtpInputProps extends ScopeProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Fires once when every digit is filled. */
  onComplete?: (value: string) => void;
  /** Digits only (default) or any alphanumeric character. */
  type?: 'numeric' | 'text';
  invalid?: boolean;
  disabled?: boolean;
  /** Group label read by screen readers, e.g. "One-time code". */
  'aria-label'?: string;
  className?: string;
}

/** One-time code entry: auto-advance, backspace, paste a whole code, SMS autofill on iOS/Android. */
export function OtpInput(props: OtpInputProps) {
  const [scope, rest] = splitScope(props);
  const { length = 6, value, defaultValue = '', onValueChange, onComplete, type = 'numeric', invalid, disabled, className, 'aria-label': label = 'One-time code' } = rest;
  const [code, setCode] = useControllableState(value, defaultValue, onValueChange);
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const clean = (s: string) => (type === 'numeric' ? s.replace(/\D/g, '') : s.replace(/[^a-zA-Z0-9]/g, '')).slice(0, length);

  const update = (next: string) => {
    setCode(next);
    if (next.length === length) onComplete?.(next);
  };
  const focus = (i: number) => refs.current[Math.min(Math.max(i, 0), length - 1)]?.focus();

  const onChange = (i: number, raw: string) => {
    const chars = clean(raw);
    if (!chars) return;
    const next = (code.slice(0, i) + chars + code.slice(i + chars.length)).slice(0, length);
    update(next);
    focus(i + chars.length);
  };
  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (code[i]) update(code.slice(0, i) + code.slice(i + 1));
      else { update(code.slice(0, Math.max(i - 1, 0)) + code.slice(i)); focus(i - 1); }
    } else if (e.key === 'ArrowLeft') { e.preventDefault(); focus(i - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); focus(i + 1); }
  };
  const onPaste = (e: ClipboardEvent) => {
    e.preventDefault();
    const pasted = clean(e.clipboardData.getData('text'));
    if (pasted) { update(pasted); focus(pasted.length); }
  };

  return (
    <div role="group" aria-label={label} {...scopeAttrs(scope)} className={cx('xu:inline-flex xu:gap-2', className)}>
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={code[i] ?? ''}
          inputMode={type === 'numeric' ? 'numeric' : 'text'}
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          aria-label={`Digit ${i + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          onChange={(e) => onChange(i, e.target.value)}
          onKeyDown={(e) => onKey(i, e)}
          onPaste={onPaste}
          onFocus={(e) => e.target.select()}
          className={cx(fieldBase, fieldBorder(!!invalid), 'xu:h-12 xu:w-10 xu:px-0 xu:text-center xu:text-lg xu:font-semibold xu:tabular-nums xu:sm:w-12 xu:pointer-coarse:h-14')}
        />
      ))}
    </div>
  );
}
