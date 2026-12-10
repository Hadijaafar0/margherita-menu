import { Minus, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "../utils/cn";

/** − qty + control with large touch targets (RTL: + sits on the reading end). */
export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 50,
  size = "md",
  label,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  label: string;
}) {
  const btn = cn(
    "flex shrink-0 items-center justify-center rounded-full text-charcoal transition hover:bg-cream active:scale-90 disabled:pointer-events-none disabled:opacity-30",
    size === "md" ? "h-11 w-11" : "h-9 w-9"
  );
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-full border border-champagne bg-white"
      onClick={(e) => e.stopPropagation()}
    >
      <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="إنقاص الكمية">
        <Minus className={size === "md" ? "h-4.5 w-4.5" : "h-4 w-4"} />
      </button>
      <span
        className={cn("font-latin relative overflow-hidden text-center font-bold tabular-nums", size === "md" ? "w-9 text-lg" : "w-7 text-[15px]")}
        aria-live="polite"
        data-testid="qty-value"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            className="block"
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="زيادة الكمية">
        <Plus className={size === "md" ? "h-4.5 w-4.5" : "h-4 w-4"} />
      </button>
    </div>
  );
}
