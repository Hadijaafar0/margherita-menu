import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PIZZA_SIZES, type SizeKey } from "../data/menu";
import { useMenu, type MenuItem } from "./content";

/**
 * ─────────────────────────────────────────────────────────────
 *  Cart store
 *  Only ids, sizes and quantities are stored — names and prices are
 *  always read live from the menu, so admin edits apply instantly
 *  (even to carts saved on customers' phones).
 * ─────────────────────────────────────────────────────────────
 */

export interface CartLine {
  key: string;
  id: string;
  size?: SizeKey;
  addon?: boolean;
  qty: number;
}

export interface ResolvedLine extends CartLine {
  item: MenuItem;
  unitPrice: number;
  total: number;
  /** title in the cart, e.g. "بيتزا مارغريتا" */
  title: string;
  /** small details under the title (category · size · add-on) */
  details: string[];
  /** single-line label used in the WhatsApp message */
  messageTitle: string;
}

const STORAGE_KEY = "margherita-cart-v1";
const SIZE_LABEL = Object.fromEntries(PIZZA_SIZES.map((s) => [s.key, s.labelAr])) as Record<SizeKey, string>;
const clampQty = (n: number, max: number) => Math.min(max, Math.max(1, Math.floor(n) || 1));

export const makeLineKey = (id: string, size?: SizeKey, addon?: boolean) => `${id}|${size ?? ""}|${addon ? "addon" : ""}`;

/** Arabic number agreement: قطعة واحدة · قطعتان · 3–10 قطع · 11+ قطعة */
function arCount(n: number, forms: { one: string; two: string; few: string; many: string }): string {
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;
  if (n >= 3 && n <= 10) return `${n} ${forms.few}`;
  return `${n} ${forms.many}`;
}
export const piecesAr = (n: number) => arCount(n, { one: "قطعة واحدة", two: "قطعتان", few: "قطع", many: "قطعة" });
export const itemsAr = (n: number) => arCount(n, { one: "صنف واحد", two: "صنفان", few: "أصناف", many: "صنفاً" });

export function unitPriceOf(item: MenuItem, size?: SizeKey, addon?: boolean): number {
  const base = item.prices ? item.prices[size ?? "medium"] : (item.price ?? 0);
  return base + (addon && item.addon ? item.addon.price : 0);
}

export function itemTitle(item: MenuItem): string {
  return item.prices ? `بيتزا ${item.nameAr}` : item.nameAr;
}

function resolveLine(line: CartLine, getItem: (id: string) => MenuItem | undefined): ResolvedLine | null {
  const item = getItem(line.id);
  if (!item) return null; // removed or hidden by the admin
  const size = item.prices ? (line.size ?? "medium") : undefined;
  const addon = !!(line.addon && item.addon);
  const unit = unitPriceOf(item, size, addon);
  const title = itemTitle(item);
  const showCategory = !item.prices && item.categoryAr !== item.nameAr;
  const details = [
    showCategory ? item.categoryAr : "",
    size ? `حجم ${SIZE_LABEL[size]}` : "",
    item.detailAr ?? "",
    addon && item.addon ? `+ ${item.addon.labelAr}` : "",
  ].filter(Boolean);
  const messageTitle =
    title +
    (showCategory ? ` (${item.categoryAr})` : "") +
    (size ? ` — ${SIZE_LABEL[size]}` : "") +
    (item.detailAr ? ` (${item.detailAr})` : "") +
    (addon && item.addon ? ` + ${item.addon.labelAr}` : "");
  return { ...line, size, addon, item, unitPrice: unit, total: unit * line.qty, title, details, messageTitle };
}

/** Restore a saved cart (structure only — items are matched to the live menu when shown). */
function loadSaved(): { lines: CartLine[]; note: string } {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!raw || !Array.isArray(raw.lines)) return { lines: [], note: "" };
    const lines: CartLine[] = [];
    for (const l of raw.lines) {
      if (!l || typeof l.id !== "string") continue;
      const size = PIZZA_SIZES.some((s) => s.key === l.size) ? (l.size as SizeKey) : undefined;
      const addon = l.addon === true;
      const key = makeLineKey(l.id, size, addon);
      const qty = clampQty(Number(l.qty), 99);
      const existing = lines.find((x) => x.key === key);
      if (existing) existing.qty = clampQty(existing.qty + qty, 99);
      else lines.push({ key, id: l.id, size, addon, qty });
    }
    return { lines, note: typeof raw.note === "string" ? raw.note.slice(0, 500) : "" };
  } catch {
    return { lines: [], note: "" };
  }
}

interface CartContextValue {
  lines: ResolvedLine[];
  totalQty: number;
  totalPrice: number;
  note: string;
  setNote: (note: string) => void;
  add: (id: string, opts: { size?: SizeKey; addon?: boolean }, qty: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  /** total quantity of a product in the cart (all sizes / options) */
  qtyOf: (id: string) => number;
  sheet: { id: string; size?: SizeKey } | null;
  openProduct: (id: string, size?: SizeKey) => void;
  closeProduct: () => void;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toast: { id: number; label: string } | null;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { getItem, cart: settings } = useMenu();
  const maxQty = settings.maxQty;
  const [saved] = useState(loadSaved);
  const [lines, setLines] = useState<CartLine[]>(saved.lines);
  const [note, setNoteState] = useState(saved.note);
  const [sheet, setSheet] = useState<{ id: string; size?: SizeKey } | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<{ id: number; label: string } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, note }));
    } catch {
      /* private mode / storage full — the cart still works for this visit */
    }
  }, [lines, note]);

  const resolved = useMemo(
    () => lines.map((l) => resolveLine(l, getItem)).filter((l): l is ResolvedLine => l !== null),
    [lines, getItem]
  );
  const totalQty = useMemo(() => resolved.reduce((s, l) => s + l.qty, 0), [resolved]);
  const totalPrice = useMemo(() => resolved.reduce((s, l) => s + l.total, 0), [resolved]);

  const add = useCallback(
    (id: string, opts: { size?: SizeKey; addon?: boolean }, qty: number) => {
      const item = getItem(id);
      if (!item || qty < 1) return;
      const size = item.prices ? (opts.size ?? "medium") : undefined;
      const addon = !!(opts.addon && item.addon);
      const key = makeLineKey(id, size, addon);
      setLines((prev) => {
        const i = prev.findIndex((l) => l.key === key);
        if (i === -1) return [...prev, { key, id, size, addon, qty: clampQty(qty, maxQty) }];
        const next = [...prev];
        next[i] = { ...next[i], qty: clampQty(next[i].qty + qty, maxQty) };
        return next;
      });
      window.clearTimeout(toastTimer.current);
      setToast({ id: Date.now(), label: `${itemTitle(item)}${size ? ` (${SIZE_LABEL[size]})` : ""} ×${qty}` });
      toastTimer.current = window.setTimeout(() => setToast(null), 2400);
    },
    [getItem, maxQty]
  );

  const setQty = useCallback(
    (key: string, qty: number) => setLines((prev) => prev.map((l) => (l.key === key ? { ...l, qty: clampQty(qty, maxQty) } : l))),
    [maxQty]
  );
  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => {
    setLines([]);
    setNoteState("");
  }, []);
  const setNote = useCallback((value: string) => setNoteState(value.slice(0, 500)), []);
  const qtyOf = useCallback((id: string) => lines.reduce((s, l) => (l.id === id ? s + l.qty : s), 0), [lines]);

  const openProduct = useCallback((id: string, size?: SizeKey) => setSheet({ id, size }), []);
  const closeProduct = useCallback(() => setSheet(null), []);
  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines: resolved,
      totalQty,
      totalPrice,
      note,
      setNote,
      add,
      setQty,
      remove,
      clear,
      qtyOf,
      sheet,
      openProduct,
      closeProduct,
      cartOpen,
      openCart,
      closeCart,
      toast,
    }),
    [resolved, totalQty, totalPrice, note, setNote, add, setQty, remove, clear, qtyOf, sheet, openProduct, closeProduct, cartOpen, openCart, closeCart, toast]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
