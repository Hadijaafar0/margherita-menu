import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { formatPrice, type Product, type SizeKey } from "../data/menu";
import { cardRevealProps, EASE } from "./Reveal";
import ProductImage from "./ProductImage";
import PizzaSizeSelector from "./PizzaSizeSelector";
import { useCart } from "../lib/cart";
import { cn } from "../utils/cn";

/** Round "+" button — shows the quantity already in the cart. */
function AddButton({ name, count, onClick }: { name: string; count: number; onClick: () => void }) {
  return (
    <button
      type="button"
      data-testid="card-add"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={count > 0 ? `${name} — في السلة ${count}، أضف المزيد` : `أضف ${name} إلى الطلب`}
      className={cn(
        "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 active:scale-90",
        count > 0
          ? "border-brand bg-brand text-white shadow-md shadow-brand/25"
          : "border-champagne bg-white text-charcoal group-hover:border-brand group-hover:bg-brand group-hover:text-white"
      )}
    >
      {count > 0 ? (
        <span className="font-latin text-sm font-bold tabular-nums">{count}</span>
      ) : (
        <Plus className="h-4.5 w-4.5" />
      )}
    </button>
  );
}

/* ── Standard product card ────────────────────────────────── */
export function ProductCard({
  product,
  highlighted,
  index = 0,
}: {
  product: Product;
  highlighted?: boolean;
  index?: number;
}) {
  const { openProduct, qtyOf } = useCart();
  const count = qtyOf(product.id);
  const open = () => openProduct(product.id);

  return (
    <motion.article
      id={`product-${product.id}`}
      {...cardRevealProps(index)}
      onClick={open}
      className={cn(
        "group relative flex cursor-pointer gap-4 rounded-xl border bg-white p-3.5 transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-18px_rgba(51,51,51,0.35)] sm:p-4",
        highlighted ? "border-brand shadow-[0_0_0_2px_var(--color-brand)]" : count > 0 ? "border-brand/40" : "border-champagne/70"
      )}
    >
      {product.image && (
        <div className="relative h-[92px] w-[92px] shrink-0 overflow-hidden rounded-lg bg-cream sm:h-[104px] sm:w-[104px]">
          <ProductImage
            src={product.image}
            alt={product.imageAlt ?? product.nameAr}
            width={104}
            height={104}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
          {product.tag && (
            <span className="absolute top-1.5 start-1.5 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white shadow">
              {product.tag}
            </span>
          )}
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-arabic min-w-0 text-[16px] leading-6 font-bold text-charcoal sm:text-[17px]">{product.nameAr}</h3>
          <p className="shrink-0 pt-0.5 text-end" dir="ltr">
            <span className="font-latin text-[17px] font-bold tracking-tight text-brand-dark tabular-nums sm:text-lg">
              {formatPrice(product.price ?? 0)}
            </span>
          </p>
        </div>
        {product.descriptionAr && (
          <p className="mt-1 line-clamp-2 text-[13px] leading-6 text-charcoal/60">{product.descriptionAr}</p>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <span className="font-latin min-w-0 truncate text-[10px] font-medium tracking-[0.18em] text-taupe/80 uppercase" dir="ltr">
            {product.nameEn}
          </span>
          <AddButton name={product.nameAr} count={count} onClick={open} />
        </div>
      </div>
    </motion.article>
  );
}

/* ── Pizza card with size selector ────────────────────────── */
export function PizzaCard({
  product,
  highlighted,
  index = 0,
}: {
  product: Product;
  highlighted?: boolean;
  index?: number;
}) {
  const { openProduct, qtyOf } = useCart();
  const [size, setSize] = useState<SizeKey>("medium");
  const prices = product.prices!;
  const count = qtyOf(product.id);
  const open = () => openProduct(product.id, size);

  return (
    <motion.article
      id={`product-${product.id}`}
      {...cardRevealProps(index)}
      onClick={open}
      className={cn(
        "group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-white transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-20px_rgba(51,51,51,0.4)]",
        highlighted ? "border-brand shadow-[0_0_0_2px_var(--color-brand)]" : count > 0 ? "border-brand/40" : "border-champagne/70"
      )}
    >
      <div className="relative h-44 overflow-hidden bg-cream sm:h-48">
        <ProductImage
          src={product.image}
          alt={product.imageAlt ?? product.nameAr}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/30 via-transparent to-transparent" aria-hidden />
        {product.tag && (
          <span className="absolute top-3 start-3 rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white shadow">
            {product.tag}
          </span>
        )}
        <span
          className="font-latin absolute end-3 bottom-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold tracking-widest text-charcoal uppercase backdrop-blur"
          dir="ltr"
        >
          {product.nameEn}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-2.5">
          <h3 className="font-arabic min-w-0 text-xl font-bold text-charcoal xl:text-lg">{product.nameAr}</h3>
          <div className="leader-dots h-px min-w-3 flex-1 opacity-70" aria-hidden />
          {/* shrink-0: an overflow-hidden flex item may otherwise shrink below its text and clip the price */}
          <span className="relative shrink-0 overflow-hidden" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={size}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="font-latin block text-xl font-bold whitespace-nowrap text-brand-dark tabular-nums"
                dir="ltr"
                data-testid="pizza-price"
              >
                {formatPrice(prices[size])}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
        {product.descriptionAr && <p className="mt-1.5 text-[13px] leading-6 text-charcoal/60">{product.descriptionAr}</p>}
        {/* spacer: keeps selectors aligned at the card bottom, min 1rem gap */}
        <div className="min-h-4 flex-1" aria-hidden />

        <PizzaSizeSelector prices={prices} value={size} onChange={setSize} label={`اختر حجم ${product.nameAr}`} />

        <button
          type="button"
          data-testid="card-add"
          onClick={(e) => {
            e.stopPropagation();
            open();
          }}
          aria-label={`أضف بيتزا ${product.nameAr} إلى الطلب`}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-charcoal/15 text-[14px] font-bold text-charcoal transition-all hover:border-brand hover:bg-brand hover:text-white active:scale-[0.98]"
        >
          <Plus className="h-4.5 w-4.5" />
          أضف إلى السلة
          {count > 0 && (
            <span className="font-latin rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">{count}</span>
          )}
        </button>
      </div>
    </motion.article>
  );
}
