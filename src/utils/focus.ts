/**
 * Keyboard focus helpers for portalled popups (Popover, pickers, DropdownMenu). A portalled panel sits at the end of
 * <body> (or of the open <dialog>), so the browser's own Tab order would jump to the end of the page. These helpers move
 * focus into the panel on open and hand it back next to the trigger on Tab / Shift+Tab.
 */
const TABBABLE = [
  'a[href]', 'area[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])', 'select:not([disabled])',
  'textarea:not([disabled])', 'iframe', 'summary', '[contenteditable="true"]', '[tabindex]',
].join(',');

/** Elements inside `root` that Tab can reach, in document order. */
export function tabbables(root: ParentNode): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (el) => el.tabIndex >= 0 && !el.closest('[inert]') && el.getClientRects().length > 0,
  );
}

/** Focus the first tabbable element in `panel`, or the panel itself (give it tabIndex={-1}). */
export function focusFirstIn(panel: HTMLElement | null) {
  if (!panel) return;
  (tabbables(panel)[0] ?? panel).focus({ preventScroll: true });
}

/**
 * Focus the next tabbable element after `anchor` in the page (or in the open <dialog> around it), skipping `skip`
 * (the popup itself). Falls back to focusing `fallback`.
 */
export function focusAfter(anchor: HTMLElement, skip: HTMLElement | null, fallback?: HTMLElement | null) {
  const scope: ParentNode = anchor.closest('dialog') ?? document.body;
  const list = tabbables(scope).filter((el) => !skip?.contains(el));
  const next = list.find((el) => !anchor.contains(el) && anchor.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
  (next ?? fallback ?? anchor).focus();
}

/**
 * Keydown helper for a portalled panel: Shift+Tab from its first stop goes back to `onBack`, Tab from its last stop
 * goes to `onForward`. Returns true when it handled the key.
 */
export function bridgeTab(e: { key: string; shiftKey: boolean; preventDefault: () => void }, panel: HTMLElement | null, onBack: () => void, onForward: () => void): boolean {
  if (e.key !== 'Tab' || !panel) return false;
  const list = tabbables(panel);
  const active = document.activeElement;
  const atStart = list.length === 0 || active === panel || active === list[0];
  const atEnd = list.length === 0 || active === list[list.length - 1];
  if (e.shiftKey && atStart) { e.preventDefault(); onBack(); return true; }
  if (!e.shiftKey && atEnd) { e.preventDefault(); onForward(); return true; }
  return false;
}
