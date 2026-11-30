/* useFocusTrap — dialog focus contract. Traps Tab/Shift+Tab inside the ref's subtree,
 * moves focus to the first focusable control on mount, restores focus to the element
 * that had it before the dialog opened. Pair with an Escape handler and role="dialog"
 * aria-modal — this hook owns only the Tab cycle + focus in/out. */
import { useEffect, type RefObject } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const visible = (el: HTMLElement): boolean => el.getClientRects().length > 0;

export function useFocusTrap(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const node = ref.current;
    if (node === null) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const collect = (): HTMLElement[] =>
      Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(visible);
    const initial = collect()[0];
    if (initial !== undefined) { initial.focus(); } else { node.setAttribute('tabindex', '-1'); node.focus(); }
    const onKeydown = (e: KeyboardEvent): void => {
      if (e.key !== 'Tab') return;
      const items = collect();
      if (items.length === 0) { e.preventDefault(); return; }
      const active = document.activeElement instanceof HTMLElement ? items.indexOf(document.activeElement) : -1;
      const last = items.length - 1;
      if (e.shiftKey) {
        if (active <= 0) { e.preventDefault(); items[last]?.focus(); }
      } else if (active === -1 || active === last) {
        e.preventDefault(); items[0]?.focus();
      }
    };
    node.addEventListener('keydown', onKeydown);
    return () => {
      node.removeEventListener('keydown', onKeydown);
      previous?.focus();
    };
  }, [ref]);
}
