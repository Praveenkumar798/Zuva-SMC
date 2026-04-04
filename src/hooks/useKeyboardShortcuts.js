import { useEffect } from "react";

/**
 * Global keyboard shortcuts for navigation and actions.
 * @param {object} opts
 * @param {Function} opts.onNext      - Step forward
 * @param {Function} opts.onPrev      - Step backward
 * @param {Function} opts.onExport    - Export plan
 * @param {Function} opts.onNewTrade  - Reset to new trade
 * @param {boolean}  opts.enabled     - Whether shortcuts are active
 */
export function useKeyboardShortcuts({ onNext, onPrev, onExport, onNewTrade, enabled = true }) {
  useEffect(() => {
    if (!enabled) return;

    function handler(e) {
      // Ignore if typing in input/textarea
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        onNext?.();
      } else if (e.key === "Escape" || e.key === "ArrowLeft") {
        e.preventDefault();
        onPrev?.();
      } else if (e.ctrlKey && e.key === "e") {
        e.preventDefault();
        onExport?.();
      } else if (e.ctrlKey && e.key === "n") {
        e.preventDefault();
        onNewTrade?.();
      }
    }

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onNext, onPrev, onExport, onNewTrade, enabled]);
}
