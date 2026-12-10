import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useMenu } from "../lib/content";
import { scrollToSection } from "../lib/scroll";
import { cn } from "../utils/cn";

const INDICATOR_INSET = 12;

export default function CategoryNav({ activeId }: { activeId: string }) {
  const { navItems } = useMenu();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const reduce = useReducedMotion();
  const [bar, setBar] = useState({ x: 0, width: 0, ready: false });

  /* measure the active tab → position the underline (RTL-safe offsets) */
  const measure = useCallback(() => {
    const el = itemRefs.current[activeId];
    if (!el) return;
    setBar({
      x: el.offsetLeft + INDICATOR_INSET,
      width: Math.max(0, el.offsetWidth - INDICATOR_INSET * 2),
      ready: true,
    });
  }, [activeId]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  // re-measure when fonts load or the bar resizes (rotation, breakpoints)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(track);
    document.fonts?.ready.then(() => measure()).catch(() => {});
    return () => ro.disconnect();
  }, [measure]);

  /* keep the active tab centred — scrolls ONLY the bar, never the page */
  useEffect(() => {
    const scroller = scrollerRef.current;
    const el = itemRefs.current[activeId];
    if (!scroller || !el || scroller.scrollWidth <= scroller.clientWidth + 1) return;
    const s = scroller.getBoundingClientRect();
    const e = el.getBoundingClientRect();
    const delta = e.left + e.width / 2 - (s.left + s.width / 2);
    if (Math.abs(delta) > 1) scroller.scrollBy({ left: delta, behavior: reduce ? "auto" : "smooth" });
  }, [activeId, reduce]);

  return (
    <nav aria-label="أقسام القائمة">
      <div ref={scrollerRef} className="no-scrollbar overflow-x-auto overscroll-x-contain">
        <div
          ref={trackRef}
          className="relative mx-auto flex w-max min-w-full items-stretch gap-1 px-4 sm:px-6 lg:justify-center lg:px-10"
        >
          {navItems.map((item) => {
            const active = item.id === activeId;
            const isXL = item.id === "xl";
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-target={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "group relative flex shrink-0 items-center px-3.5 py-3 text-[14px] font-semibold whitespace-nowrap transition-colors duration-300 select-none sm:px-4",
                  active ? "text-charcoal" : "text-charcoal/55 hover:text-charcoal"
                )}
              >
                <span className="flex items-baseline gap-1.5">
                  <span
                    className={cn(
                      "font-latin text-[10px] font-bold tracking-widest transition-colors",
                      active ? "text-brand" : "text-taupe/70 group-hover:text-taupe"
                    )}
                    dir="ltr"
                  >
                    {item.number}
                  </span>
                  <span className={cn(isXL && "text-brand-dark")}>{item.labelAr}</span>
                </span>
              </a>
            );
          })}

          {/* single underline that glides between tabs */}
          <motion.span
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-0 h-[2.5px] rounded-full bg-brand"
            initial={false}
            animate={{ x: bar.x, width: bar.width, opacity: bar.ready ? 1 : 0 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
          />
        </div>
      </div>
      <div className="h-px bg-champagne/60" aria-hidden />
    </nav>
  );
}
