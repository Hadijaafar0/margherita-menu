import type { KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { PIZZA_SIZES, formatPrice, type PizzaPrices, type SizeKey } from "../data/menu";
import { cn } from "../utils/cn";

/** Segmented S / M / L selector with every price visible (used on cards and in the product sheet). */
export default function PizzaSizeSelector({
  prices,
  value,
  onChange,
  label,
}: {
  prices: PizzaPrices;
  value: SizeKey;
  onChange: (size: SizeKey) => void;
  label: string;
}) {
  const activeIndex = PIZZA_SIZES.findIndex((s) => s.key === value);

  // radio-group keyboard support (RTL: ← moves to the next, larger size)
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step =
      e.key === "ArrowLeft" || e.key === "ArrowDown" ? 1 : e.key === "ArrowRight" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (activeIndex + step + PIZZA_SIZES.length) % PIZZA_SIZES.length;
    onChange(PIZZA_SIZES[next].key);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      onClick={(e) => e.stopPropagation()}
      className="relative grid grid-cols-3 rounded-xl bg-cream p-1"
    >
      <motion.span
        aria-hidden
        className="absolute inset-y-1 start-1 w-[calc((100%-0.5rem)/3)] rounded-lg bg-charcoal shadow-md shadow-charcoal/20"
        initial={false}
        animate={{ x: `${-activeIndex * 100}%` }}
        transition={{ type: "spring", stiffness: 480, damping: 38 }}
      />
      {PIZZA_SIZES.map((s) => {
        const active = s.key === value;
        return (
          <button
            key={s.key}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(s.key)}
            aria-label={`${s.labelAr} — ${formatPrice(prices[s.key])}`}
            className={cn(
              "relative z-[1] flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 transition-colors duration-200",
              active ? "text-white" : "text-charcoal/70 hover:text-charcoal"
            )}
          >
            <span className="flex items-center gap-1 text-[13px] leading-none font-bold">
              {s.labelAr}
              <span className={cn("font-latin text-[9px] font-bold tracking-widest", active ? "text-champagne" : "text-taupe")} dir="ltr">
                {s.labelEn}
              </span>
            </span>
            <span
              className={cn("font-latin text-[11.5px] leading-none font-semibold tabular-nums", active ? "text-champagne" : "text-charcoal/55")}
              dir="ltr"
            >
              {formatPrice(prices[s.key])}
            </span>
          </button>
        );
      })}
    </div>
  );
}
