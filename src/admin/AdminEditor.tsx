import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Cloud,
  Copy,
  Download,
  Eye,
  EyeOff,
  HardDrive,
  Loader2,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import ProductImage from "../components/ProductImage";
import { DEFAULT_CONTENT, PIZZA_SIZES, formatPrice, type Category, type MenuContent, type Product } from "../data/menu";
import { AuthError, publishContent, uploadImage, type AdminSession } from "../lib/backend";
import { cloneContent, sanitizeContent, useContentStore } from "../lib/content";
import { lockScroll, unlockScroll } from "../lib/scrollLock";
import { useBackToClose } from "../lib/useBackToClose";
import { Field, ImageInput, PriceInput, Segmented, SmallButton, TextArea, TextInput, Toggle } from "./fields";
import { cn } from "../utils/cn";

export const DRAFT_KEY = "margherita-admin-draft-v1";

type Tab = "menu" | "xl" | "texts" | "contact" | "backup";
type Update = (fn: (d: MenuContent) => void) => void;
type UploadFn = (file: File) => Promise<string>;

const TABS: { id: Tab; label: string }[] = [
  { id: "menu", label: "الأقسام والمنتجات" },
  { id: "xl", label: "بيتزا XL" },
  { id: "texts", label: "النصوص والصور" },
  { id: "contact", label: "الاتصال والطلب" },
  { id: "backup", label: "نسخ احتياطي" },
];

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2, 6)}`;

/** Things that must be fixed before publishing (hidden items are skipped). */
export function validateContent(c: MenuContent): string[] {
  const errors: string[] = [];
  c.categories.forEach((cat) => {
    if (cat.hidden) return;
    const name = cat.titleAr.trim() || "قسم بدون اسم";
    if (!cat.titleAr.trim()) errors.push("قسم بدون اسم عربي");
    cat.products.forEach((p) => {
      if (p.hidden) return;
      if (!p.nameAr.trim()) errors.push(`منتج بدون اسم في «${name}»`);
      const prices = cat.kind === "sized" ? [p.prices?.small, p.prices?.medium, p.prices?.large] : [p.price];
      if (prices.some((x) => !x || x <= 0)) errors.push(`سعر ناقص: «${p.nameAr || "منتج"}»`);
    });
    if (cat.note && (!cat.note.labelAr.trim() || !cat.note.price)) errors.push(`الإضافة في «${name}» تحتاج اسماً وسعراً`);
  });
  if (!c.xl.hidden && !c.xl.price) errors.push("سعر بيتزا XL ناقص");
  return errors;
}

function Banner({ tone, children }: { tone: "warn" | "ok" | "error"; children: ReactNode }) {
  const styles = {
    warn: "border-amber-200 bg-amber-50 text-amber-900",
    ok: "border-emerald-200 bg-emerald-50 text-emerald-800",
    error: "border-red-200 bg-red-50 text-red-700",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex items-start gap-2 rounded-xl border px-3 py-2 text-[12.5px] leading-6 font-semibold", styles)}>
      {children}
    </div>
  );
}

function Card({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return (
    <section className="rounded-2xl border border-champagne bg-white p-4 sm:p-5">
      <h3 className="font-arabic text-[15px] font-extrabold text-charcoal">{title}</h3>
      {hint && <p className="mt-1 text-xs leading-5 text-charcoal/50">{hint}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

/* ═════════════════════════════════════════════════════════════ */
export default function AdminEditor({
  session,
  setSession,
  unpublished,
  staleDraft,
  onDismissStale,
  onClose,
  onLogout,
}: {
  session: AdminSession;
  setSession: (s: AdminSession) => void;
  unpublished: boolean;
  staleDraft: boolean;
  onDismissStale: () => void;
  onClose: () => void;
  onLogout: () => void;
}) {
  const store = useContentStore();
  const draft = store.draft ?? store.published;
  const [tab, setTab] = useState<Tab>("menu");
  // kept here so the open section / product survive switching tabs
  const [openCat, setOpenCat] = useState<string | null>(null);
  const [openProduct, setOpenProduct] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState("");
  const [storageFull, setStorageFull] = useState(false);
  const [status, setStatus] = useState<{ kind: "idle" | "busy" | "ok" | "error"; msg?: string }>({ kind: "idle" });

  useBackToClose(true, onClose);
  useEffect(() => {
    lockScroll();
    return () => unlockScroll();
  }, []);

  const update: Update = useCallback(
    (fn) => {
      store.setDraft((prev) => {
        const next = cloneContent(prev ?? store.published);
        fn(next);
        return next;
      });
      setStatus((s) => (s.kind === "busy" ? s : { kind: "idle" }));
    },
    [store]
  );

  /* auto-save: every change is kept on this device until it's published */
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ base: store.published.updatedAt ?? null, content: draft }));
        setSavedAt(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
        setStorageFull(false);
      } catch {
        setStorageFull(true);
      }
    }, 450);
    return () => window.clearTimeout(t);
  }, [draft, store.published.updatedAt]);

  const publish = useCallback(async () => {
    const errors = validateContent(draft);
    if (errors.length) {
      setStatus({ kind: "error", msg: `أكمل قبل النشر: ${errors.slice(0, 3).join(" · ")}${errors.length > 3 ? ` (+${errors.length - 3})` : ""}` });
      return;
    }
    setStatus({ kind: "busy" });
    try {
      const stamped: MenuContent = { ...draft, updatedAt: new Date().toISOString() };
      const next = await publishContent(stamped, session);
      if (next !== session) setSession(next);
      store.commitPublished(stamped);
      store.setDraft(stamped);
      onDismissStale();
      setStatus({
        kind: "ok",
        msg: session.mode === "cloud" ? "تم النشر — التعديلات ظاهرة الآن لكل الزبائن" : "تم الحفظ — ظاهر على هذا الجهاز فقط (الوضع المحلي)",
      });
    } catch (e) {
      if (e instanceof AuthError) {
        setStatus({ kind: "error", msg: "انتهت الجلسة — سجّل الدخول من جديد، تعديلاتك محفوظة" });
        window.setTimeout(onLogout, 1800);
      } else setStatus({ kind: "error", msg: "تعذّر النشر — تحقّق من الإنترنت ثم أعد المحاولة (تعديلاتك محفوظة)" });
    }
  }, [draft, session, setSession, store, onDismissStale, onLogout]);

  // Ctrl / Cmd + S → publish
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        publish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [publish]);

  const upload: UploadFn = useCallback(
    async (file) => {
      const { url, session: next } = await uploadImage(file, session);
      if (next !== session) setSession(next);
      return url;
    },
    [session, setSession]
  );

  const replaceDraft = (c: MenuContent) => {
    store.setDraft(c);
    setStatus({ kind: "idle" });
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="لوحة التحكم"
      data-testid="admin-panel"
      className="fixed inset-0 z-[100] flex flex-col bg-ivory"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.3 }}
    >
      <header className="shrink-0 border-b border-champagne bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center gap-2 px-4 pt-3 pb-2 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="font-arabic text-lg font-extrabold text-charcoal">لوحة التحكم</p>
            <p className="truncate text-[11.5px] font-semibold text-taupe" data-testid="autosave-status">
              {unpublished ? `تغييرات غير منشورة · ${savedAt ? `حُفظت تلقائياً ${savedAt}` : "تُحفظ تلقائياً"}` : "كل التعديلات منشورة"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 items-center gap-1.5 rounded-full border border-champagne bg-white px-3 text-[13px] font-bold text-charcoal transition hover:border-taupe"
          >
            <Eye className="h-4 w-4" />
            <span className="hidden sm:inline">معاينة</span>
          </button>
          <button
            type="button"
            onClick={publish}
            disabled={status.kind === "busy"}
            data-testid="admin-publish"
            className={cn(
              "flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-bold text-white shadow-md transition active:scale-95 disabled:opacity-60",
              unpublished ? "bg-brand shadow-brand/25 hover:bg-brand-dark" : "bg-charcoal/80"
            )}
          >
            {status.kind === "busy" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            حفظ ونشر
          </button>
          <button
            type="button"
            onClick={onLogout}
            aria-label="تسجيل الخروج"
            title="تسجيل الخروج"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-champagne bg-white text-charcoal/70 transition hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        <div className="mx-auto max-w-4xl space-y-2 px-4 sm:px-6">
          {session.mode === "local" && (
            <Banner tone="warn">
              <HardDrive className="mt-1 h-4 w-4 shrink-0" />
              <span>
                الوضع المحلي: التعديلات تُحفظ على هذا الجهاز فقط ولن يراها الزبائن. لنشرها لكل الزبائن اربط Supabase مرة واحدة (الملف ADMIN-SETUP.md).
              </span>
            </Banner>
          )}
          {staleDraft && (
            <Banner tone="warn">
              <AlertTriangle className="mt-1 h-4 w-4 shrink-0" />
              <span className="flex-1">
                هذه مسودة محفوظة قديمة — نُشرت نسخة أحدث بعدها.{" "}
                <button
                  type="button"
                  className="underline"
                  onClick={() => {
                    replaceDraft(cloneContent(store.published));
                    onDismissStale();
                  }}
                >
                  استخدم النسخة المنشورة
                </button>
              </span>
            </Banner>
          )}
          {storageFull && (
            <Banner tone="error">
              <AlertTriangle className="mt-1 h-4 w-4 shrink-0" /> مساحة الحفظ على الجهاز ممتلئة — انشر التعديلات الآن أو استخدم صوراً أقل.
            </Banner>
          )}
          {status.kind === "ok" && (
            <Banner tone="ok">
              <Check className="mt-1 h-4 w-4 shrink-0" /> <span data-testid="publish-ok">{status.msg}</span>
            </Banner>
          )}
          {status.kind === "error" && (
            <Banner tone="error">
              <AlertTriangle className="mt-1 h-4 w-4 shrink-0" /> <span data-testid="publish-error">{status.msg}</span>
            </Banner>
          )}
        </div>

        <nav className="no-scrollbar mx-auto flex max-w-4xl gap-1 overflow-x-auto px-3 pt-1 sm:px-5" aria-label="أقسام لوحة التحكم">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              data-tab={t.id}
              className={cn(
                "relative shrink-0 px-3 py-3 text-[14px] font-bold whitespace-nowrap transition-colors",
                tab === t.id ? "text-charcoal" : "text-charcoal/45 hover:text-charcoal"
              )}
            >
              {t.label}
              {tab === t.id && <span className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-full bg-brand" />}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto max-w-4xl space-y-4 px-4 py-5 pb-28 sm:px-6">
          {tab === "menu" && (
            <MenuTab
              draft={draft}
              update={update}
              upload={upload}
              openCat={openCat}
              setOpenCat={setOpenCat}
              openProduct={openProduct}
              setOpenProduct={setOpenProduct}
            />
          )}
          {tab === "xl" && <XLTab draft={draft} update={update} upload={upload} />}
          {tab === "texts" && <TextsTab draft={draft} update={update} upload={upload} />}
          {tab === "contact" && <ContactTab draft={draft} update={update} />}
          {tab === "backup" && (
            <BackupTab draft={draft} published={store.published} cloud={session.mode === "cloud"} onReplace={replaceDraft} />
          )}
        </div>
      </main>
    </motion.div>
  );
}

/* ── الأقسام والمنتجات ─────────────────────────────────────── */
function MenuTab({
  draft,
  update,
  upload,
  openCat,
  setOpenCat,
  openProduct,
  setOpenProduct,
}: {
  draft: MenuContent;
  update: Update;
  upload: UploadFn;
  openCat: string | null;
  setOpenCat: (id: string | null) => void;
  openProduct: string | null;
  setOpenProduct: (id: string | null) => void;
}) {

  const addCategory = () => {
    const id = newId("cat");
    update((d) => {
      d.categories.push({ id, number: "00", titleAr: "قسم جديد", titleEn: "New Section", taglineAr: "", image: "", imageAlt: "", products: [], kind: "standard" });
    });
    setOpenCat(id);
  };

  return (
    <>
      <p className="text-[13px] leading-6 text-charcoal/60">
        اضغط على أي قسم لتعديله. القسم أو المنتج المخفي <EyeOff className="inline h-3.5 w-3.5" /> لا يظهر للزبائن. لا يظهر القسم للزبائن قبل أن يحتوي منتجاً واحداً على الأقل.
      </p>
      {draft.categories.map((c, i) => (
        <CategoryCard
          key={c.id}
          cat={c}
          index={i}
          total={draft.categories.length}
          open={openCat === c.id}
          onToggle={() => setOpenCat(openCat === c.id ? null : c.id)}
          update={update}
          upload={upload}
          openProduct={openProduct}
          setOpenProduct={setOpenProduct}
        />
      ))}
      <button
        type="button"
        onClick={addCategory}
        data-testid="add-category"
        className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-taupe/50 text-[15px] font-bold text-taupe transition hover:border-brand hover:text-brand-dark"
      >
        <Plus className="h-5 w-5" /> إضافة قسم جديد (مثلاً: جريش)
      </button>
    </>
  );
}

function CategoryCard({
  cat,
  index,
  total,
  open,
  onToggle,
  update,
  upload,
  openProduct,
  setOpenProduct,
}: {
  cat: Category;
  index: number;
  total: number;
  open: boolean;
  onToggle: () => void;
  update: Update;
  upload: UploadFn;
  openProduct: string | null;
  setOpenProduct: (id: string | null) => void;
}) {
  const set = (fn: (c: Category) => void) =>
    update((d) => {
      const c = d.categories.find((x) => x.id === cat.id);
      if (c) fn(c);
    });
  const move = (dir: -1 | 1) =>
    update((d) => {
      const i = d.categories.findIndex((x) => x.id === cat.id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= d.categories.length) return;
      [d.categories[i], d.categories[j]] = [d.categories[j], d.categories[i]];
    });
  const remove = () => {
    if (!window.confirm(`حذف قسم «${cat.titleAr || "بدون اسم"}» مع كل منتجاته؟`)) return;
    update((d) => {
      d.categories = d.categories.filter((x) => x.id !== cat.id);
    });
  };
  const addProduct = () => {
    const id = newId(cat.id);
    set((c) =>
      c.products.push(
        c.kind === "sized"
          ? { id, nameAr: "منتج جديد", nameEn: "", prices: { small: 0, medium: 0, large: 0 } }
          : { id, nameAr: "منتج جديد", nameEn: "", price: 0 }
      )
    );
    setOpenProduct(id);
  };
  const setKind = (kind: "standard" | "sized") =>
    set((c) => {
      c.kind = kind;
      c.products.forEach((p) => {
        if (kind === "sized" && !p.prices) p.prices = { small: p.price ?? 0, medium: p.price ?? 0, large: p.price ?? 0 };
        if (kind === "standard" && !p.price) p.price = p.prices?.medium ?? 0;
      });
    });

  return (
    <section
      data-category={cat.id}
      className={cn("overflow-hidden rounded-2xl border bg-white", cat.hidden ? "border-dashed border-charcoal/25" : "border-champagne")}
    >
      <div className="flex items-center gap-2 px-2.5 py-2.5 sm:px-3">
        <div className="flex flex-col">
          <button type="button" onClick={() => move(-1)} disabled={index === 0} aria-label="تحريك للأعلى" className="flex h-6 w-7 items-center justify-center rounded text-charcoal/50 hover:bg-cream disabled:opacity-20">
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => move(1)} disabled={index === total - 1} aria-label="تحريك للأسفل" className="flex h-6 w-7 items-center justify-center rounded text-charcoal/50 hover:bg-cream disabled:opacity-20">
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
        <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-3 text-start" aria-expanded={open}>
          <ProductImage src={cat.image} alt="" className="h-11 w-11 shrink-0 rounded-lg bg-cream object-cover [&_span]:text-sm" />
          <span className="min-w-0">
            <span className={cn("font-arabic block truncate text-[15px] font-bold", cat.hidden ? "text-charcoal/45" : "text-charcoal")}>
              {cat.titleAr || "قسم بدون اسم"}
            </span>
            <span className="block text-xs text-charcoal/50">
              {cat.products.length} منتج · {cat.kind === "sized" ? "3 أحجام" : "سعر واحد"}
              {cat.hidden ? " · مخفي" : ""}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() =>
            set((c) => {
              if (c.hidden) delete c.hidden;
              else c.hidden = true;
            })
          }
          aria-label={cat.hidden ? "إظهار القسم" : "إخفاء القسم"}
          title={cat.hidden ? "إظهار القسم" : "إخفاء القسم"}
          className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal/50 hover:bg-cream"
        >
          {cat.hidden ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
        </button>
        <ChevronDown className={cn("h-5 w-5 shrink-0 text-charcoal/40 transition-transform", open && "rotate-180")} />
      </div>

      {open && (
        <div className="space-y-4 border-t border-champagne/70 bg-ivory/60 px-3 py-4 sm:px-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="اسم القسم (عربي)">
              <TextInput value={cat.titleAr} onChange={(v) => set((c) => void (c.titleAr = v))} />
            </Field>
            <Field label="اسم القسم (إنجليزي)">
              <TextInput dir="ltr" value={cat.titleEn} onChange={(v) => set((c) => void (c.titleEn = v))} />
            </Field>
          </div>
          <Field label="وصف تحت عنوان القسم">
            <TextArea rows={2} value={cat.taglineAr} onChange={(v) => set((c) => void (c.taglineAr = v))} />
          </Field>
          <ImageInput label="صورة القسم (تظهر على الكمبيوتر بجانب العنوان)" value={cat.image} onChange={(v) => set((c) => void (c.image = v))} onUpload={upload} />
          <div>
            <span className="mb-1.5 block text-[13px] font-bold text-charcoal/80">نوع الأسعار</span>
            <Segmented
              value={cat.kind ?? "standard"}
              onChange={setKind}
              options={[
                { value: "standard", label: "سعر واحد" },
                { value: "sized", label: "3 أحجام (صغير / وسط / كبير)" },
              ]}
            />
          </div>
          <Toggle
            checked={!!cat.note}
            onChange={(on) =>
              set((c) => {
                if (on) c.note = { labelAr: "", labelEn: "", price: 0, descriptionAr: "" };
                else delete c.note;
              })
            }
            label="إضافة اختيارية مدفوعة"
            hint="مثل «عجينة شوفان +50,000» — يختارها الزبون عند الطلب"
          />
          {cat.note && (
            <div className="grid gap-3 rounded-xl border border-champagne bg-white p-3 sm:grid-cols-3">
              <Field label="اسم الإضافة">
                <TextInput value={cat.note.labelAr} onChange={(v) => set((c) => c.note && (c.note.labelAr = v))} />
              </Field>
              <Field label="السعر الإضافي">
                <PriceInput value={cat.note.price} onChange={(n) => set((c) => c.note && (c.note.price = n))} />
              </Field>
              <Field label="وصف قصير">
                <TextInput value={cat.note.descriptionAr ?? ""} onChange={(v) => set((c) => c.note && (c.note.descriptionAr = v))} />
              </Field>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-[13px] font-bold text-charcoal/80">المنتجات</p>
            {cat.products.map((p, pi) => (
              <ProductEditor
                key={p.id}
                cat={cat}
                product={p}
                index={pi}
                total={cat.products.length}
                open={openProduct === p.id}
                onToggle={() => setOpenProduct(openProduct === p.id ? null : p.id)}
                update={update}
                upload={upload}
              />
            ))}
            <button
              type="button"
              onClick={addProduct}
              data-testid="add-product"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-champagne text-[14px] font-bold text-charcoal/60 transition hover:border-brand hover:text-brand-dark"
            >
              <Plus className="h-4.5 w-4.5" /> إضافة منتج
            </button>
          </div>

          <div className="flex justify-end border-t border-champagne/70 pt-3">
            <SmallButton onClick={remove} tone="danger">
              <Trash2 className="h-4 w-4" /> حذف القسم
            </SmallButton>
          </div>
        </div>
      )}
    </section>
  );
}

function ProductEditor({
  cat,
  product: p,
  index,
  total,
  open,
  onToggle,
  update,
  upload,
}: {
  cat: Category;
  product: Product;
  index: number;
  total: number;
  open: boolean;
  onToggle: () => void;
  update: Update;
  upload: UploadFn;
}) {
  const withCat = (fn: (c: Category) => void) =>
    update((d) => {
      const c = d.categories.find((x) => x.id === cat.id);
      if (c) fn(c);
    });
  const set = (fn: (x: Product) => void) =>
    withCat((c) => {
      const prod = c.products.find((x) => x.id === p.id);
      if (prod) fn(prod);
    });
  const move = (dir: -1 | 1) =>
    withCat((c) => {
      const i = c.products.findIndex((x) => x.id === p.id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= c.products.length) return;
      [c.products[i], c.products[j]] = [c.products[j], c.products[i]];
    });
  const duplicate = () =>
    withCat((c) => {
      const i = c.products.findIndex((x) => x.id === p.id);
      c.products.splice(i + 1, 0, { ...JSON.parse(JSON.stringify(p)), id: newId(cat.id), nameAr: `${p.nameAr} (نسخة)` });
    });
  const remove = () => {
    if (!window.confirm(`حذف «${p.nameAr || "منتج"}»؟`)) return;
    withCat((c) => {
      c.products = c.products.filter((x) => x.id !== p.id);
    });
  };

  const sized = cat.kind === "sized";
  const priceText = sized
    ? `${formatPrice(p.prices?.small ?? 0)} — ${formatPrice(p.prices?.large ?? 0)}`
    : formatPrice(p.price ?? 0);

  return (
    <div data-product={p.id} className={cn("rounded-xl border bg-white", p.hidden ? "border-dashed border-charcoal/25" : "border-champagne/80")}>
      <div className="flex items-center gap-2 p-2">
        <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-3 text-start" aria-expanded={open}>
          <ProductImage src={p.image} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-cream object-cover [&_span]:text-base" />
          <span className="min-w-0 flex-1">
            <span className={cn("block truncate text-[14px] font-bold", p.hidden ? "text-charcoal/45" : "text-charcoal")}>{p.nameAr || "بدون اسم"}</span>
            <span className="font-latin block text-xs font-semibold text-brand-dark" dir="ltr">
              {priceText}
            </span>
          </span>
          {p.hidden && <span className="shrink-0 rounded-full bg-charcoal/10 px-2 py-0.5 text-[11px] font-bold text-charcoal/60">مخفي</span>}
        </button>
        <button
          type="button"
          onClick={() =>
            set((x) => {
              if (x.hidden) delete x.hidden;
              else x.hidden = true;
            })
          }
          aria-label={p.hidden ? "إظهار المنتج" : "إخفاء المنتج (غير متوفر)"}
          title={p.hidden ? "إظهار المنتج" : "إخفاء المنتج (غير متوفر)"}
          className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal/50 hover:bg-cream"
        >
          {p.hidden ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
        </button>
        <ChevronDown className={cn("h-4.5 w-4.5 shrink-0 text-charcoal/40 transition-transform", open && "rotate-180")} />
      </div>

      {open && (
        <div className="space-y-3 border-t border-champagne/70 px-3 py-3">
          <ImageInput label="صورة المنتج" value={p.image} onChange={(v) => set((x) => void (x.image = v))} onUpload={upload} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="الاسم (عربي)">
              <TextInput value={p.nameAr} onChange={(v) => set((x) => void (x.nameAr = v))} />
            </Field>
            <Field label="الاسم (إنجليزي — يساعد في البحث)">
              <TextInput dir="ltr" value={p.nameEn} onChange={(v) => set((x) => void (x.nameEn = v))} />
            </Field>
          </div>
          {sized ? (
            <div className="grid grid-cols-3 gap-2">
              {PIZZA_SIZES.map((s) => (
                <Field key={s.key} label={`سعر ${s.labelAr}`}>
                  <PriceInput
                    value={p.prices?.[s.key]}
                    onChange={(n) =>
                      set((x) => {
                        x.prices = { ...(x.prices ?? { small: 0, medium: 0, large: 0 }), [s.key]: n };
                      })
                    }
                  />
                </Field>
              ))}
            </div>
          ) : (
            <Field label="السعر">
              <PriceInput value={p.price} onChange={(n) => set((x) => void (x.price = n))} />
            </Field>
          )}
          <Field label="الوصف تحت الاسم (اتركه فارغاً لإخفائه)">
            <TextArea rows={2} value={p.descriptionAr ?? ""} onChange={(v) => set((x) => void (x.descriptionAr = v))} />
          </Field>
          <Field label="شارة صغيرة على الصورة (اختياري)">
            <div className="flex flex-wrap items-center gap-2">
              {["", "الأكثر طلباً", "جديد"].map((t) => (
                <button
                  key={t || "none"}
                  type="button"
                  onClick={() => set((x) => void (x.tag = t || undefined))}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-[12.5px] font-bold transition",
                    (p.tag ?? "") === t ? "border-charcoal bg-charcoal text-white" : "border-champagne bg-white text-charcoal/60"
                  )}
                >
                  {t || "بدون"}
                </button>
              ))}
              <input
                value={p.tag ?? ""}
                onChange={(e) => set((x) => void (x.tag = e.target.value || undefined))}
                placeholder="أو اكتب شارة…"
                className="h-9 w-36 rounded-full border border-champagne bg-white px-3 text-[13px] outline-none focus:border-brand"
              />
            </div>
          </Field>
          <div className="flex flex-wrap gap-2 border-t border-champagne/70 pt-3">
            <SmallButton onClick={() => move(-1)} disabled={index === 0} label="تحريك للأعلى">
              <ArrowUp className="h-4 w-4" />
            </SmallButton>
            <SmallButton onClick={() => move(1)} disabled={index === total - 1} label="تحريك للأسفل">
              <ArrowDown className="h-4 w-4" />
            </SmallButton>
            <SmallButton onClick={duplicate}>
              <Copy className="h-4 w-4" /> نسخ
            </SmallButton>
            <span className="flex-1" />
            <SmallButton onClick={remove} tone="danger">
              <Trash2 className="h-4 w-4" /> حذف
            </SmallButton>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── بيتزا XL ──────────────────────────────────────────────── */
function XLTab({ draft, update, upload }: { draft: MenuContent; update: Update; upload: UploadFn }) {
  const xl = draft.xl;
  return (
    <Card title="قسم بيتزا XL" hint="القسم الداكن المميّز في آخر القائمة.">
      <Toggle
        checked={!xl.hidden}
        onChange={(on) =>
          update((d) => {
            if (on) delete d.xl.hidden;
            else d.xl.hidden = true;
          })
        }
        label="إظهار قسم XL للزبائن"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="الاسم (عربي)">
          <TextInput value={xl.nameAr} onChange={(v) => update((d) => void (d.xl.nameAr = v))} />
        </Field>
        <Field label="الاسم (إنجليزي)">
          <TextInput dir="ltr" value={xl.nameEn} onChange={(v) => update((d) => void (d.xl.nameEn = v))} />
        </Field>
        <Field label="السعر">
          <PriceInput value={xl.price} onChange={(n) => update((d) => void (d.xl.price = n))} />
        </Field>
        <Field label="القطر (سم)">
          <PriceInput value={xl.diameterCm} onChange={(n) => update((d) => void (d.xl.diameterCm = n))} />
        </Field>
      </div>
      <Field label="الوصف">
        <TextArea value={xl.descriptionAr} onChange={(v) => update((d) => void (d.xl.descriptionAr = v))} />
      </Field>
      <ImageInput label="صورة XL" value={xl.image} onChange={(v) => update((d) => void (d.xl.image = v))} onUpload={upload} />
    </Card>
  );
}

/* ── النصوص والصور ─────────────────────────────────────────── */
function TextsTab({ draft, update, upload }: { draft: MenuContent; update: Update; upload: UploadFn }) {
  return (
    <>
      <Card title="الاسم والشعار">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="الاسم بالعربي">
            <TextInput value={draft.brand.nameAr} onChange={(v) => update((d) => void (d.brand.nameAr = v))} />
          </Field>
          <Field label="الاسم بالإنجليزي">
            <TextInput dir="ltr" value={draft.brand.nameEn} onChange={(v) => update((d) => void (d.brand.nameEn = v))} />
          </Field>
          <Field label="العبارة تحت الاسم (عربي)">
            <TextInput value={draft.brand.taglineAr} onChange={(v) => update((d) => void (d.brand.taglineAr = v))} />
          </Field>
          <Field label="العبارة (إنجليزي — أسفل الصفحة)">
            <TextInput dir="ltr" value={draft.brand.taglineEn} onChange={(v) => update((d) => void (d.brand.taglineEn = v))} />
          </Field>
          <Field label="سنة التأسيس">
            <TextInput dir="ltr" inputMode="numeric" value={draft.brand.since} onChange={(v) => update((d) => void (d.brand.since = v))} />
          </Field>
        </div>
      </Card>
      <Card title="الواجهة الأولى">
        <Field label="السطر الصغير فوق الاسم">
          <TextInput dir="ltr" value={draft.texts.heroEyebrow} onChange={(v) => update((d) => void (d.texts.heroEyebrow = v))} />
        </Field>
        <Field label="الفقرة التعريفية">
          <TextArea rows={3} value={draft.texts.heroIntro} onChange={(v) => update((d) => void (d.texts.heroIntro = v))} />
        </Field>
        <ImageInput label="صورة الواجهة" value={draft.hero.image} onChange={(v) => update((d) => void (d.hero.image = v))} onUpload={upload} />
        <Field label="وصف الصورة (لقارئات الشاشة)">
          <TextInput value={draft.hero.imageAlt} onChange={(v) => update((d) => void (d.hero.imageAlt = v))} />
        </Field>
      </Card>
    </>
  );
}

/* ── الاتصال والطلب ────────────────────────────────────────── */
function ContactTab({ draft, update }: { draft: MenuContent; update: Update }) {
  const c = draft.contact;
  return (
    <>
      <Card title="الهاتف وواتساب">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="الرقم كما يظهر على الموقع">
            <TextInput dir="ltr" inputMode="tel" value={c.phoneDisplay} onChange={(v) => update((d) => void (d.contact.phoneDisplay = v))} />
          </Field>
          <Field label="رقم الاتصال المباشر">
            <TextInput dir="ltr" inputMode="tel" value={c.phoneDial} onChange={(v) => update((d) => void (d.contact.phoneDial = v.replace(/[^\d+]/g, "")))} />
          </Field>
          <Field label="رقم واتساب (دولي)" hint="961 + الرقم بدون الصفر — مثال: 9613035766. اتركه فارغاً لإلغاء واتساب.">
            <TextInput dir="ltr" inputMode="numeric" value={c.whatsappNumber} onChange={(v) => update((d) => void (d.contact.whatsappNumber = v.replace(/\D/g, "")))} />
          </Field>
          <Field label="الرسالة الجاهزة في واتساب">
            <TextInput value={c.whatsappMessage} onChange={(v) => update((d) => void (d.contact.whatsappMessage = v))} />
          </Field>
        </div>
        <Toggle
          checked={c.numberOpensWhatsApp}
          onChange={(on) => update((d) => void (d.contact.numberOpensWhatsApp = on))}
          label="الضغط على الرقم يفتح واتساب"
          hint="عند الإيقاف: الضغط على الرقم يتصل هاتفياً"
        />
      </Card>
      <Card title="سلة الطلب">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="العملة">
            <TextInput value={draft.cart.currency} onChange={(v) => update((d) => void (d.cart.currency = v))} />
          </Field>
          <Field label="أقصى كمية للصنف">
            <PriceInput value={draft.cart.maxQty} onChange={(n) => update((d) => void (d.cart.maxQty = Math.max(1, n)))} />
          </Field>
        </div>
        <Field label="الملاحظة تحت مجموع الطلب">
          <TextInput value={draft.cart.deliveryNote} onChange={(v) => update((d) => void (d.cart.deliveryNote = v))} />
        </Field>
      </Card>
    </>
  );
}

/* ── نسخ احتياطي ───────────────────────────────────────────── */
function BackupTab({
  draft,
  published,
  cloud,
  onReplace,
}: {
  draft: MenuContent;
  published: MenuContent;
  cloud: boolean;
  onReplace: (c: MenuContent) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `margherita-menu-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const importJson = async (file?: File) => {
    if (!file) return;
    try {
      const clean = sanitizeContent(JSON.parse(await file.text()));
      if (!clean) throw new Error("invalid");
      if (window.confirm("استبدال المسودة الحالية بالنسخة من الملف؟ (لن تظهر للزبائن قبل «حفظ ونشر»)")) {
        onReplace(clean);
        setMsg("تم استيراد النسخة — راجعها ثم اضغط «حفظ ونشر».");
      }
    } catch {
      setMsg("الملف غير صالح.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <>
      <Card title="حالة النشر">
        <p className="flex items-start gap-2 text-[13px] leading-6 text-charcoal/70">
          {cloud ? <Cloud className="mt-1 h-4 w-4 shrink-0 text-emerald-600" /> : <HardDrive className="mt-1 h-4 w-4 shrink-0 text-amber-600" />}
          {cloud
            ? "متصل بالسحابة (Supabase): كل «حفظ ونشر» يظهر فوراً لكل الزبائن."
            : "الوضع المحلي: لربط النشر بكل الزبائن اتبع خطوات الملف ADMIN-SETUP.md (مرة واحدة، حوالي 10 دقائق)."}
        </p>
        {published.updatedAt && (
          <p className="font-latin text-xs text-charcoal/45" dir="ltr">
            Last published: {new Date(published.updatedAt).toLocaleString("en-GB")}
          </p>
        )}
      </Card>
      <Card title="نسخة احتياطية" hint="احتفظ بنسخة من القائمة على جهازك قبل التعديلات الكبيرة.">
        <div className="flex flex-wrap gap-2">
          <SmallButton onClick={exportJson}>
            <Download className="h-4 w-4" /> تنزيل نسخة (JSON)
          </SmallButton>
          <SmallButton onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" /> استيراد نسخة
          </SmallButton>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => importJson(e.target.files?.[0])} />
        </div>
        {msg && <p className="text-[13px] font-semibold text-taupe">{msg}</p>}
      </Card>
      <Card title="تراجع">
        <div className="flex flex-wrap gap-2">
          <SmallButton
            onClick={() => {
              if (window.confirm("تجاهل كل التغييرات غير المنشورة والرجوع إلى النسخة المنشورة؟")) {
                onReplace(cloneContent(published));
                setMsg("تمت العودة إلى النسخة المنشورة.");
              }
            }}
          >
            <RotateCcw className="h-4 w-4" /> تجاهل التغييرات غير المنشورة
          </SmallButton>
          <SmallButton
            tone="danger"
            onClick={() => {
              if (window.confirm("إرجاع القائمة الأصلية (من ملف الموقع)؟ ستحتاج «حفظ ونشر» لتطبيقها.")) {
                onReplace(cloneContent(DEFAULT_CONTENT));
                setMsg("تم تحميل القائمة الأصلية في المسودة.");
              }
            }}
          >
            <RotateCcw className="h-4 w-4" /> استعادة القائمة الأصلية
          </SmallButton>
        </div>
      </Card>
    </>
  );
}
