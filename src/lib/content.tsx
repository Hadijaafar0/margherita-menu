import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import {
  DEFAULT_CONTENT,
  formatPrice,
  normalize,
  type Category,
  type FeatureItem,
  type MenuContent,
  type Product,
} from "../data/menu";
import { fetchPublished, isCloudConfigured } from "./backend";

/**
 * ─────────────────────────────────────────────────────────────
 *  Content store
 *  published  → what customers see (cloud → local cache → defaults)
 *  draft      → the admin's working copy (live preview while editing)
 *  Every component reads the menu through useMenu().
 * ─────────────────────────────────────────────────────────────
 */

export const PUBLISHED_CACHE_KEY = "margherita-published-v1";

/* ── sanitizing: never trust stored / remote JSON ───────────── */
/* eslint-disable @typescript-eslint/no-explicit-any */
const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
const num = (v: unknown, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
};

function cleanProduct(p: any, sized: boolean): Product | null {
  if (!p || typeof p !== "object") return null;
  const id = str(p.id).trim();
  if (!id) return null;
  const out: Product = { id, nameAr: str(p.nameAr), nameEn: str(p.nameEn) };
  if (p.price !== undefined && p.price !== null) out.price = num(p.price);
  if (p.prices && typeof p.prices === "object")
    out.prices = { small: num(p.prices.small), medium: num(p.prices.medium), large: num(p.prices.large) };
  if (sized && !out.prices) out.prices = { small: out.price ?? 0, medium: out.price ?? 0, large: out.price ?? 0 };
  if (!sized && out.price === undefined) out.price = out.prices?.medium ?? 0;
  const description = str(p.descriptionAr).trim();
  if (description) out.descriptionAr = description;
  const image = str(p.image).trim();
  if (image) out.image = image;
  const alt = str(p.imageAlt).trim();
  if (alt) out.imageAlt = alt;
  const tag = str(p.tag).trim();
  if (tag) out.tag = tag;
  if (p.hidden === true) out.hidden = true;
  return out;
}

function cleanCategory(c: any): Category | null {
  if (!c || typeof c !== "object") return null;
  const id = str(c.id).trim();
  if (!id || id === "xl" || id === "top") return null;
  const kind = c.kind === "sized" ? "sized" : "standard";
  const products = (Array.isArray(c.products) ? c.products : [])
    .map((p: any) => cleanProduct(p, kind === "sized"))
    .filter((p: Product | null): p is Product => p !== null);
  const out: Category = {
    id,
    number: "00",
    titleAr: str(c.titleAr),
    titleEn: str(c.titleEn),
    taglineAr: str(c.taglineAr),
    image: str(c.image),
    imageAlt: str(c.imageAlt),
    products,
    kind,
  };
  if (c.note && typeof c.note === "object" && str(c.note.labelAr).trim()) {
    out.note = {
      labelAr: str(c.note.labelAr),
      labelEn: str(c.note.labelEn),
      price: num(c.note.price),
      descriptionAr: str(c.note.descriptionAr) || undefined,
    };
  }
  if (c.hidden === true) out.hidden = true;
  return out;
}

export function sanitizeContent(raw: unknown): MenuContent | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as any;
  if (!Array.isArray(r.categories)) return null;
  const D = DEFAULT_CONTENT;
  const b = r.brand ?? {};
  const t = r.texts ?? {};
  const h = r.hero ?? {};
  const ct = r.contact ?? {};
  const cs = r.cart ?? {};
  const x = r.xl ?? {};
  return {
    schema: 1,
    updatedAt: str(r.updatedAt) || undefined,
    brand: {
      nameEn: str(b.nameEn, D.brand.nameEn),
      nameAr: str(b.nameAr, D.brand.nameAr),
      since: str(b.since, D.brand.since),
      taglineAr: str(b.taglineAr, D.brand.taglineAr),
      taglineEn: str(b.taglineEn, D.brand.taglineEn),
    },
    texts: { heroEyebrow: str(t.heroEyebrow, D.texts.heroEyebrow), heroIntro: str(t.heroIntro, D.texts.heroIntro) },
    hero: { image: str(h.image, D.hero.image), imageAlt: str(h.imageAlt, D.hero.imageAlt) },
    contact: {
      phoneDisplay: str(ct.phoneDisplay, D.contact.phoneDisplay),
      phoneDial: str(ct.phoneDial, D.contact.phoneDial).replace(/[^\d+]/g, ""),
      whatsappNumber: str(ct.whatsappNumber, D.contact.whatsappNumber).replace(/\D/g, ""),
      numberOpensWhatsApp:
        typeof ct.numberOpensWhatsApp === "boolean" ? ct.numberOpensWhatsApp : D.contact.numberOpensWhatsApp,
      whatsappMessage: str(ct.whatsappMessage, D.contact.whatsappMessage),
    },
    cart: {
      currency: str(cs.currency, D.cart.currency),
      deliveryNote: str(cs.deliveryNote, D.cart.deliveryNote),
      maxQty: Math.max(1, num(cs.maxQty, D.cart.maxQty)),
    },
    categories: r.categories.map(cleanCategory).filter((c: Category | null): c is Category => c !== null),
    xl: {
      id: "pizza-xl",
      nameAr: str(x.nameAr, D.xl.nameAr),
      nameEn: str(x.nameEn, D.xl.nameEn),
      diameterCm: num(x.diameterCm, D.xl.diameterCm),
      price: num(x.price, D.xl.price),
      descriptionAr: str(x.descriptionAr, D.xl.descriptionAr),
      image: str(x.image, D.xl.image),
      imageAlt: str(x.imageAlt, D.xl.imageAlt),
      ...(x.hidden === true ? { hidden: true } : {}),
    },
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export const cloneContent = (c: MenuContent): MenuContent =>
  typeof structuredClone === "function" ? structuredClone(c) : JSON.parse(JSON.stringify(c));

/* ── derived view model ─────────────────────────────────────── */
export interface MenuItem extends Product {
  categoryId: string;
  categoryAr: string;
  /** paid add-on offered with the item (e.g. oat dough for sandwiches) */
  addon?: { labelAr: string; labelEn: string; price: number };
  /** extra detail shown in the cart / WhatsApp message (e.g. XL diameter) */
  detailAr?: string;
}

export interface NavItem {
  id: string;
  number: string;
  labelAr: string;
}

export interface SearchResult {
  id: string;
  sectionId: string;
  nameAr: string;
  nameEn: string;
  categoryAr: string;
  image?: string;
  priceText: string;
}

export interface OrderInfo {
  isWhatsApp: boolean;
  href: string;
  labelAr: string;
  ariaLabel: string;
}

export interface MenuModel {
  content: MenuContent;
  brand: MenuContent["brand"];
  texts: MenuContent["texts"];
  hero: MenuContent["hero"];
  /** visible categories (numbered, visible products only) */
  categories: Category[];
  xl: FeatureItem | null;
  xlNumber: string;
  navItems: NavItem[];
  items: MenuItem[];
  getItem: (id: string) => MenuItem | undefined;
  search: (query: string) => SearchResult[];
  contact: {
    phoneDisplay: string;
    phoneHref: string;
    whatsappHref: string;
    whatsappNumber: string;
    whatsappMessage: string;
    order: OrderInfo;
  };
  cart: MenuContent["cart"];
}

const pad = (n: number) => String(n).padStart(2, "0");

export function buildModel(content: MenuContent): MenuModel {
  const categories: Category[] = content.categories
    .filter((c) => !c.hidden)
    .map((c) => {
      const sized = c.kind === "sized";
      return {
        ...c,
        products: c.products
          .filter((p) => !p.hidden)
          .map((p) =>
            sized
              ? { ...p, price: undefined, prices: p.prices ?? { small: p.price ?? 0, medium: p.price ?? 0, large: p.price ?? 0 } }
              : { ...p, prices: undefined, price: p.price ?? p.prices?.medium ?? 0 }
          ),
      };
    })
    .filter((c) => c.products.length > 0)
    .map((c, i) => ({ ...c, number: pad(i + 1) }));

  const xl = content.xl.hidden ? null : content.xl;
  const xlNumber = pad(categories.length + 1);
  const navItems: NavItem[] = [
    ...categories.map((c) => ({ id: c.id, number: c.number, labelAr: c.titleAr })),
    ...(xl ? [{ id: "xl", number: xlNumber, labelAr: xl.nameAr }] : []),
  ];

  const items: MenuItem[] = [
    ...categories.flatMap((c) =>
      c.products.map((p) => ({
        ...p,
        categoryId: c.id,
        categoryAr: c.titleAr,
        addon: c.note ? { labelAr: c.note.labelAr, labelEn: c.note.labelEn, price: c.note.price } : undefined,
      }))
    ),
    ...(xl
      ? [
          {
            id: xl.id,
            nameAr: xl.nameAr,
            nameEn: xl.nameEn,
            price: xl.price,
            descriptionAr: xl.descriptionAr,
            image: xl.image,
            imageAlt: xl.imageAlt,
            categoryId: "xl",
            categoryAr: xl.nameAr,
            detailAr: `قطر ${xl.diameterCm} سم`,
          },
        ]
      : []),
  ];
  const index = new Map(items.map((i) => [i.id, i]));

  const search = (query: string): SearchResult[] => {
    const q = normalize(query);
    if (!q) return [];
    const found: { r: SearchResult; group: number; score: number; order: number }[] = [];
    const consider = (r: SearchResult, group: number, names: string, extra: string) => {
      const n = normalize(names);
      const score = n.startsWith(q) ? 3 : n.includes(q) ? 2 : normalize(extra).includes(q) ? 1 : 0;
      if (score) found.push({ r, group, score, order: found.length });
    };
    categories.forEach((cat, group) => {
      for (const p of cat.products) {
        consider(
          {
            id: p.id,
            sectionId: cat.id,
            nameAr: p.nameAr,
            nameEn: p.nameEn,
            categoryAr: cat.titleAr,
            image: p.image,
            priceText: p.prices ? `${formatPrice(p.prices.small)} — ${formatPrice(p.prices.large)}` : formatPrice(p.price ?? 0),
          },
          group,
          `${p.nameAr} ${p.nameEn}`,
          `${p.descriptionAr ?? ""} ${cat.titleAr} ${cat.titleEn}`
        );
      }
      if (cat.note) {
        consider(
          {
            id: `${cat.id}-note`,
            sectionId: cat.id,
            nameAr: cat.note.labelAr,
            nameEn: cat.note.labelEn,
            categoryAr: cat.titleAr,
            priceText: formatPrice(cat.note.price),
          },
          group,
          `${cat.note.labelAr} ${cat.note.labelEn}`,
          `${cat.note.descriptionAr ?? ""} ${cat.titleAr} ${cat.titleEn}`
        );
      }
    });
    if (xl) {
      consider(
        { id: xl.id, sectionId: "xl", nameAr: xl.nameAr, nameEn: xl.nameEn, categoryAr: xl.nameAr, image: xl.image, priceText: formatPrice(xl.price) },
        categories.length,
        `${xl.nameAr} ${xl.nameEn}`,
        `${xl.descriptionAr} ${xl.diameterCm} cm سم pizza`
      );
    }
    return found.sort((a, b) => a.group - b.group || b.score - a.score || a.order - b.order).map((f) => f.r);
  };

  const ct = content.contact;
  const phoneHref = `tel:${ct.phoneDial}`;
  const whatsappHref = ct.whatsappNumber
    ? `https://wa.me/${ct.whatsappNumber}` + (ct.whatsappMessage ? `?text=${encodeURIComponent(ct.whatsappMessage)}` : "")
    : "";
  const viaWhatsApp = ct.numberOpensWhatsApp && whatsappHref !== "";

  return {
    content,
    brand: content.brand,
    texts: content.texts,
    hero: content.hero,
    categories,
    xl,
    xlNumber,
    navItems,
    items,
    getItem: (id) => index.get(id),
    search,
    contact: {
      phoneDisplay: ct.phoneDisplay,
      phoneHref,
      whatsappHref,
      whatsappNumber: ct.whatsappNumber,
      whatsappMessage: ct.whatsappMessage,
      order: {
        isWhatsApp: viaWhatsApp,
        href: viaWhatsApp ? whatsappHref : phoneHref,
        labelAr: viaWhatsApp ? "اطلب عبر واتساب" : "اتصل للطلب",
        ariaLabel: viaWhatsApp ? `اطلب عبر واتساب على الرقم ${ct.phoneDisplay}` : `اتصل بنا على الرقم ${ct.phoneDisplay}`,
      },
    },
    cart: content.cart,
  };
}

/* ── provider ───────────────────────────────────────────────── */
function loadCache(): MenuContent | null {
  try {
    return sanitizeContent(JSON.parse(localStorage.getItem(PUBLISHED_CACHE_KEY) ?? "null"));
  } catch {
    return null;
  }
}

function saveCache(c: MenuContent) {
  try {
    localStorage.setItem(PUBLISHED_CACHE_KEY, JSON.stringify(c));
  } catch {
    /* storage full / private mode */
  }
}

interface ContentStore {
  model: MenuModel;
  published: MenuContent;
  /** after a successful publish */
  commitPublished: (c: MenuContent) => void;
  draft: MenuContent | null;
  setDraft: Dispatch<SetStateAction<MenuContent | null>>;
  refresh: () => Promise<MenuContent | null>;
  cloud: boolean;
}

const ContentContext = createContext<ContentStore | null>(null);

export function ContentProvider({ children }: { children: ReactNode }) {
  const cloud = isCloudConfigured();
  const [published, setPublished] = useState<MenuContent>(() => loadCache() ?? DEFAULT_CONTENT);
  const [draft, setDraft] = useState<MenuContent | null>(null);

  /** fetch the latest published menu (cloud mode); returns it so callers don't wait for a re-render */
  const refresh = useCallback(async (): Promise<MenuContent | null> => {
    if (!cloud) return null;
    try {
      const clean = sanitizeContent(await fetchPublished());
      if (clean) {
        setPublished(clean);
        saveCache(clean);
      }
      return clean;
    } catch {
      return null; // offline / server down → keep the cached or default menu
    }
  }, [cloud]);

  // load on start, and again whenever a customer comes back to the tab
  useEffect(() => {
    refresh();
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(() => document.visibilityState === "visible" && refresh(), 120_000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, [refresh]);

  const commitPublished = useCallback((c: MenuContent) => {
    setPublished(c);
    saveCache(c);
  }, []);

  const content = draft ?? published;
  const model = useMemo(() => buildModel(content), [content]);
  const value = useMemo<ContentStore>(
    () => ({ model, published, commitPublished, draft, setDraft, refresh, cloud }),
    [model, published, commitPublished, draft, refresh, cloud]
  );
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

function useStore(): ContentStore {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useMenu must be used inside <ContentProvider>");
  return ctx;
}

/** The menu as the page should render it (published, or the admin's draft preview). */
export const useMenu = () => useStore().model;
/** Full store — admin panel only. */
export const useContentStore = useStore;
