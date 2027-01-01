import { useId, useRef, useState, type DragEvent } from 'react';
import { useControllableState } from '../../hooks';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';

export interface FileUploadProps extends ScopeProps {
  files?: File[];
  defaultFiles?: File[];
  onFilesChange?: (files: File[]) => void;
  /** Same syntax as <input accept>, e.g. "image/*,.pdf". */
  accept?: string;
  multiple?: boolean;
  /** Max bytes per file. Larger files are rejected with a clear message. */
  maxSize?: number;
  /** Called with human-readable reasons for rejected files. */
  onReject?: (messages: string[]) => void;
  disabled?: boolean;
  label?: string;
  hint?: string;
  className?: string;
}

const fmt = (b: number) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(0)} KB` : `${(b / 1048576).toFixed(1)} MB`);

/** Drag-and-drop zone that is also a real file button for keyboard and touch users. */
export function FileUpload(props: FileUploadProps) {
  const [scope, rest] = splitScope(props);
  const { files, defaultFiles = [], onFilesChange, accept, multiple, maxSize, onReject, disabled, label = 'Upload files', hint, className } = rest;
  const [list, setList] = useControllableState<File[]>(files, defaultFiles, onFilesChange);
  const [over, setOver] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();

  const accepts = (f: File) => {
    if (!accept) return true;
    return accept.split(',').map((a) => a.trim().toLowerCase()).some((a) =>
      a.startsWith('.') ? f.name.toLowerCase().endsWith(a) : a.endsWith('/*') ? f.type.startsWith(a.slice(0, -1)) : f.type === a,
    );
  };

  const add = (incoming: FileList | File[]) => {
    const ok: File[] = [];
    const bad: string[] = [];
    for (const f of Array.from(incoming)) {
      if (!accepts(f)) bad.push(`${f.name}: this file type isn't allowed.`);
      else if (maxSize && f.size > maxSize) bad.push(`${f.name} is ${fmt(f.size)}; the limit is ${fmt(maxSize)}.`);
      else ok.push(f);
    }
    setErrors(bad);
    if (bad.length) onReject?.(bad);
    if (ok.length) setList(multiple ? [...list, ...ok] : ok.slice(0, 1));
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    if (!disabled) add(e.dataTransfer.files);
  };

  return (
    <div {...scopeAttrs(scope)} className={cx('xu:flex xu:flex-col xu:gap-3', className)}>
      <div
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cx(
          'xu:flex xu:flex-col xu:items-center xu:gap-2 xu:rounded-2xl xu:border-2 xu:border-dashed xu:px-4 xu:py-8 xu:text-center xu:transition-colors',
          over ? 'xu:border-accent xu:bg-accent-soft' : 'xu:border-line xu:bg-field',
          disabled && 'xu:opacity-50',
        )}
      >
        <svg className="xu:size-8 xu:text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
        {/* The hidden input sits inside its label so the label shows the focus ring when the input is focused. */}
        <label htmlFor={id} className="xu-focus-within xu:relative xu:cursor-pointer xu:rounded xu:text-sm xu:font-semibold xu:text-accent xu:underline-offset-4 xu:hover:underline">
          <input ref={input} id={id} type="file" accept={accept} multiple={multiple} disabled={disabled} className="xu-sr-only" onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = ''; }} />
          {label}
        </label>
        <p className="xu:m-0 xu:text-xs xu:text-muted">{hint ?? 'or drag and drop here'}</p>
      </div>

      {errors.length > 0 && (
        <ul role="alert" className="xu:m-0 xu:list-none xu:space-y-1 xu:p-0 xu:text-sm xu:text-danger">
          {errors.map((m) => <li key={m}>{m}</li>)}
        </ul>
      )}

      {list.length > 0 && (
        <ul className="xu:m-0 xu:flex xu:list-none xu:flex-col xu:gap-2 xu:p-0">
          {list.map((f, i) => (
            <li key={`${f.name}-${i}`} className="xu-surface xu:flex xu:items-center xu:gap-3 xu:justify-between xu:rounded-xl xu:px-3 xu:py-2 xu:text-sm xu:text-fg">
              <span className="xu:min-w-0 xu:flex-1 xu:truncate">{f.name}</span>
              <span className="xu:shrink-0 xu:text-xs xu:text-muted">{fmt(f.size)}</span>
              <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setList(list.filter((_, j) => j !== i))} className="xu-focus xu:inline-flex xu:size-9 xu:shrink-0 xu:items-center xu:justify-center xu:rounded-md xu:text-muted xu:hover:text-danger xu:pointer-coarse:size-11">
                <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" /></svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
