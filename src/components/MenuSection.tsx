import { Wheat } from "lucide-react";
import { PIZZA_SIZES, formatPrice, type Category } from "../data/menu";
import { ProductCard, PizzaCard } from "./ProductCard";
import { Reveal } from "./Reveal";
import ProductImage from "./ProductImage";
import HalfHalfPizza from "./HalfHalfPizza";
import { cn } from "../utils/cn";

function SectionHeader({ category }: { category: Category }) {
  return (
    <Reveal>
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="flex items-center gap-3">
            <span className="font-latin text-xs font-bold tracking-[0.3em] text-brand-dark uppercase" dir="ltr">
              {category.titleEn}
            </span>
            <span className="h-px w-10 bg-champagne" aria-hidden />
            <span className="font-latin text-xs font-semibold tracking-[0.25em] text-taupe" dir="ltr">
              Nº {category.number}
            </span>
          </p>
          <h2 id={`title-${category.id}`} className="font-arabic mt-3 text-4xl font-extrabold text-charcoal sm:text-5xl">
            {category.titleAr}
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-8 text-charcoal/65">{category.taglineAr}</p>
        </div>
        <div className="relative hidden shrink-0 md:block" aria-hidden>
          <span className="font-cinzel text-stroke-champagne absolute -top-10 -end-3 text-8xl font-bold select-none" dir="ltr">
            {category.number}
          </span>
          <ProductImage
            src={category.image}
            alt=""
            className="relative h-32 w-32 rounded-full border-2 border-white object-cover shadow-lg shadow-charcoal/15 lg:h-36 lg:w-36"
          />
        </div>
      </div>
      <div className="mt-8 flex items-center gap-3" aria-hidden>
        <span className="h-[2px] w-14 rounded bg-brand" />
        <span className="h-px flex-1 bg-champagne/80" />
        <span className="h-1.5 w-1.5 rotate-45 bg-taupe" />
      </div>
    </Reveal>
  );
}

function PizzaTable({ category }: { category: Category }) {
  return (
    <Reveal delay={0.1} className="mt-12 hidden lg:block">
      <div className="overflow-hidden rounded-xl border border-champagne bg-white shadow-sm">
        <table className="w-full text-[15px]">
          <caption className="sr-only">جدول أسعار البيتزا حسب الحجم</caption>
          <thead>
            <tr className="bg-charcoal text-white">
              <th scope="col" className="px-6 py-4 text-start font-arabic font-bold">الصنف</th>
              {PIZZA_SIZES.map((s) => (
                <th key={s.key} scope="col" className="px-6 py-4 text-center font-arabic font-bold">
                  {s.labelAr}{" "}
                  <span className="font-latin text-[10px] font-bold tracking-widest text-champagne uppercase" dir="ltr">
                    {s.labelEn}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {category.products.map((p, i) => (
              <tr key={p.id} className={cn("transition-colors hover:bg-brand/5", i % 2 === 1 && "bg-cream/60")}>
                <th scope="row" className="px-6 py-3.5 text-start font-arabic font-bold text-charcoal">
                  {p.nameAr}
                  <span className="font-latin mr-3 text-[10px] font-medium tracking-widest text-taupe uppercase" dir="ltr">
                    {p.nameEn}
                  </span>
                </th>
                {PIZZA_SIZES.map((s) => (
                  <td key={s.key} className="px-6 py-3.5 text-center" dir="ltr">
                    <span className="font-latin font-semibold text-charcoal/85">{formatPrice(p.prices![s.key])}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>
  );
}

export default function MenuSection({
  category,
  highlightedId,
}: {
  category: Category;
  highlightedId?: string | null;
}) {
  // "sized" sections (S / M / L prices) — pizza, or any new section the admin sets that way
  const isPizza = category.kind === "sized";

  return (
    <section
      id={category.id}
      aria-labelledby={`title-${category.id}`}
      className={cn("py-14 sm:py-16 lg:py-20", isPizza && "bg-cream/50")}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <SectionHeader category={category} />

        <div
          className={cn(
            // grid-cols-1 = minmax(0,1fr): a long card can never widen the column past the screen
            "mt-9 grid grid-cols-1 gap-4",
            isPizza ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2 xl:grid-cols-3"
          )}
        >
          {category.products.map((p, i) =>
            isPizza ? (
              <PizzaCard key={p.id} product={p} index={i} highlighted={highlightedId === p.id} />
            ) : (
              <ProductCard key={p.id} product={p} index={i} highlighted={highlightedId === p.id} />
            )
          )}
        </div>

        {isPizza && <PizzaTable category={category} />}

        {category.note && (
          <Reveal delay={0.1} className="mt-8">
            <div
              id={`product-${category.id}-note`}
              className={cn(
                "flex flex-wrap items-center gap-4 rounded-xl border border-dashed bg-white/70 px-5 py-4 transition-all",
                highlightedId === `${category.id}-note`
                  ? "border-brand shadow-[0_0_0_2px_var(--color-brand)]"
                  : "border-taupe/60"
              )}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-champagne/40 text-taupe">
                <Wheat className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-arabic text-[16px] font-bold text-charcoal">
                  إضافة: {category.note.labelAr}
                </p>
                {category.note.descriptionAr && (
                  <p className="mt-0.5 text-[13px] text-charcoal/60">{category.note.descriptionAr}</p>
                )}
              </div>
              <p className="font-latin text-xl font-bold text-brand-dark" dir="ltr">
                + {formatPrice(category.note.price)}
              </p>
            </div>
          </Reveal>
        )}

        {category.id === "pizza" && (
          <HalfHalfPizza
            pizzas={category.products.map((p) => ({
              id: p.id,
              nameAr: p.nameAr,
              prices: {
                small: p.prices?.small ?? 0,
                medium: p.prices?.medium ?? 0,
                large: p.prices?.large ?? 0,
              },
            }))}
          />
        )}
      </div>
    </section>
  );
}
