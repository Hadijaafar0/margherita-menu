import { AnimatePresence, motion } from "framer-motion";
import { Check, LayoutGrid, Phone, Search, ShoppingBag } from "lucide-react";
import { OrderIcon, useOrderLink } from "./ContactLink";
import { formatPrice } from "../data/menu";
import { useMenu } from "../lib/content";
import { piecesAr, useCart } from "../lib/cart";
import { scrollToSection } from "../lib/scroll";
import { cn } from "../utils/cn";

const ICON_BTN =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition active:scale-90";

/**
 * Bottom action bar.
 *  • cart has items → "view cart" with count + total (all screen sizes)
 *  • cart empty     → order / call / search shortcuts (phones, after the hero)
 */
export default function FloatingBar({
  scrolledPastHero,
  searchOpen,
  onSearch,
}: {
  scrolledPastHero: boolean;
  searchOpen: boolean;
  onSearch: () => void;
}) {
  const { totalQty, totalPrice, openCart, toast, cartOpen, sheet } = useCart();
  // live values from the admin-editable content
  const { props: orderLinkProps, order: ORDER, phoneDisplay: PHONE_DISPLAY, phoneHref: PHONE_HREF } = useOrderLink();
  const { navItems } = useMenu();
  const hasCart = totalQty > 0;
  const visible = !searchOpen && !cartOpen && !sheet && (hasCart || scrolledPastHero);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="floating-bar"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.3 }}
          className={cn("fixed inset-x-3 bottom-3 z-[70] sm:inset-x-6", !hasCart && "lg:hidden")}
          style={{ marginBottom: "env(safe-area-inset-bottom)" }}
        >
          {/* "added to cart" confirmation */}
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.id}
                role="status"
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute inset-x-0 bottom-full mb-2.5 flex justify-center"
                data-testid="cart-toast"
              >
                <span className="flex max-w-[92%] items-center gap-2 rounded-full bg-charcoal px-4 py-2.5 text-[13px] font-semibold text-white shadow-xl shadow-charcoal/30">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  <span className="truncate">أُضيف إلى السلة: {toast.label}</span>
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mx-auto flex max-w-md items-center gap-2 rounded-full border border-white/10 bg-charcoal/95 p-2 shadow-2xl shadow-charcoal/40 backdrop-blur-md">
            {hasCart ? (
              <>
                <button
                  type="button"
                  onClick={openCart}
                  data-testid="cart-bar"
                  aria-label={`عرض السلة — ${piecesAr(totalQty)}، المجموع ${formatPrice(totalPrice)}`}
                  className="flex h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-full bg-brand ps-1.5 pe-4 text-white transition hover:bg-brand-dark active:scale-[0.98]"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15">
                      <ShoppingBag className="h-4.5 w-4.5" />
                      <motion.span
                        key={totalQty}
                        initial={{ scale: 0.3 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 600, damping: 18 }}
                        className="font-latin absolute -top-1 -end-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-brand-dark"
                      >
                        {totalQty}
                      </motion.span>
                    </span>
                    <span className="text-[15px] font-bold whitespace-nowrap max-[379px]:hidden">عرض السلة</span>
                  </span>
                  <span className="font-latin text-[15px] font-bold tabular-nums" dir="ltr">
                    {formatPrice(totalPrice)}
                  </span>
                </button>
                <button type="button" onClick={onSearch} aria-label="ابحث في القائمة" className={ICON_BTN}>
                  <Search className="h-5 w-5" />
                </button>
                <a href={PHONE_HREF} aria-label={`اتصال مباشر على الرقم ${PHONE_DISPLAY}`} className={ICON_BTN}>
                  <Phone className="h-5 w-5" />
                </a>
              </>
            ) : (
              <>
                <a
                  {...orderLinkProps}
                  aria-label={ORDER.ariaLabel}
                  className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-bold whitespace-nowrap text-white transition active:scale-[0.98]"
                >
                  <OrderIcon className="h-4.5 w-4.5 shrink-0" />
                  <span className={ORDER.isWhatsApp ? "hidden min-[440px]:inline" : "max-[359px]:hidden"}>{ORDER.labelAr}</span>
                  <span dir="ltr" className="font-latin">
                    {PHONE_DISPLAY}
                  </span>
                </a>
                {ORDER.isWhatsApp && (
                  <a href={PHONE_HREF} aria-label={`اتصال مباشر على الرقم ${PHONE_DISPLAY}`} className={ICON_BTN}>
                    <Phone className="h-5 w-5" />
                  </a>
                )}
                <button type="button" onClick={onSearch} aria-label="ابحث في القائمة" className={ICON_BTN}>
                  <Search className="h-5 w-5" />
                </button>
                <button type="button" onClick={() => scrollToSection(navItems[0]?.id ?? "top")} aria-label="العودة إلى بداية القائمة" className={ICON_BTN}>
                  <LayoutGrid className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
