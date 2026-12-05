import { useCallback, useEffect, useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { cx, scopeAttrs, splitScope, type ScopeProps } from '../../utils/scope';
import { Button } from '../Button/Button';
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog';
import { Modal } from '../Dialog/Modal';

export interface PhotoCaptureProps extends ScopeProps {
  /** The saved photo (URL). Update it from `onSave` / `onRemove`. */
  value?: string | null;
  /** Called with the chosen image when the user presses Save. May be async; a throw keeps the photo pending and shows the error. */
  onSave: (file: File) => void | Promise<void>;
  /** Called after the user confirms "Remove photo". Leave out to hide the Remove button. */
  onRemove?: () => void | Promise<void>;
  /** The person's name: used for the alt text and for initials when there is no photo. */
  name?: string;
  /** Picks the placeholder shown while there is no photo: a female or male figure. Anything else (or left out) shows the person's initials, or a neutral figure when there is no name. Accepts 'female' / 'male' or 'F' / 'M'. */
  gender?: 'female' | 'male' | (string & {}) | null;
  /** VIP: a golden ring around the photo and a crown badge (unless you pass your own `badge`). */
  vip?: boolean;
  /** Allowed types. Default JPEG, PNG and WebP. */
  accept?: string;
  /** Largest file in bytes. Default 5 MB. */
  maxSize?: number;
  size?: 'md' | 'lg';
  shape?: 'circle' | 'square';
  /** Extra classes on the photo frame: a VIP ring, e.g. `xu:ring-4 xu:ring-warning`. */
  ringClassName?: string;
  /** Overlay at the bottom-right of the photo: a crown, a verified tick… */
  badge?: ReactNode;
  /** Show the "Take photo" camera button. Default true. */
  camera?: boolean;
  disabled?: boolean;
  /** Message from your form validation. */
  error?: ReactNode;
  hint?: ReactNode;
  className?: string;
}

const MB = 1024 * 1024;
const fmt = (b: number) => (b < MB ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / MB).toFixed(1)} MB`);
const initials = (n?: string) => (n ?? '').trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');
const matches = (f: File, accept: string) =>
  accept.split(',').map((a) => a.trim().toLowerCase()).some((a) => (a.startsWith('.') ? f.name.toLowerCase().endsWith(a) : a.endsWith('/*') ? f.type.startsWith(a.slice(0, -1)) : f.type === a));

const genderOf = (g?: string | null): 'female' | 'male' | null => {
  const v = (g ?? '').trim().toLowerCase();
  return v === 'f' || v === 'female' || v === 'woman' ? 'female' : v === 'm' || v === 'male' || v === 'man' ? 'male' : null;
};

const svg = { viewBox: '0 0 24 24', 'aria-hidden': true as const, focusable: false as const };
const FemaleFigure = ({ className }: { className?: string }) => (
  <svg {...svg} className={className} fill="currentColor">
    <path opacity=".5" d="M6.4 15.2V9a5.6 5.6 0 0 1 11.2 0v6.2c0 1 .5 1.7 1.2 2.3l-1.7 1.3H6.9l-1.7-1.3c.7-.6 1.2-1.3 1.2-2.3z" />
    <circle cx="12" cy="9" r="3.5" />
    <path d="M4.2 22c.3-3.6 3.5-6.2 7.8-6.2s7.5 2.6 7.8 6.2z" />
  </svg>
);
const MaleFigure = ({ className }: { className?: string }) => (
  <svg {...svg} className={className} fill="currentColor">
    <path opacity=".5" d="M7.9 8.4c0-2.7 1.8-4.6 4.100-4.6s4.100 1.900 4.100 4.6c-1.1-.9-2.500-1.400-4.100-1.400s-3 .5-4.100 1.400z" />
    <circle cx="12" cy="9.2" r="3.5" />
    <path d="M3.6 22c.2-4 3.8-6.8 8.4-6.8s8.2 2.8 8.4 6.8z" />
  </svg>
);
const stroke = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const, focusable: false as const, className: 'xu:size-[1.125rem]' };
const IconUpload = () => <svg {...stroke}><path d="M12 15V4m0 0L7.500 8.5M12 4l4.5 4.5M4 15v3.5A1.5 1.5 0 0 0 5.500 20h13a1.5 1.5 0 0 0 1.5-1.5V15" /></svg>;
const IconCamera = () => <svg {...stroke}><path d="M4 8.5A1.5 1.5 0 0 1 5.500 7h2l1.2-2h6.6l1.2 2h2A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z" /><circle cx="12" cy="13" r="3.2" /></svg>;
const IconTrash = () => <svg {...stroke}><path d="M4 7h16M9.5 7V4.5h5V7M6.500 7l.8 12.5h9.400L17.5 7M10 11v5M14 11v5" /></svg>;
const IconCheck = () => <svg {...stroke}><path d="m5 12.5 4.5 4.5L19 7.500" /></svg>;
const IconClose = () => <svg {...stroke}><path d="M6 6l12 12M18 6 6 18" /></svg>;

const VipBadge = () => (
  <span role="img" aria-label="VIP" className="xu-vip-badge">
    <svg viewBox="0 0 24 24" className="xu:size-4" fill="currentColor" aria-hidden="true" focusable="false"><path d="M3.5 8.2 7.8 12 12 5.5l4.2 6.5 4.3-3.8-1.6 9.3H5.1z" /><rect x="5.5" y="19" width="13" height="1.8" rx=".9" /></svg>
  </span>
);

const cameraError = (e: unknown): string => {
  const name = e instanceof DOMException ? e.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return "Camera access is blocked. Allow it in your browser's site settings, or upload a photo instead.";
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'No camera was found on this device. Upload a photo instead.';
  if (name === 'NotReadableError' || name === 'AbortError') return 'The camera is being used by another app. Close it and try again.';
  return "The camera couldn't start. Upload a photo instead.";
};

/**
 * Profile photo: upload or drop an image, take one with the camera, preview it, then Save or Discard.
 * Existing photos can be replaced or removed (with a confirmation). Every failure has a message: wrong type, too large,
 * can't be previewed, camera blocked / missing / busy, save failed.
 */
export function PhotoCapture(props: PhotoCaptureProps) {
  const [scope, rest] = splitScope(props);
  const {
    value, onSave, onRemove, name, gender, vip, accept = 'image/jpeg,image/png,image/webp', maxSize = 5 * MB, size = 'md', shape = 'circle', ringClassName, badge,
    camera = true, disabled, error: outerError, hint, className,
  } = rest;
  const uid = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const captureInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ file: File; url: string } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [askRemove, setAskRemove] = useState(false);
  const [over, setOver] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [brokenSaved, setBrokenSaved] = useState(false);

  useEffect(() => { setBrokenSaved(false); }, [value]);
  // Never leak object URLs.
  useEffect(() => () => { if (pending) URL.revokeObjectURL(pending.url); }, [pending]);

  const choose = useCallback((file: File | undefined, extra?: string) => {
    if (!file) return;
    if (!file.type.startsWith('image/') || !matches(file, accept)) { setProblem(`That file type isn't supported. Use ${accept.replace(/image\//g, '').replace(/,/g, ', ').toUpperCase()}.`); return; }
    if (file.size > maxSize) { setProblem(`That photo is ${fmt(file.size)}. The limit is ${fmt(maxSize)}.`); return; }
    if (file.size === 0) { setProblem('That file is empty.'); return; }
    setProblem(extra ?? null);
    setSaveFailed(false);
    setPending({ file, url: URL.createObjectURL(file) });
  }, [accept, maxSize]);

  const onPick = (files: FileList | null) => { choose(files?.[0]); };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    if (disabled || saving) return;
    const files = Array.from(e.dataTransfer.files);
    if (!files.length) return;
    choose(files[0], files.length > 1 ? 'Only the first photo was used.' : undefined);
  };

  const discard = () => { setPending(null); setProblem(null); setSaveFailed(false); };
  const save = async () => {
    if (!pending || saving) return;
    setSaving(true);
    setProblem(null);
    try {
      await onSave(pending.file);
      setPending(null);
      setSaveFailed(false);
    } catch (e) {
      setSaveFailed(true);
      setProblem(e instanceof Error && e.message ? e.message : "Couldn't save the photo. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    setRemoving(true);
    try { await onRemove?.(); } finally { setRemoving(false); }
  };

  // Camera needs getUserMedia and a secure context; otherwise fall back to the phone's own camera picker.
  const openCamera = () => {
    setProblem(null);
    if (typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function' && window.isSecureContext) setCameraOpen(true);
    else captureInput.current?.click();
  };

  const gKind = genderOf(gender);
  const shown = pending?.url ?? (value && !brokenSaved ? value : null);
  const dim = size === 'lg' ? 'xu:size-40' : 'xu:size-28';
  const round = shape === 'circle' ? 'xu:rounded-full' : 'xu:rounded-2xl';
  const busy = saving || removing;
  const msg = problem ?? (outerError ? String(outerError) : null);

  return (
    <div {...scopeAttrs(scope)} className={cx('xu:flex xu:flex-col xu:items-center xu:gap-4 xu:text-fg', className)}>
      <div className="xu:relative xu:shrink-0">
        <div
          onDragOver={(e) => { e.preventDefault(); if (!disabled && !busy) setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
          className={cx(
            'xu:relative xu:flex xu:items-center xu:justify-center xu:overflow-hidden xu:text-accent xu:transition-shadow',
            vip ? 'xu-vip-ring' : 'xu:bg-accent-soft',
            dim, round,
            over ? 'xu:ring-4 xu:ring-accent' : ringClassName,
            msg && !over && 'xu:outline xu:outline-2 xu:outline-offset-2 xu:outline-danger',
          )}
        >
          {shown ? (
            <img
              src={shown}
              alt={pending ? `New photo of ${name ?? 'the person'}, not saved yet` : name ? `Photo of ${name}` : 'Profile photo'}
              onError={() => {
                if (pending) { setPending(null); setProblem("That image can't be previewed. Try a JPEG or PNG."); } else setBrokenSaved(true);
              }}
              className={cx('xu:size-full xu:object-cover', busy && 'xu:opacity-60')}
            />
          ) : gKind ? (
            <span role="img" aria-label={gKind === 'female' ? 'Female placeholder photo' : 'Male placeholder photo'} className="xu:flex xu:size-full xu:items-end xu:justify-center">
              {gKind === 'female' ? <FemaleFigure className="xu:size-[88%]" /> : <MaleFigure className="xu:size-[88%]" />}
            </span>
          ) : initials(name) ? (
            <span aria-hidden="true" className={cx('xu:font-semibold', size === 'lg' ? 'xu:text-4xl' : 'xu:text-2xl')}>{initials(name)}</span>
          ) : (
            <svg className="xu:size-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></svg>
          )}
          {busy && <span role="status" aria-label={saving ? 'Saving photo' : 'Removing photo'} className="xu:absolute xu:inset-0 xu:flex xu:items-center xu:justify-center"><span className="xu:size-6 xu:animate-spin xu:rounded-full xu:border-2 xu:border-accent xu:border-t-transparent xu:motion-reduce:animate-none" /></span>}
        </div>
        {(badge || vip) && <span className="xu:absolute xu:bottom-0 xu:right-0 xu:translate-x-1/4 xu:translate-y-1/4">{badge ?? <VipBadge />}</span>}
        {pending && !busy && <span className="xu:absolute xu:bottom-0 xu:left-1/2 xu:-translate-x-1/2 xu:translate-y-1/2 xu:whitespace-nowrap xu:rounded-full xu:border xu:border-line xu:bg-surface xu:px-2 xu:py-0.5 xu:text-[0.7rem] xu:font-medium xu:text-warning">Not saved</span>}
      </div>

      <div className="xu:flex xu:min-w-0 xu:max-w-full xu:flex-col xu:items-center xu:gap-2">
        <input ref={fileInput} id={`${uid}-file`} type="file" accept={accept} disabled={disabled || busy} className="xu-sr-only" tabIndex={-1} onChange={(e) => { onPick(e.target.files); e.target.value = ''; }} />
        <input ref={captureInput} type="file" accept="image/*" capture="user" disabled={disabled || busy} className="xu-sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { onPick(e.target.files); e.target.value = ''; }} />

        {pending ? (
          <>
            <p className="xu:m-0 xu:max-w-full xu:truncate xu:text-sm xu:text-muted" title={pending.file.name}>{pending.file.name} · {fmt(pending.file.size)}</p>
            <div className="xu:flex xu:flex-wrap xu:justify-center xu:gap-2">
              <Button iconOnly size="sm" onClick={save} loading={saving} loadingLabel="Saving" aria-label={saveFailed ? 'Try saving again' : 'Save photo'} title={saveFailed ? 'Try saving again' : 'Save photo'}><IconCheck /></Button>
              <Button iconOnly size="sm" variant="outline" onClick={discard} disabled={saving} aria-label="Discard photo" title="Discard photo"><IconClose /></Button>
            </div>
          </>
        ) : (
          <div className="xu:flex xu:flex-wrap xu:justify-center xu:gap-2">
            <Button iconOnly size="sm" variant="outline" disabled={disabled || busy} onClick={() => fileInput.current?.click()} aria-label={value ? 'Change photo' : 'Upload photo'} title={value ? 'Change photo' : 'Upload photo'}><IconUpload /></Button>
            {camera && <Button iconOnly size="sm" variant="outline" disabled={disabled || busy} onClick={openCamera} aria-label="Take photo with camera" title="Take photo with camera"><IconCamera /></Button>}
            {value && onRemove && !brokenSaved && <Button iconOnly size="sm" variant="outline" danger disabled={disabled || busy} onClick={() => setAskRemove(true)} aria-label="Remove photo" title="Remove photo"><IconTrash /></Button>}
          </div>
        )}

        {msg ? (
          <p role="alert" className="xu:m-0 xu:max-w-xs xu:text-center xu:text-sm xu:text-danger">{msg}</p>
        ) : brokenSaved ? (
          <p role="status" className="xu:m-0 xu:max-w-xs xu:text-center xu:text-sm xu:text-muted">The saved photo couldn’t be loaded. Upload a new one.</p>
        ) : (
          <p className="xu:m-0 xu:max-w-xs xu:text-center xu:text-xs xu:text-muted">{hint ?? `JPEG, PNG or WebP, up to ${fmt(maxSize)}. You can also drop a photo here.`}</p>
        )}
      </div>

      <CameraDialog open={cameraOpen} onOpenChange={setCameraOpen} onCapture={(f) => { setCameraOpen(false); choose(f); }} mode={scope.mode} accent={scope.accent} glass={scope.glass} />

      <ConfirmDialog
        open={askRemove}
        onOpenChange={setAskRemove}
        danger
        title="Remove photo?"
        description={`${name ? `${name}'s photo` : 'The photo'} will be removed and replaced by their initials.`}
        confirmLabel="Remove photo"
        cancelLabel="Keep photo"
        errorMessage="Couldn't remove the photo. Nothing was changed. Try again."
        onConfirm={async () => { await remove(); setAskRemove(false); }}
      />
    </div>
  );
}

/* ---------------- camera ---------------- */
function CameraDialog({ open, onOpenChange, onCapture, ...scope }: { open: boolean; onOpenChange: (o: boolean) => void; onCapture: (f: File) => void } & ScopeProps) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [err, setErr] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [starting, setStarting] = useState(false);
  const [shot, setShot] = useState<{ blob: Blob; url: string } | null>(null);
  const [cameras, setCameras] = useState(0);

  const stop = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; };

  useEffect(() => {
    if (!open || shot) return;
    let cancelled = false;
    setErr(null);
    setReady(false);
    setStarting(true);
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false })
      .then(async (s) => {
        if (cancelled) { s.getTracks().forEach((t) => t.stop()); return; } // closed while the permission prompt was open
        stop();
        stream.current = s;
        if (video.current) { video.current.srcObject = s; void video.current.play().catch(() => undefined); }
        try { setCameras((await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput').length); } catch { setCameras(0); }
      })
      .catch((e) => { if (!cancelled) setErr(cameraError(e)); })
      .finally(() => { if (!cancelled) setStarting(false); });
    return () => { cancelled = true; stop(); };
  }, [open, facing, shot]);

  useEffect(() => { if (!open) { setShot((p) => { if (p) URL.revokeObjectURL(p.url); return null; }); setErr(null); } }, [open]);

  const snap = () => {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const side = Math.min(v.videoWidth, v.videoHeight, 1024); // square, centred crop
    const c = document.createElement('canvas');
    c.width = c.height = side;
    const ctx = c.getContext('2d');
    if (!ctx) { setErr("Couldn't capture the photo."); return; }
    const sx = (v.videoWidth - Math.min(v.videoWidth, v.videoHeight)) / 2;
    const sy = (v.videoHeight - Math.min(v.videoWidth, v.videoHeight)) / 2;
    const s = Math.min(v.videoWidth, v.videoHeight);
    if (facing === 'user') { ctx.translate(side, 0); ctx.scale(-1, 1); } // match the mirrored preview
    ctx.drawImage(v, sx, sy, s, s, 0, 0, side, side);
    c.toBlob((b) => {
      if (!b) { setErr("Couldn't capture the photo. Try again."); return; }
      stop();
      setShot({ blob: b, url: URL.createObjectURL(b) });
    }, 'image/jpeg', 0.9);
  };
  const use = () => { if (shot) onCapture(new File([shot.blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' })); };

  return (
    <Modal {...scope} open={open} onOpenChange={onOpenChange} aria-label="Take a photo" className="xu-dialog" panelClassName="xu:flex xu:flex-col xu:gap-3 xu:rounded-2xl xu:p-4">
      <h2 className="xu:m-0 xu:text-base xu:font-semibold">Take a photo</h2>
      <div className="xu:relative xu:aspect-square xu:w-full xu:overflow-hidden xu:rounded-xl xu:bg-black">
        {shot ? (
          <img src={shot.url} alt="Captured photo preview" className="xu:size-full xu:object-cover" />
        ) : (
          <video ref={video} playsInline muted autoPlay onLoadedMetadata={() => setReady(true)} aria-label="Camera preview" className={cx('xu:size-full xu:object-cover', facing === 'user' && 'xu:[transform:scaleX(-1)]', !ready && 'xu:opacity-0')} />
        )}
        {(starting || (!ready && !err && !shot)) && <p role="status" className="xu:absolute xu:inset-0 xu:m-0 xu:flex xu:items-center xu:justify-center xu:text-sm xu:text-white">Starting camera…</p>}
        {err && <p role="alert" className="xu:absolute xu:inset-0 xu:m-0 xu:flex xu:items-center xu:justify-center xu:p-6 xu:text-center xu:text-sm xu:text-white">{err}</p>}
      </div>
      <div className="xu:flex xu:flex-wrap xu:justify-end xu:gap-2">
        <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
        {shot ? (
          <>
            <Button variant="outline" onClick={() => { URL.revokeObjectURL(shot.url); setShot(null); }}>Retake</Button>
            <Button onClick={use}>Use photo</Button>
          </>
        ) : (
          <>
            {cameras > 1 && !err && <Button variant="outline" onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}>Switch camera</Button>}
            {err ? <Button onClick={() => onOpenChange(false)}>Close</Button> : <Button onClick={snap} disabled={!ready}>Capture</Button>}
          </>
        )}
      </div>
    </Modal>
  );
}
