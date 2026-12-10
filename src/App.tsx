import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import Header from "./components/Header";
import Hero from "./components/Hero";
import CategoryNav from "./components/CategoryNav";
import MenuSection from "./components/MenuSection";
import XLSection from "./components/XLSection";
import Footer from "./components/Footer";
import SearchOverlay from "./components/SearchOverlay";
import FloatingBar from "./components/FloatingBar";
import ProductSheet from "./components/ProductSheet";
import CartDrawer from "./components/CartDrawer";
import AdminRoot from "./admin/AdminRoot";
import { ContentProvider, useMenu, type SearchResult } from "./lib/content";
import { CartProvider } from "./lib/cart";
import {
  getActiveSection,
  isNavigating,
  jumpToSection,
  onNavigationEnd,
  onNavigationStart,
  scrollToElement,
  scrollToSection,
} from "./lib/scroll";
import { cn } from "./utils/cn";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ContentProvider>
        <CartProvider>
          <MenuPage />
          <AdminRoot />
        </CartProvider>
      </ContentProvider>
    </MotionConfig>
  );
}

function MenuPage() {
  const { navItems, categories } = useMenu();
  const sectionIds = useMemo(() => navItems.map((n) => n.id), [navItems]);
  const idsRef = useRef(sectionIds);
  idsRef.current = sectionIds;

  const [activeId, setActiveId] = useState<string>(sectionIds[0] ?? "");
  const [searchOpen, setSearchOpen] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const stickyRef = useRef<HTMLDivElement>(null);
  const highlightTimer = useRef<number | undefined>(undefined);

  /* closing overlays with the phone's Back button must never move the page */
  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  }, []);

  /* scroll-spy + header state — one rAF-throttled listener.
     While a tap-triggered scroll travels, the active tab stays locked on the tapped category. */
  useEffect(() => {
    let raf = 0;
    const sync = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 8);
      setPastHero(y > 560);
      if (!isNavigating() && idsRef.current.length) setActiveId(getActiveSection(idsRef.current));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    const offStart = onNavigationStart((id) => setActiveId(idsRef.current.includes(id) ? id : (idsRef.current[0] ?? "")));
    const offEnd = onNavigationEnd(() => idsRef.current.length && setActiveId(getActiveSection(idsRef.current)));

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    sync();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      offStart();
      offEnd();
    };
  }, []);

  /* sections added / removed / renamed by the admin → re-sync the active tab */
  useEffect(() => {
    if (!isNavigating() && sectionIds.length) setActiveId(getActiveSection(sectionIds));
  }, [sectionIds]);

  /* expose the sticky header height to CSS (anchor + focus scroll-padding) */
  useEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    const apply = () => document.documentElement.style.setProperty("--header-h", `${el.offsetHeight}px`);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* incoming deep links, e.g. a QR code pointing to /#pizza */
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!idsRef.current.includes(id)) return;
    requestAnimationFrame(() => jumpToSection(id));
    document.fonts?.ready.then(() => jumpToSection(id)).catch(() => {});
  }, []);

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  /* search → one smooth glide straight to the product, then highlight it */
  const handleSelect = useCallback((r: SearchResult) => {
    setSearchOpen(false);
    setHighlightedId(r.id);
    window.clearTimeout(highlightTimer.current);
    highlightTimer.current = window.setTimeout(() => setHighlightedId(null), 3600);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const el = document.getElementById(`product-${r.id}`);
        if (el) scrollToElement(el, r.sectionId);
        else scrollToSection(r.sectionId);
      })
    );
  }, []);

  return (
    <div className="min-h-screen bg-ivory font-sans text-charcoal">
      <a
        href={`#${sectionIds[0] ?? "top"}`}
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:start-3 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white"
      >
        تخطَّ إلى القائمة
      </a>

      {/* sticky header + category navigation (constant height) */}
      <div
        ref={stickyRef}
        data-sticky-header
        className={cn(
          "sticky top-0 z-50 bg-ivory/90 backdrop-blur-md transition-shadow duration-500",
          scrolled && "shadow-[0_10px_36px_-18px_rgba(51,51,51,0.35)]"
        )}
      >
        <Header onSearch={openSearch} />
        <CategoryNav activeId={activeId} />
      </div>

      <main>
        <Hero />
        {categories.map((cat) => (
          <MenuSection key={cat.id} category={cat} highlightedId={highlightedId} />
        ))}
        <XLSection highlighted={highlightedId === "pizza-xl"} />
      </main>

      <Footer />

      <FloatingBar scrolledPastHero={pastHero} searchOpen={searchOpen} onSearch={openSearch} />
      <SearchOverlay open={searchOpen} onClose={closeSearch} onSelect={handleSelect} />
      <ProductSheet />
      <CartDrawer />
    </div>
  );
}
