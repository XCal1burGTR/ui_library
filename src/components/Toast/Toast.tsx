import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type Context, type ReactNode } from 'react';
import { Portal } from '../ThemeProvider/ThemeProvider';
import { cx } from '../../utils/scope';

export interface ToastAction {
  label: string;
  onClick: () => void;
  /** Close the toast when clicked. Default true. */
  dismissOnClick?: boolean;
}

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  status?: 'info' | 'success' | 'warning' | 'danger';
  /** ms before auto-dismiss. 0 keeps it until dismissed. Default 5000 (danger: 8000). */
  duration?: number;
  /** Primary inline action button (e.g. Undo or Refresh). */
  action?: ToastAction;
  /** Optional secondary inline action (e.g. View changes). */
  secondaryAction?: ToastAction;
}
interface ToastItem extends ToastOptions { id: number }

interface ToastApi {
  toast: (o: ToastOptions) => number;
  dismiss: (id: number) => void;
}
// The context is parked on globalThis under a registered symbol so that two copies of this module (Vite hot reload re-imports the file under a
// `?t=` URL; a host and a remote can each bundle one) still share ONE context. Otherwise a provider from one copy is invisible to `useToast`
// from the other and it throws "useToast must be used inside <ToastProvider>".
const CTX_KEY = Symbol.for('xtremisx-ui.toast-context');
const registry = globalThis as unknown as Record<symbol, Context<ToastApi | null> | undefined>;
const Ctx: Context<ToastApi | null> = (registry[CTX_KEY] ??= createContext<ToastApi | null>(null));

export function useToast(): ToastApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

const dot = {
  info: 'xu:bg-info', success: 'xu:bg-success', warning: 'xu:bg-warning', danger: 'xu:bg-danger',
};

function ToastView({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const status = item.status ?? 'info';
  const duration = item.duration ?? (status === 'danger' ? 8000 : 5000);
  const [paused, setPaused] = useState(false);
  const remaining = useRef(duration);
  const started = useRef(0);

  useEffect(() => {
    if (!duration || paused) return;
    started.current = Date.now();
    const t = setTimeout(onDismiss, remaining.current);
    return () => {
      clearTimeout(t);
      remaining.current -= Date.now() - started.current; // resume where we left off
    };
  }, [paused, duration, onDismiss]);

  return (
    <div
      // Errors interrupt (role=alert); the rest wait their turn in the polite live region.
      role={status === 'danger' ? 'alert' : undefined}
      className="xu-toast xu-surface xu:pointer-events-auto xu:flex xu:w-full xu:items-start xu:gap-3 xu:rounded-xl xu:p-3 xu:text-sm xu:text-fg xu:shadow-xu-lg xu:sm:w-96"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className={cx('xu:mt-1.5 xu:size-2.5 xu:shrink-0 xu:rounded-full', dot[status])} aria-hidden="true" />
      <div className="xu:min-w-0 xu:flex-1">
        <p className="xu:m-0 xu:font-semibold">{item.title}</p>
        {item.description && <p className="xu:m-0 xu:mt-0.5 xu:text-muted">{item.description}</p>}
      </div>
      {(item.secondaryAction || item.action) && (
        <div className="xu:flex xu:shrink-0 xu:items-center xu:gap-1">
          {item.secondaryAction && (
            <button
              type="button"
              onClick={() => {
                item.secondaryAction?.onClick();
                if (item.secondaryAction?.dismissOnClick !== false) onDismiss();
              }}
              className="xu-focus xu:inline-flex xu:min-h-8 xu:items-center xu:rounded-full xu:px-2.5 xu:text-xs xu:font-medium xu:text-muted xu:transition-colors xu:hover:bg-accent-soft xu:hover:text-fg xu:pointer-coarse:min-h-11"
            >
              {item.secondaryAction.label}
            </button>
          )}
          {item.action && (
            <button
              type="button"
              onClick={() => {
                item.action?.onClick();
                if (item.action?.dismissOnClick !== false) onDismiss();
              }}
              className="xu-focus xu:inline-flex xu:min-h-8 xu:items-center xu:rounded-full xu:bg-accent-soft xu:px-3 xu:text-xs xu:font-semibold xu:text-accent xu:transition-colors xu:hover:bg-accent-soft/80 xu:pointer-coarse:min-h-11"
            >
              {item.action.label}
            </button>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="xu-focus xu:-m-1 xu:inline-flex xu:size-9 xu:shrink-0 xu:items-center xu:justify-center xu:rounded-md xu:text-muted xu:hover:text-fg xu:pointer-coarse:size-11"
      >
        <svg className="xu:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}

/** Mount once near the root. Then call `useToast().toast({ title: 'Saved', status: 'success' })` anywhere. */
export function ToastProvider({ children, max = 4 }: { children: ReactNode; max?: number }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setItems((cur) => cur.filter((t) => t.id !== id)), []);
  const toast = useCallback((o: ToastOptions) => {
    const id = nextId.current++;
    setItems((cur) => [...cur, { ...o, id }].slice(-max));
    return id;
  }, [max]);
  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <Portal>
        {/* ONE polite live region for every toast; danger toasts add role=alert themselves. */}
        <div
          aria-live="polite"
          aria-relevant="additions"
          className="xu:pointer-events-none xu:fixed xu:inset-x-0 xu:bottom-0 xu:z-[100] xu:flex xu:flex-col xu:items-center xu:gap-2 xu:p-3 xu:pb-[max(0.75rem,env(safe-area-inset-bottom))] xu:sm:inset-x-auto xu:sm:right-0 xu:sm:items-end xu:sm:p-4"
        >
          {items.map((t) => (
            <ToastView key={t.id} item={t} onDismiss={() => dismiss(t.id)} />
          ))}
        </div>
      </Portal>
    </Ctx.Provider>
  );
}
