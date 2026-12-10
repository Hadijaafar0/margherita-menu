import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, SearchX, X } from "lucide-react";
import { findMatch } from "../data/menu";
import { useMenu, type SearchResult } from "../lib/content";
import { OrderIcon, useOrderLink } from "./ContactLink";
import ProductImage from "./ProductImage";
import { lockScroll, unlockScroll } from "../lib/scrollLock";
import { useBackToClose } from "../lib/useBackToClose";
import { EASE } from "./Reveal";

const SUGGESTIONS = ["زعتر", "جبنة", "بيبروني", "فاهيتا", "مارغريتا", "كرواسون", "سبانخ", "XL"];

function Highlighted({ text, query }: { text: string; query: string }) {
  const match = findMatch(text, query);
  if (!match) return <>{text}</>;
  const [start, end] = match;
  return (
    <>
      {text.slice(0, start)}
      {/* no horizontal padding: keeps Arabic letters joined across partial matches */}
      <mark className="rounded-sm bg-brand/20 text-brand-dark">{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

export default function SearchOverlay({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (r: SearchResult) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // remember the trigger *before* the field autofocuses, so focus can return to it
  const wasOpen = useRef(false);
  if (open && !wasOpen.current && typeof document !== "undefined") {
    returnFocus.current = document.activeElement as HTMLElement | null;
  }
  wasOpen.current = open;

  // phone Back button closes the search instead of leaving the menu
  useBackToClose(open, onClose);

  const { search } = useMenu();
  const { props: orderLinkProps, order: ORDER, phoneDisplay: PHONE_DISPLAY } = useOrderLink();
  const results = useMemo(() => search(query), [search, query]);

  // consecutive results share a category (searchMenu keeps menu order)
  const grouped = useMemo(() => {
    const groups: { title: string; items: SearchResult[] }[] = [];
    for (const r of results) {
      const last = groups[groups.length - 1];
      if (last && last.title === r.categoryAr) last.items.push(r);
      else groups.push({ title: r.categoryAr, items: [r] });
    }
    return groups;
  }, [results]);

  const close = () => {
    onCloseRef.current();
    returnFocus.current?.focus?.({ preventScroll: true });
  };

  // open: reset, lock page scroll, focus the field
  useEffect(() => {
    if (!open) return;
    setQuery("");
    lockScroll();
    const t = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        returnFocus.current?.focus?.({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      unlockScroll();
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="search"
          className="fixed inset-0 z-[90] flex justify-center sm:items-start sm:p-6 sm:pt-[9vh]"
          role="dialog"
          aria-modal="true"
          aria-label="البحث في القائمة"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          {/* backdrop (tablet / desktop) */}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden
            onClick={close}
            className="absolute inset-0 hidden cursor-default bg-charcoal/60 backdrop-blur-sm sm:block"
          />

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.32, ease: EASE }}
            className="relative flex h-full w-full flex-col overflow-hidden bg-ivory sm:h-auto sm:max-h-[82vh] sm:max-w-2xl sm:rounded-[28px] sm:shadow-2xl"
          >
            {/* search bar */}
            <div className="border-b border-champagne/80 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={close}
                  aria-label="رجوع"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-champagne bg-white text-charcoal transition hover:border-brand hover:text-brand-dark active:scale-90 sm:hidden"
                >
                  <ArrowRight className="h-5 w-5" />
                </button>
                <div className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-full border border-champagne bg-white px-4 transition-shadow focus-within:border-brand focus-within:shadow-[0_0_0_3px_rgba(240,125,36,0.15)]">
                  <Search className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden />
                  <input
                    ref={inputRef}
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && results[0]) {
                        e.preventDefault();
                        onSelect(results[0]);
                      }
                    }}
                    type="search"
                    enterKeyHint="search"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="ابحث: زعتر، بيبروني، Pizza…"
                    aria-label="ابحث في القائمة بالعربية أو الإنجليزية"
                    className="font-arabic w-full min-w-0 bg-transparent text-[16px] font-medium text-charcoal outline-none placeholder:text-charcoal/40 [&::-webkit-search-cancel-button]:hidden"
                  />
                  <AnimatePresence>
                    {query && (
                      <motion.button
                        type="button"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{ duration: 0.15 }}
                        onClick={() => {
                          setQuery("");
                          inputRef.current?.focus();
                        }}
                        aria-label="مسح البحث"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-charcoal/70 transition hover:bg-champagne/60 active:scale-90"
                      >
                        <X className="h-4 w-4" />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="إغلاق البحث"
                  className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-champagne bg-white text-charcoal transition hover:border-brand hover:text-brand-dark active:scale-90 sm:flex"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {!query && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-taupe">عمليات بحث شائعة:</span>
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setQuery(s);
                        inputRef.current?.focus();
                      }}
                      className="rounded-full border border-champagne bg-white px-3 py-1.5 text-[13px] font-semibold text-charcoal/75 transition hover:border-brand hover:text-brand-dark active:scale-95"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* results */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-7" aria-live="polite">
              {!query.trim() ? (
                <p className="px-1 py-6 text-center text-sm leading-7 text-charcoal/55">
                  اكتب اسم الصنف للبحث في جميع أقسام القائمة الستة —
                  <br className="hidden sm:block" /> مناقيش، بيتزا، معجنات، كعكة عصرونية والمزيد.
                </p>
              ) : results.length === 0 ? (
                <div className="flex flex-col items-center px-4 py-10 text-center" data-testid="search-empty">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cream text-taupe">
                    <SearchX className="h-7 w-7" />
                  </span>
                  <p className="font-arabic mt-4 text-lg font-bold text-charcoal">لا توجد نتائج مطابقة</p>
                  <p className="mt-1.5 max-w-xs text-sm leading-7 text-charcoal/60">
                    جرّب كلمة أخرى، مثل «جبنة» أو «زعتر» — أو تواصل معنا وسنساعدك فوراً.
                  </p>
                  <a
                    {...orderLinkProps}
                    aria-label={ORDER.ariaLabel}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand active:scale-95"
                  >
                    <OrderIcon className="h-4 w-4" /> {ORDER.isWhatsApp ? "راسلنا على واتساب" : "اتصل بنا"} —{" "}
                    <span dir="ltr">{PHONE_DISPLAY}</span>
                  </a>
                </div>
              ) : (
                <>
                  <p className="px-1 pb-2 text-xs font-semibold text-taupe" data-testid="search-count">
                    {results.length} نتيجة لـ «{query.trim()}»
                  </p>
                  {grouped.map((g) => (
                    <div key={g.title} className="mb-4">
                      <h3 className="font-arabic px-1 py-2 text-[13px] font-bold tracking-wide text-taupe">{g.title}</h3>
                      <ul className="overflow-hidden rounded-2xl border border-champagne/80 bg-white">
                        {g.items.map((r) => (
                          <li key={r.id} className="border-b border-cream last:border-0">
                            <button
                              type="button"
                              data-result={r.id}
                              onClick={() => onSelect(r)}
                              className="group flex min-h-[64px] w-full items-center gap-3.5 px-4 py-3 text-start transition-colors hover:bg-brand/5 active:bg-brand/10"
                            >
                              <ProductImage
                                src={r.image}
                                alt=""
                                className="h-12 w-12 shrink-0 rounded-lg bg-cream object-cover [&_span]:text-base"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="font-arabic block truncate text-[15px] font-bold text-charcoal">
                                  <Highlighted text={r.nameAr} query={query} />
                                </span>
                                <span className="mt-0.5 block truncate text-xs text-charcoal/55">
                                  <Highlighted text={r.nameEn} query={query} /> · {r.categoryAr}
                                </span>
                              </span>
                              <span className="font-latin shrink-0 text-[14px] font-bold text-brand-dark sm:text-[15px]" dir="ltr">
                                {r.priceText}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
