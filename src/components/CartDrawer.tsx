import { useEffect, useMemo, useState } from "react";
import { Check, Info, Phone, ShoppingBag, Trash2, X } from "lucide-react";
import Sheet from "./Sheet";
import ProductImage from "./ProductImage";
import QuantityStepper from "./QuantityStepper";
import { WhatsAppIcon } from "./ContactLink";
import { formatPrice } from "../data/menu";
import { useMenu } from "../lib/content";
import { itemsAr, piecesAr, useCart } from "../lib/cart";
import { buildOrderHref } from "../lib/order";
import { scrollToSection } from "../lib/scroll";

/** Cart: edit quantities, add a note, see the total → send the whole order on WhatsApp. */
export default function CartDrawer() {
  const { cartOpen, closeCart, lines, totalQty, totalPrice, setQty, remove, clear, note, setNote } = useCart();
  const [sent, setSent] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  // live values from the admin-editable content
  const model = useMenu();
  const CART_SETTINGS = model.cart;
  const PHONE_DISPLAY = model.contact.phoneDisplay;
  const PHONE_HREF = model.contact.phoneHref;
  const orderHref = useMemo(() => buildOrderHref(lines, note, model), [lines, note, model]);

  useEffect(() => {
    if (cartOpen) {
      setSent(false);
      setConfirmClear(false);
    }
  }, [cartOpen]);

  const browseMenu = () => {
    closeCart();
    window.setTimeout(() => scrollToSection(model.navItems[0]?.id ?? "top"), 420);
  };

  return (
    <Sheet open={cartOpen} onClose={closeCart} label="سلة الطلب" variant="drawer">
      {/* header */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-champagne/70 px-5 pt-7 pb-4 sm:px-6 sm:pt-6">
        <div>
          <h2 className="font-arabic text-xl font-extrabold text-charcoal">سلة الطلب</h2>
          <p className="mt-0.5 text-xs font-semibold text-taupe" data-testid="cart-count">
            {totalQty > 0 ? `${piecesAr(totalQty)} · ${itemsAr(lines.length)}` : "لا توجد أصناف بعد"}
          </p>
        </div>
        <button
          type="button"
          onClick={closeCart}
          aria-label="إغلاق السلة"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-champagne bg-white text-charcoal transition hover:border-brand hover:text-brand-dark active:scale-90"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {sent ? (
        /* ── after confirming ── */
        <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-10 text-center" data-testid="order-sent">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 text-brand-dark">
            <Check className="h-8 w-8" strokeWidth={2.5} />
          </span>
          <h3 className="font-arabic mt-5 text-xl font-extrabold text-charcoal">تم تجهيز طلبك على واتساب</h3>
          <p className="mt-2 max-w-xs text-sm leading-7 text-charcoal/65">
            اضغط «إرسال» داخل واتساب لتصلنا الطلبية، وسنؤكدها معك فوراً.
          </p>
          <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-cream px-3 py-2 text-xs font-semibold text-taupe">
            <Info className="h-4 w-4 shrink-0" /> {CART_SETTINGS.deliveryNote}
          </p>
          <div className="mt-7 flex w-full max-w-xs flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                clear();
                closeCart();
              }}
              className="h-12 rounded-full bg-charcoal text-[15px] font-bold text-white transition hover:bg-brand active:scale-[0.98]"
            >
              طلب جديد
            </button>
            {orderHref && (
              <a
                href={orderHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center gap-2 rounded-full border border-champagne bg-white text-[15px] font-bold text-charcoal transition hover:border-brand hover:text-brand-dark"
              >
                <WhatsAppIcon className="h-4.5 w-4.5" /> إعادة فتح واتساب
              </a>
            )}
            <button type="button" onClick={() => setSent(false)} className="py-2 text-sm font-semibold text-taupe underline-offset-4 hover:underline">
              رجوع إلى السلة
            </button>
          </div>
        </div>
      ) : lines.length === 0 ? (
        /* ── empty ── */
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cream text-taupe">
            <ShoppingBag className="h-7 w-7" />
          </span>
          <h3 className="font-arabic mt-4 text-lg font-bold text-charcoal">سلتك فارغة</h3>
          <p className="mt-1.5 max-w-xs text-sm leading-7 text-charcoal/60">اضغط على أي صنف في القائمة لاختيار الكمية وإضافته إلى طلبك.</p>
          <button
            type="button"
            onClick={browseMenu}
            className="mt-6 h-12 rounded-full bg-brand px-7 text-[15px] font-bold text-white transition hover:bg-brand-dark active:scale-95"
          >
            تصفّح القائمة
          </button>
        </div>
      ) : (
        /* ── items ── */
        <>
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
            <ul className="space-y-3" data-testid="cart-lines">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-3 rounded-2xl border border-champagne/70 bg-white p-3" data-line={l.key}>
                  <ProductImage src={l.item.image} alt="" className="h-[68px] w-[68px] shrink-0 rounded-xl bg-cream object-cover [&_span]:text-lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-arabic truncate text-[15px] font-bold text-charcoal">{l.title}</p>
                        {l.details.length > 0 && <p className="mt-0.5 truncate text-xs text-charcoal/55">{l.details.join(" · ")}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(l.key)}
                        aria-label={`حذف ${l.title} من السلة`}
                        className="-m-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-charcoal/40 transition hover:bg-cream hover:text-brand-dark active:scale-90"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <QuantityStepper size="sm" value={l.qty} onChange={(q) => setQty(l.key, q)} max={CART_SETTINGS.maxQty} label={`كمية ${l.title}`} />
                      <p className="font-latin text-[15px] font-bold text-brand-dark tabular-nums" dir="ltr" data-testid="line-total">
                        {formatPrice(l.total)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <label className="mt-5 block">
              <span className="text-sm font-bold text-charcoal">
                ملاحظات على الطلب <span className="font-medium text-taupe">(اختياري)</span>
              </span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="مثلاً: بدون بصل، الاسم والعنوان للتوصيل…"
                className="mt-2 w-full resize-none rounded-xl border border-champagne bg-white px-4 py-3 text-[16px] leading-7 text-charcoal transition outline-none placeholder:text-charcoal/35 focus:border-brand focus:shadow-[0_0_0_3px_rgba(240,125,36,0.15)]"
              />
            </label>

            <div className="mt-3 flex justify-center">
              {confirmClear ? (
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-charcoal/60">إفراغ السلة بالكامل؟</span>
                  <button type="button" onClick={clear} className="font-bold text-brand-dark hover:underline">
                    نعم، إفراغ
                  </button>
                  <button type="button" onClick={() => setConfirmClear(false)} className="font-semibold text-charcoal/50 hover:underline">
                    إلغاء
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirmClear(true)} className="py-1 text-sm font-semibold text-charcoal/45 transition hover:text-brand-dark">
                  إفراغ السلة
                </button>
              )}
            </div>
          </div>

          {/* summary */}
          <div
            className="shrink-0 border-t border-champagne/70 bg-white/80 px-5 pt-4 backdrop-blur sm:px-6"
            style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[15px] font-bold text-charcoal">المجموع الكلي</span>
              <span className="text-charcoal" data-testid="cart-total">
                <span className="font-latin text-2xl font-bold tabular-nums" dir="ltr">
                  {formatPrice(totalPrice)}
                </span>{" "}
                <span className="text-sm font-semibold text-taupe">{CART_SETTINGS.currency}</span>
              </span>
            </div>
            <p className="mt-2.5 flex items-center gap-2 rounded-lg bg-cream px-3 py-2 text-[13px] font-semibold text-taupe" data-testid="delivery-note">
              <Info className="h-4 w-4 shrink-0" />
              {CART_SETTINGS.deliveryNote}
            </p>
            {orderHref ? (
              <a
                href={orderHref}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="confirm-order"
                // switch to the confirmation view after the browser has followed the link
                onClick={() => window.setTimeout(() => setSent(true), 250)}
                className="mt-3 flex h-13 w-full items-center justify-center gap-2.5 rounded-full bg-brand text-[16px] font-bold text-white shadow-lg shadow-brand/25 transition hover:bg-brand-dark active:scale-[0.98]"
              >
                <WhatsAppIcon className="h-5 w-5" />
                تأكيد الطلب عبر واتساب
              </a>
            ) : (
              <a
                href={PHONE_HREF}
                className="mt-3 flex h-13 w-full items-center justify-center gap-2.5 rounded-full bg-brand text-[16px] font-bold text-white transition hover:bg-brand-dark"
              >
                <Phone className="h-5 w-5" /> اتصل لتأكيد الطلب — <span dir="ltr">{PHONE_DISPLAY}</span>
              </a>
            )}
          </div>
        </>
      )}
    </Sheet>
  );
}
