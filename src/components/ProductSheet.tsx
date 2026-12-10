import { useEffect, useRef, useState } from "react";
import { Check, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Sheet from "./Sheet";
import ProductImage from "./ProductImage";
import PizzaSizeSelector from "./PizzaSizeSelector";
import QuantityStepper from "./QuantityStepper";
import { formatPrice, type SizeKey } from "../data/menu";
import { useMenu, type MenuItem } from "../lib/content";
import { itemTitle, unitPriceOf, useCart } from "../lib/cart";
import { cn } from "../utils/cn";

/** Tap a product → choose size / quantity → see the total → add to the cart. */
export default function ProductSheet() {
  const { sheet, closeProduct, add, qtyOf } = useCart();
  const { getItem, cart: CART_SETTINGS } = useMenu();
  const current = sheet ? getItem(sheet.id) : undefined;

  // keep the last product rendered while the sheet animates out
  const lastItem = useRef<MenuItem | undefined>(undefined);
  if (current) lastItem.current = current;
  const item = current ?? lastItem.current;

  const [size, setSize] = useState<SizeKey>("medium");
  const [qty, setQty] = useState(1);
  const [addon, setAddon] = useState(false);

  useEffect(() => {
    if (!sheet) return;
    setSize(sheet.size ?? "medium");
    setQty(1);
    setAddon(false);
  }, [sheet]);

  const sized = !!item?.prices;
  const unit = item ? unitPriceOf(item, sized ? size : undefined, addon) : 0;
  const total = unit * qty;
  const inCart = item ? qtyOf(item.id) : 0;

  const confirm = () => {
    if (!item) return;
    add(item.id, { size: sized ? size : undefined, addon }, qty);
    closeProduct();
  };

  return (
    <Sheet open={!!sheet} onClose={closeProduct} label={item ? `إضافة ${itemTitle(item)} إلى الطلب` : "إضافة إلى الطلب"} handleTone="light">
      {item && (
        <>
          <div className="flex-1 overflow-y-auto overscroll-contain" data-testid="product-sheet">
            {/* photo */}
            <div className="relative h-52 shrink-0 overflow-hidden bg-cream sm:h-60">
              <ProductImage src={item.image} alt={item.imageAlt ?? item.nameAr} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/35 via-transparent to-charcoal/10" aria-hidden />
              <button
                type="button"
                onClick={closeProduct}
                aria-label="إغلاق"
                className="absolute top-4 end-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-charcoal shadow-md backdrop-blur transition hover:bg-white active:scale-90"
              >
                <X className="h-5 w-5" />
              </button>
              {item.tag && (
                <span className="absolute top-4 start-4 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white shadow">
                  {item.tag}
                </span>
              )}
            </div>

            <div className="px-5 pt-5 pb-5 sm:px-7">
              <p className="text-xs font-bold tracking-wide text-taupe">
                {item.categoryAr}
                {item.detailAr ? ` · ${item.detailAr}` : ""}
              </p>
              <div className="mt-1.5 flex items-start justify-between gap-4">
                <h2 className="font-arabic text-2xl leading-9 font-extrabold text-charcoal">{itemTitle(item)}</h2>
                <p className="font-latin shrink-0 pt-1.5 text-xl font-bold text-brand-dark tabular-nums" dir="ltr">
                  {formatPrice(unitPriceOf(item, sized ? size : undefined, false))}
                </p>
              </div>
              <p className="font-latin mt-0.5 text-[10px] font-medium tracking-[0.2em] text-taupe/80 uppercase" dir="ltr">
                {item.nameEn}
              </p>
              {item.descriptionAr && <p className="mt-3 text-[14px] leading-7 text-charcoal/65">{item.descriptionAr}</p>}

              {item.prices && (
                <div className="mt-5">
                  <p className="mb-2 text-sm font-bold text-charcoal">اختر الحجم</p>
                  <PizzaSizeSelector prices={item.prices} value={size} onChange={setSize} label={`حجم ${itemTitle(item)}`} />
                </div>
              )}

              {item.addon && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={addon}
                  onClick={() => setAddon((v) => !v)}
                  className={cn(
                    "mt-5 flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-start transition-colors",
                    addon ? "border-brand bg-brand/5" : "border-champagne bg-white hover:border-taupe"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
                        addon ? "border-brand bg-brand text-white" : "border-champagne bg-white"
                      )}
                      aria-hidden
                    >
                      {addon && <Check className="h-4 w-4" strokeWidth={3} />}
                    </span>
                    <span>
                      <span className="block text-[15px] font-bold text-charcoal">{item.addon.labelAr}</span>
                      <span className="block text-xs text-charcoal/55">إضافة اختيارية</span>
                    </span>
                  </span>
                  <span className="font-latin text-[15px] font-bold text-brand-dark" dir="ltr">
                    + {formatPrice(item.addon.price)}
                  </span>
                </button>
              )}

              <div className="mt-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[15px] font-bold text-charcoal">الكمية</p>
                  <p className="font-latin text-xs text-charcoal/50 tabular-nums" dir="ltr">
                    {qty} × {formatPrice(unit)}
                  </p>
                </div>
                <QuantityStepper value={qty} onChange={setQty} max={CART_SETTINGS.maxQty} label={`كمية ${itemTitle(item)}`} />
              </div>
              {inCart > 0 && (
                <p className="mt-3 rounded-lg bg-cream px-3 py-2 text-xs font-semibold text-taupe">
                  لديك {inCart} من هذا الصنف في السلة — سيُضاف العدد الجديد إليها.
                </p>
              )}
            </div>
          </div>

          {/* total + add */}
          <div
            className="flex items-center gap-4 border-t border-champagne/70 bg-white/80 px-5 pt-4 backdrop-blur sm:px-7"
            style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
          >
            <div className="shrink-0">
              <p className="text-xs font-semibold text-taupe">المجموع</p>
              <p className="font-latin relative overflow-hidden text-2xl font-bold text-charcoal tabular-nums" dir="ltr" data-testid="sheet-total">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={total}
                    className="block"
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -12, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {formatPrice(total)}
                  </motion.span>
                </AnimatePresence>
              </p>
            </div>
            <button
              type="button"
              onClick={confirm}
              data-testid="sheet-add"
              className="flex h-13 min-w-0 flex-1 items-center justify-center gap-2.5 rounded-full bg-brand px-5 text-[15px] font-bold text-white shadow-lg shadow-brand/25 transition hover:bg-brand-dark active:scale-[0.98]"
            >
              <ShoppingBag className="h-5 w-5 shrink-0" />
              أضف إلى السلة
            </button>
          </div>
        </>
      )}
    </Sheet>
  );
}
