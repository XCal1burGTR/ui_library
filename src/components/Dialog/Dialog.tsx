import { useId, type ReactNode } from 'react';
import { cx } from '../../utils/scope';
import { Modal, type ModalProps } from './Modal';

export interface DialogProps extends Omit<ModalProps, 'children' | 'panelClassName'> {
  /** Required: it labels the dialog for screen readers. */
  title: ReactNode;
  description?: ReactNode;
  /** Action buttons. Put the primary action last; they stack full-width on phones. */
  footer?: ReactNode;
  /** Max width on larger screens. Phones always get a full-width bottom sheet. */
  size?: 'sm' | 'md' | 'lg';
  /** Show the × button in the header. Default true. */
  showClose?: boolean;
  closeLabel?: string;
  children?: ReactNode;
}

const widths = { sm: '24rem', md: '32rem', lg: '44rem' };

export function Dialog({
  title, description, footer, size = 'md', showClose = true, closeLabel = 'Close',
  children, className, style, onOpenChange, ...modal
}: DialogProps) {
  const id = useId();
  return (
    <Modal
      {...modal}
      onOpenChange={onOpenChange}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-desc` : undefined}
      className={cx('xu-dialog', className)}
      style={{ ['--xu-dialog-w' as string]: widths[size], ...style }}
      panelClassName="xu:flex xu:max-h-[85dvh] xu:flex-col xu:rounded-2xl"
    >
      <div className="xu:flex xu:items-start xu:justify-between xu:gap-4 xu:p-4 xu:pb-2 xu:sm:p-6 xu:sm:pb-2">
        <div className="xu:min-w-0">
          <h2 id={`${id}-title`} className="xu:m-0 xu:text-lg xu:font-semibold xu:leading-snug">{title}</h2>
          {description && <p id={`${id}-desc`} className="xu:m-0 xu:mt-1 xu:text-sm xu:text-muted">{description}</p>}
        </div>
        {showClose && (
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label={closeLabel}
            className="xu-focus xu:-m-1 xu:inline-flex xu:size-9 xu:shrink-0 xu:items-center xu:justify-center xu:rounded-md xu:text-muted xu:hover:text-fg xu:pointer-coarse:size-11"
          >
            <svg className="xu:size-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>
      {children && <div className="xu-scroll xu:min-h-0 xu:flex-1 xu:overflow-y-auto xu:px-4 xu:py-2 xu:text-sm xu:sm:px-6">{children}</div>}
      {footer && (
        <div className="xu:flex xu:flex-col-reverse xu:gap-2 xu:p-4 xu:sm:flex-row xu:sm:justify-end xu:sm:p-6 xu:sm:pt-4">{footer}</div>
      )}
    </Modal>
  );
}
