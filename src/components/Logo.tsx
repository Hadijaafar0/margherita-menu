import { cn } from "../utils/cn";

/**
 * Typographic brand lockup.
 * Replace with the supplied original logo asset when available —
 * never redraw or distort the official artwork.
 */
export default function Logo({
  tone = "dark",
  size = "md",
  className,
}: {
  tone?: "dark" | "light";
  /** "nav" = compact on phones, regular from tablets up */
  size?: "sm" | "md" | "lg" | "nav";
  className?: string;
}) {
  const light = tone === "light";
  return (
    <span className={cn("inline-flex flex-col items-start leading-none", className)} dir="ltr">
      <span
        className={cn(
          "font-cinzel font-bold tracking-[0.22em] whitespace-nowrap",
          light ? "text-white" : "text-charcoal",
          size === "sm" && "text-[15px]",
          size === "md" && "text-lg",
          size === "lg" && "text-3xl",
          size === "nav" && "text-[14px] tracking-[0.16em] min-[400px]:text-[15px] sm:text-lg sm:tracking-[0.22em]"
        )}
      >
        MARGHERITA<span className="text-brand">.</span>
      </span>
      <span
        className={cn(
          "mt-1.5 flex items-center gap-2 font-latin font-medium tracking-[0.32em] whitespace-nowrap uppercase",
          light ? "text-champagne/80" : "text-taupe",
          size === "sm" && "text-[8px]",
          size === "md" && "text-[9px]",
          size === "lg" && "text-[11px]",
          size === "nav" && "text-[8px] sm:text-[9px]"
        )}
      >
        <span className={cn("inline-block h-px bg-brand", size === "lg" ? "w-8" : "w-5")} />
        Est. 2017
      </span>
    </span>
  );
}
