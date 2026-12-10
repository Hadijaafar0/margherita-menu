import { motion, useScroll, useSpring } from "framer-motion";
import { Search, ShoppingBag } from "lucide-react";
import { piecesAr, useCart } from "../lib/cart";
import Logo from "./Logo";
import { OrderIcon, useOrderLink } from "./ContactLink";
import { useMenu } from "../lib/content";
import { scrollToSection } from "../lib/scroll";

/**
 * Brand bar. Its height is constant on purpose: a header that shrinks
 * on scroll shifts every section by a few pixels mid-scroll, which made
 * category taps land in the wrong place.
 */
export default function Header({ onSearch }: { onSearch: () => void }) {
  const { openCart, totalQty } = useCart();
  // live values from the admin-editable content
  const { props: orderLinkProps, order: ORDER, phoneDisplay: PHONE_DISPLAY } = useOrderLink();
  const { brand } = useMenu();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });

  return (
    <header className="relative">
      {/* scroll progress */}
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="absolute inset-x-0 top-0 z-10 h-[2px] origin-right bg-brand"
      />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:h-[72px] sm:gap-3 sm:px-6 lg:px-10">
        {/* brand */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("top");
          }}
          className="flex min-w-0 items-center gap-3"
          aria-label="مارغريتا — العودة إلى الأعلى"
        >
          <Logo size="nav" />
          <span className="hidden h-8 w-px bg-champagne sm:block" aria-hidden />
          <span className="font-arabic hidden text-[15px] font-semibold text-charcoal sm:block">{brand.nameAr}</span>
        </a>

        {/* actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onSearch}
            aria-label="ابحث في القائمة"
            className="group inline-flex h-10 w-10 items-center justify-center gap-2 rounded-full border border-champagne bg-white/70 text-sm font-medium text-charcoal transition-all hover:border-brand hover:text-brand-dark active:scale-95 md:w-auto md:px-4"
          >
            <Search className="h-[18px] w-[18px] transition-transform group-hover:scale-110" />
            <span className="hidden md:inline">ابحث في القائمة</span>
          </button>
          {/* cart (tablet / desktop — phones use the floating cart bar) */}
          <button
            type="button"
            onClick={openCart}
            data-testid="header-cart"
            aria-label={totalQty > 0 ? `سلة الطلب — ${piecesAr(totalQty)}` : "سلة الطلب"}
            className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-champagne bg-white/70 text-charcoal transition-all hover:border-brand hover:text-brand-dark active:scale-95 sm:inline-flex"
          >
            <ShoppingBag className="h-[18px] w-[18px]" />
            {totalQty > 0 && (
              <span className="font-latin absolute -top-1 -end-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-white tabular-nums">
                {totalQty}
              </span>
            )}
          </button>
          <a
            {...orderLinkProps}
            aria-label={ORDER.ariaLabel}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-charcoal px-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand active:scale-95 max-[359px]:w-10 max-[359px]:px-0 sm:px-5"
          >
            <OrderIcon className="h-4 w-4 shrink-0" />
            {/* very small phones: icon only, so the logo never collides with the actions */}
            <span dir="ltr" className="font-latin tracking-wide max-[359px]:hidden">
              {PHONE_DISPLAY}
            </span>
          </a>
        </div>
      </div>
      <div className="h-px bg-gradient-to-l from-transparent via-champagne to-transparent" aria-hidden />
    </header>
  );
}
