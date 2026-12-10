import { useEffect, useRef } from "react";

/**
 * The phone's Back button (or iOS swipe-back) closes the open overlay
 * instead of leaving the menu — like a native app.
 *
 * Opening pushes one history entry; closing from the UI removes it.
 * The removal is deferred one tick so React StrictMode's mount → unmount →
 * mount cycle (and instant re-opens) reuse the same entry instead of racing.
 */
let pendingBack: number | undefined;

export function useBackToClose(open: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    if (pendingBack !== undefined) {
      // re-opened within the same tick → keep the existing entry
      window.clearTimeout(pendingBack);
      pendingBack = undefined;
    } else {
      try {
        window.history.pushState({ ...(window.history.state ?? {}), margheritaOverlay: true }, "");
      } catch {
        return;
      }
    }

    let closedByBack = false;
    const onPop = () => {
      closedByBack = true;
      onCloseRef.current();
    };
    window.addEventListener("popstate", onPop);

    return () => {
      window.removeEventListener("popstate", onPop);
      if (closedByBack) return;
      pendingBack = window.setTimeout(() => {
        pendingBack = undefined;
        if (window.history.state?.margheritaOverlay) window.history.back();
      }, 0);
    };
  }, [open]);
}
