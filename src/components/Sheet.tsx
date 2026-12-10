import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useDragControls, useReducedMotion } from "framer-motion";
import { lockScroll, unlockScroll } from "../lib/scrollLock";
import { useBackToClose } from "../lib/useBackToClose";
import { EASE } from "./Reveal";
import { cn } from "../utils/cn";

function useIsWide() {
  const query = "(min-width: 640px)";
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setWide(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return wide;
}

/**
 * Modal surface used by the product sheet and the cart.
 *  • phones: bottom sheet (drag the handle down to dismiss)
 *  • tablet / desktop: centred card ("center") or side drawer ("drawer")
 * Escape, backdrop tap and the phone's Back button all close it.
 */
export default function Sheet({
  open,
  onClose,
  label,
  variant = "center",
  handleTone = "dark",
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  variant?: "center" | "drawer";
  handleTone?: "dark" | "light";
  children: ReactNode;
}) {
  const wide = useIsWide();
  const reduce = useReducedMotion();
  const dragControls = useDragControls();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // remember the trigger so focus can return to it when the sheet closes
  const returnFocus = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  if (open && !wasOpen.current && typeof document !== "undefined") {
    returnFocus.current = document.activeElement as HTMLElement | null;
  }
  wasOpen.current = open;

  useBackToClose(open, onClose);

  useEffect(() => {
    if (!open) return;
    lockScroll();
    const toRestore = returnFocus.current;
    const focusTimer = window.setTimeout(() => panelRef.current?.focus({ preventScroll: true }), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusables = [
        ...panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        ),
      ].filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      unlockScroll();
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      if (toRestore && document.contains(toRestore)) toRestore.focus({ preventScroll: true });
    };
  }, [open]);

  const bottomSheet = !wide;
  const drawer = wide && variant === "drawer";

  const motionProps = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : bottomSheet
      ? { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } }
      : drawer
        ? { initial: { x: "-100%" }, animate: { x: 0 }, exit: { x: "-100%" } } // RTL: slides in from the left (end)
        : { initial: { opacity: 0, y: 24, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 16, scale: 0.98 } };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="sheet"
          className={cn(
            "fixed inset-0 z-[95] flex",
            bottomSheet ? "items-end" : drawer ? "justify-end" : "items-center justify-center p-6"
          )}
        >
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-charcoal/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            {...motionProps}
            transition={{ type: "tween", duration: 0.38, ease: EASE }}
            drag={bottomSheet && !reduce ? "y" : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 650) onClose();
            }}
            className={cn(
              "relative flex w-full flex-col overflow-hidden bg-ivory shadow-2xl outline-none",
              bottomSheet && "max-h-[92svh] rounded-t-[28px]",
              drawer && "h-full max-w-md",
              !bottomSheet && !drawer && "max-h-[88vh] max-w-lg rounded-[28px]"
            )}
          >
            {bottomSheet && (
              <div
                aria-hidden
                onPointerDown={(e) => dragControls.start(e)}
                className="absolute inset-x-0 top-0 z-20 flex h-7 cursor-grab touch-none justify-center pt-2.5"
              >
                <span
                  className={cn(
                    "h-1.5 w-11 rounded-full",
                    handleTone === "light" ? "bg-white/85 shadow" : "bg-charcoal/20"
                  )}
                />
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
