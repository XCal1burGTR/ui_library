import { useId, type ReactNode } from 'react';
import { cx } from '../../utils/scope';
import { Modal, type ModalProps } from '../Dialog/Modal';

export interface DrawerProps extends Omit<ModalProps, 'children' | 'panelClassName' | 'title'> {
  title: ReactNode;
  /** Edge it slides from. Use `bottom` for mobile action sheets. Default `right`. */
  side?: 'left' | 'right' | 'bottom';
  footer?: ReactNode;
  closeLabel?: string;
  children?: ReactNode;
}

export function Drawer({ title, side = 'right', footer, closeLabel = 'Close', children, className, onOpenChange, ...modal }: DrawerProps) {
  const id = useId();
  return (
    <Modal
      {...modal}
      onOpenChange={onOpenChange}
      aria-labelledby={`${id}-title`}
      className={cx(`xu-drawer-${side}`, className)}
      panelClassName={cx(
        'xu:flex xu:h-full xu:max-h-full xu:flex-col',
        side === 'left' && 'xu:rounded-r-2xl',
        side === 'right' && 'xu:rounded-l-2xl',
        side === 'bottom' && 'xu:rounded-t-2xl xu:pb-[env(safe-area-inset-bottom)]',
      )}
    >
      <div className="xu:flex xu:items-center xu:justify-between xu:gap-4 xu:border-b xu:border-line xu:p-4">
        <h2 id={`${id}-title`} className="xu:m-0 xu:text-base xu:font-semibold">{title}</h2>
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label={closeLabel}
          className="xu-focus xu:-m-1 xu:inline-flex xu:size-9 xu:items-center xu:justify-center xu:rounded-md xu:text-muted xu:hover:text-fg xu:pointer-coarse:size-11"
        >
          <svg className="xu:size-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="xu-scroll xu:min-h-0 xu:flex-1 xu:overflow-y-auto xu:p-4 xu:text-sm">{children}</div>
      {footer && <div className="xu:flex xu:flex-wrap xu:justify-end xu:gap-2 xu:border-t xu:border-line xu:p-4">{footer}</div>}
    </Modal>
  );
}
