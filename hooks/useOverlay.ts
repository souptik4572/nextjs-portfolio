import { useEffect, type RefObject } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Shared behaviour for anything that covers the page (dialogs, the mobile menu):
 * locks page scroll, closes on Escape, keeps Tab inside `container` and returns
 * focus to where it was on close. `onClose` must be stable.
 */
export function useOverlay(
  open: boolean,
  onClose: () => void,
  container: RefObject<HTMLElement>,
) {
  useEffect(() => {
    if (!open) return;

    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !container.current) return;

      const items = Array.from(
        container.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((element) => element.getClientRects().length > 0);
      if (items.length === 0) return;

      const edge = event.shiftKey ? items[0] : items[items.length - 1];
      const outside = !items.includes(document.activeElement as HTMLElement);
      if (outside || document.activeElement === edge) {
        event.preventDefault();
        (event.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      opener?.focus({ preventScroll: true });
    };
  }, [open, onClose, container]);
}
