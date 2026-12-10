import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Ruler, ShoppingBag, Users } from "lucide-react";
import { useCart } from "../lib/cart";
import { formatPrice, type FeatureItem } from "../data/menu";
import { useMenu } from "../lib/content";
import { OrderIcon, useOrderLink } from "./ContactLink";
import { Reveal } from "./Reveal";
import { cn } from "../utils/cn";

/** XL showcase — hidden automatically when the admin turns it off. */
export default function XLSection({ highlighted = false }: { highlighted?: boolean }) {
  const { xl, xlNumber } = useMenu();
  if (!xl) return null;
  return <XLSectionInner xl={xl} number={xlNumber} highlighted={highlighted} />;
}

function XLSectionInner({ xl: XL_PRODUCT, number, highlighted }: { xl: FeatureItem; number: string; highlighted: boolean }) {
  // live values from the admin-editable content
  const { props: orderLinkProps, order: ORDER, phoneDisplay: PHONE_DISPLAY } = useOrderLink();
  const ref = useRef<HTMLElement>(null);
  const { openProduct, qtyOf } = useCart();
  const xlInCart = qtyOf(XL_PRODUCT.id);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.55], [reduce ? 1 : 0.9, 1]);
  const rotate = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : -5, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 40, 0]);

  return (
    <section
      ref={ref}
      id="xl"
      aria-labelledby="title-xl"
      className="grain relative overflow-hidden bg-charcoal py-20 text-white sm:py-24 lg:py-28"
    >
      {/* ambient glow */}
      <div aria-hidden className="absolute top-1/2 -start-40 h-[480px] w-[480px] -translate-y-1/2 rounded-full bg-brand/15 blur-[120px]" />
      <span
        aria-hidden
        dir="ltr"
        className="font-cinzel text-stroke-faint pointer-events-none absolute -bottom-10 end-0 text-[26vw] leading-none font-bold opacity-40 select-none lg:text-[13rem]"
      >
        XL
      </span>

      <div className="relative z-[2] mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:px-10">
        {/* imagery */}
        <Reveal className="relative mx-auto w-full max-w-[520px]">
          <motion.div style={{ scale, rotate, y }} className="relative">
            <div
              aria-hidden
              className="motion-safe:animate-[spin_70s_linear_infinite] absolute -inset-4 rounded-full border border-dashed border-champagne/40"
            />
            <div className="relative aspect-square overflow-hidden rounded-full border-[6px] border-white/10 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)]">
              <img
                src={XL_PRODUCT.image}
                alt={XL_PRODUCT.imageAlt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="font-latin absolute top-6 -end-1 rounded-full bg-brand px-4 py-2 text-xs font-bold tracking-[0.2em] text-white uppercase shadow-xl sm:-end-3">
              {XL_PRODUCT.nameEn}
            </span>
          </motion.div>

          {/* diameter measurement */}
          <div className="mx-auto mt-9 max-w-sm" aria-hidden>
            <div className="relative flex items-center">
              <span className="h-3 w-px bg-champagne" />
              <span className="h-px flex-1 bg-gradient-to-l from-champagne via-champagne/60 to-champagne" />
              <span className="h-3 w-px bg-champagne" />
            </div>
            <p className="font-latin mt-2 text-center text-sm font-bold tracking-[0.3em] text-champagne" dir="ltr">
              Ø {XL_PRODUCT.diameterCm} CM
            </p>
          </div>
        </Reveal>

        {/* copy */}
        <div>
          <Reveal>
            <p className="flex items-center gap-3">
              <span className="h-px w-10 bg-brand" aria-hidden />
              <span className="font-latin text-[11px] font-semibold tracking-[0.35em] text-champagne uppercase" dir="ltr">
                Nº {number} — {XL_PRODUCT.nameEn}
              </span>
            </p>
            <h2 id="title-xl" className="font-arabic mt-4 text-5xl font-extrabold sm:text-6xl">
              {XL_PRODUCT.nameAr}
              <span className="text-brand">.</span>
            </h2>
            <p className="mt-5 max-w-lg text-[16px] leading-9 text-white/70">{XL_PRODUCT.descriptionAr}</p>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="mt-7 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold backdrop-blur">
                <Ruler className="h-4 w-4 text-brand" />
                قطر {XL_PRODUCT.diameterCm} سم كامل
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold backdrop-blur">
                <Users className="h-4 w-4 text-brand" />
                حجم عائلي للمشاركة
              </span>
            </div>

            <div
              id={`product-${XL_PRODUCT.id}`}
              className={cn(
                "mt-9 flex flex-wrap items-center gap-6 rounded-2xl border-t border-white/12 pt-8 transition-all duration-500",
                highlighted && "bg-white/5 px-5 pb-5 shadow-[0_0_0_2px_var(--color-brand)]"
              )}
            >
              <div>
                <p className="text-xs font-semibold tracking-wide text-champagne/80">السعر</p>
                <p className="font-latin mt-1 text-4xl font-bold tracking-tight text-brand sm:text-5xl" dir="ltr">
                  {formatPrice(XL_PRODUCT.price)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openProduct(XL_PRODUCT.id)}
                  data-testid="xl-add"
                  className="group inline-flex h-13 items-center gap-2.5 rounded-full bg-brand px-7 text-[15px] font-bold text-white shadow-lg shadow-brand/30 transition-all hover:bg-brand-dark active:scale-95"
                >
                  <ShoppingBag className="h-5 w-5 transition-transform group-hover:-rotate-6" />
                  أضف إلى السلة
                  {xlInCart > 0 && (
                    <span className="font-latin rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-brand-dark tabular-nums">{xlInCart}</span>
                  )}
                </button>
                <a
                  {...orderLinkProps}
                  aria-label={ORDER.ariaLabel}
                  className="inline-flex h-13 items-center gap-2.5 rounded-full border border-white/25 px-6 text-[15px] font-bold text-white transition-all hover:border-brand hover:text-brand active:scale-95"
                >
                  <OrderIcon className="h-5 w-5" />
                  <span dir="ltr">{PHONE_DISPLAY}</span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
