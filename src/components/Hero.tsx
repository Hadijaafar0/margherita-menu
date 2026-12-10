import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowDown, Flame } from "lucide-react";
import { formatPrice } from "../data/menu";
import { useMenu } from "../lib/content";
import { OrderIcon, useOrderLink } from "./ContactLink";
import { EASE } from "./Reveal";
import { scrollToSection } from "../lib/scroll";

const parent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
};
const child = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
};

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { brand, texts, hero, xl, navItems, items, categories } = useMenu();
  const { props: orderLinkProps, order, phoneDisplay } = useOrderLink();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 70]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.08]);

  const firstSection = navItems[0]?.id ?? "top";
  const marquee = [...categories.map((c) => c.titleAr), ...(xl ? [xl.nameAr] : [])];

  return (
    <section ref={ref} id="top" className="grain relative overflow-hidden bg-ivory">
      {/* faint oversized watermark */}
      <span
        aria-hidden
        dir="ltr"
        className="font-cinzel text-stroke-faint pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 text-[22vw] font-bold whitespace-nowrap uppercase opacity-60 select-none lg:text-[15rem]"
      >
        {brand.nameEn}
      </span>

      <div className="relative z-[2] mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 pt-12 pb-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16 lg:px-10 lg:pt-20 lg:pb-24">
        {/* ── copy ─────────────────────────────────────────── */}
        <motion.div variants={parent} initial="hidden" animate="show" className="relative min-w-0">
          <motion.p variants={child} className="flex items-center gap-3">
            <span className="hidden h-px w-10 bg-brand min-[400px]:block" aria-hidden />
            <span className="font-latin text-[11px] font-semibold tracking-[0.22em] text-taupe uppercase min-[400px]:tracking-[0.35em]" dir="ltr">
              {texts.heroEyebrow}
            </span>
          </motion.p>

          <motion.h1 variants={child} className="mt-5">
            <span className="font-cinzel block text-[clamp(1.9rem,10.4vw,2.625rem)] leading-[1.05] font-bold tracking-[0.08em] text-charcoal uppercase sm:text-6xl lg:text-[4.4rem]" dir="ltr">
              {brand.nameEn}
              <span className="text-brand">.</span>
            </span>
            <span className="font-arabic mt-3 block text-3xl font-bold text-charcoal sm:text-4xl">
              {brand.nameAr}
              <span className="mt-2 block text-xl font-medium text-taupe sm:text-2xl">{brand.taglineAr}</span>
            </span>
          </motion.h1>

          <motion.p variants={child} className="mt-6 max-w-md text-[15px] leading-8 whitespace-pre-line text-charcoal/70 sm:text-base sm:leading-9">
            {texts.heroIntro}
          </motion.p>

          <motion.div variants={child} className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection(firstSection)}
              className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-brand px-7 text-[15px] font-bold text-white shadow-lg shadow-brand/25 transition-all hover:bg-brand-dark active:scale-95"
            >
              تصفّح القائمة
              <ArrowDown className="h-4.5 w-4.5 transition-transform group-hover:translate-y-0.5" />
            </button>
            <a
              {...orderLinkProps}
              aria-label={order.ariaLabel}
              className="inline-flex h-12 items-center gap-2.5 rounded-full border border-charcoal/20 bg-white/60 px-6 text-[15px] font-bold text-charcoal transition-all hover:border-charcoal hover:bg-charcoal hover:text-white active:scale-95"
            >
              <OrderIcon className="h-4.5 w-4.5" />
              اطلب الآن
              <span dir="ltr" className="font-latin tracking-wide">
                {phoneDisplay}
              </span>
            </a>
          </motion.div>

          {/* stats */}
          <motion.dl variants={child} className="mt-10 flex items-center gap-8 border-t border-champagne/70 pt-6 sm:gap-12">
            {[
              { v: brand.since, l: "سنة التأسيس" },
              { v: String(navItems.length).padStart(2, "0"), l: "أقسام في القائمة" },
              { v: String(items.length), l: "صنفاً طازجاً" },
            ].map((s) => (
              <div key={s.l}>
                <dt className="sr-only">{s.l}</dt>
                <dd className="font-latin text-2xl font-bold text-charcoal" dir="ltr">
                  {s.v}
                </dd>
                <dd className="mt-1 text-xs font-medium text-taupe">{s.l}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* ── imagery ──────────────────────────────────────── */}
        <div className="relative mx-auto w-full max-w-[540px] lg:max-w-none">
          <div
            aria-hidden
            className="absolute inset-0 translate-x-4 translate-y-4 rounded-t-[999px] rounded-b-[28px] border border-champagne"
          />
          <motion.div
            initial={{ clipPath: "inset(100% 0% 0% 0% round 999px 999px 28px 28px)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0% round 999px 999px 28px 28px)" }}
            transition={{ duration: 1.15, ease: EASE, delay: 0.25 }}
            className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[28px] bg-cream sm:aspect-[5/5.4]"
          >
            {hero.image && (
              <motion.img
                src={hero.image}
                alt={hero.imageAlt}
                style={{ y: imgY, scale: imgScale }}
                className="absolute inset-x-0 -top-[6%] h-[112%] w-full object-cover"
                fetchPriority="high"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/25 via-transparent to-transparent" aria-hidden />
          </motion.div>

          {/* floating XL badge */}
          {xl && (
            <motion.button
              type="button"
              onClick={() => scrollToSection("xl")}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.6, ease: EASE }}
              className="animate-float-soft absolute -bottom-5 start-4 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/85 px-4 py-3 text-start shadow-xl shadow-charcoal/10 backdrop-blur-md transition-transform hover:scale-[1.03] active:scale-95 sm:start-8"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand-dark">
                <Flame className="h-5 w-5" />
              </span>
              <span>
                <span className="font-arabic block text-sm font-bold text-charcoal">
                  {xl.nameAr} — قطر {xl.diameterCm} سم
                </span>
                <span className="mt-0.5 block text-xs font-semibold text-brand-dark" dir="ltr">
                  {formatPrice(xl.price)}
                </span>
              </span>
            </motion.button>
          )}

          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.05, duration: 0.5, ease: EASE }}
            className="font-latin absolute top-8 -end-2 rounded-full bg-charcoal px-4 py-2 text-[11px] font-bold tracking-[0.25em] text-white uppercase shadow-lg sm:-end-4"
            dir="ltr"
          >
            Est. {brand.since}
          </motion.span>
        </div>
      </div>

      {/* ── marquee ────────────────────────────────────────── */}
      <div className="relative z-[2] border-y border-champagne/70 bg-cream/60 py-3.5" dir="ltr">
        <div className="animate-marquee flex w-max items-center gap-10 pe-10">
          {[0, 1].map((dup) => (
            <span key={dup} className="flex items-center gap-10" aria-hidden={dup === 1}>
              {marquee.map((w, i) => (
                <span key={`${w}-${i}`} className="flex items-center gap-10">
                  <span className="font-arabic text-[15px] font-semibold whitespace-nowrap text-charcoal/80">{w}</span>
                  <span className="h-1.5 w-1.5 rotate-45 bg-brand" aria-hidden />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
