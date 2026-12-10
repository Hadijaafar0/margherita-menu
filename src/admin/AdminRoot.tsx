import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Loader2, Lock, Settings2, X } from "lucide-react";
import { ADMIN_EVENT } from "./adminEvents";
import AdminEditor, { DRAFT_KEY } from "./AdminEditor";
import { AuthError, isCloudConfigured, loadSession, saveSession, signIn, type AdminSession } from "../lib/backend";
import { cloneContent, sanitizeContent, useContentStore } from "../lib/content";
import type { MenuContent } from "../data/menu";
import { lockScroll, unlockScroll } from "../lib/scrollLock";
import { INPUT } from "./fields";
import { cn } from "../utils/cn";

function loadDraft(): { base: string | null; content: MenuContent } | null {
  try {
    const raw = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
    const content = sanitizeContent(raw?.content);
    return content ? { base: typeof raw.base === "string" ? raw.base : null, content } : null;
  } catch {
    return null;
  }
}

/**
 * Hidden admin entrance:
 *   • open the menu with  /#admin  at the end of the address, or
 *   • tap «Est. 2017» in the footer five times quickly.
 * Customers never see any of it.
 */
export default function AdminRoot() {
  const store = useContentStore();
  const [session, setSession] = useState<AdminSession | null>(() => loadSession());
  const [open, setOpen] = useState(false);
  const [staleDraft, setStaleDraft] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    const fromHash = () => {
      if (window.location.hash === "#admin") {
        window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
        setOpen(true);
      }
    };
    fromHash();
    const onOpen = () => setOpen(true);
    window.addEventListener("hashchange", fromHash);
    window.addEventListener(ADMIN_EVENT, onOpen);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      window.removeEventListener(ADMIN_EVENT, onOpen);
    };
  }, []);

  /* logged in → load the freshest published menu, then restore the auto-saved draft (or start a copy) */
  useEffect(() => {
    if (!session) {
      started.current = false;
      store.setDraft(null);
      return;
    }
    if (started.current) return;
    started.current = true;
    let cancelled = false;
    (async () => {
      const fresh = (await store.refresh()) ?? store.published;
      if (cancelled) return;
      const saved = loadDraft();
      if (saved) {
        store.setDraft(saved.content);
        setStaleDraft((saved.base ?? null) !== (fresh.updatedAt ?? null) && JSON.stringify(saved.content) !== JSON.stringify(fresh));
      } else {
        store.setDraft(cloneContent(fresh));
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  const unpublished = useMemo(
    () => !!store.draft && JSON.stringify(store.draft) !== JSON.stringify(store.published),
    [store.draft, store.published]
  );

  const updateSession = (s: AdminSession) => {
    saveSession(s);
    setSession(s);
  };
  const logout = () => {
    saveSession(null);
    setSession(null);
    setOpen(false);
  };

  return (
    <>
      {session && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          data-testid="admin-pill"
          className="fixed bottom-24 left-3 z-[80] flex items-center gap-2 rounded-full bg-charcoal px-4 py-2.5 text-[13px] font-bold text-white shadow-2xl shadow-charcoal/40 transition active:scale-95"
        >
          <Settings2 className="h-4 w-4 text-brand" />
          لوحة التحكم
          {unpublished && (
            <span className="flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[11px]">معاينة · غير منشور</span>
          )}
        </button>
      )}

      <AnimatePresence>
        {open &&
          (session && store.draft ? (
            <AdminEditor
              key="editor"
              session={session}
              setSession={updateSession}
              unpublished={unpublished}
              staleDraft={staleDraft}
              onDismissStale={() => setStaleDraft(false)}
              onClose={() => setOpen(false)}
              onLogout={logout}
            />
          ) : !session ? (
            <AdminLogin key="login" onSuccess={updateSession} onClose={() => setOpen(false)} />
          ) : null)}
      </AnimatePresence>
    </>
  );
}

/* ── password screen ──────────────────────────────────────── */
function AdminLogin({ onSuccess, onClose }: { onSuccess: (s: AdminSession) => void; onClose: () => void }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [lockedUntil, setLockedUntil] = useState(0);
  const attempts = useRef(0);
  const cloud = isCloudConfigured();

  useEffect(() => {
    lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      unlockScroll();
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password || busy) return;
    if (Date.now() < lockedUntil) {
      setError("محاولات كثيرة — انتظر قليلاً ثم حاول مجدداً");
      return;
    }
    setBusy(true);
    setError("");
    try {
      onSuccess(await signIn(password));
    } catch (err) {
      if (err instanceof AuthError) {
        attempts.current += 1;
        if (attempts.current >= 5) {
          attempts.current = 0;
          setLockedUntil(Date.now() + 30_000);
          setError("كلمة المرور غير صحيحة — تم الإيقاف 30 ثانية");
        } else setError("كلمة المرور غير صحيحة");
      } else setError("تعذّر الاتصال بالخادم — تحقّق من الإنترنت");
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-charcoal/70 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="دخول لوحة التحكم"
    >
      <motion.form
        onSubmit={submit}
        initial={{ y: 20, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        className="relative w-full max-w-sm rounded-[28px] bg-ivory p-7 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-4 end-4 flex h-9 w-9 items-center justify-center rounded-full text-charcoal/60 transition hover:bg-cream"
        >
          <X className="h-5 w-5" />
        </button>
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-charcoal text-brand">
          <Lock className="h-6 w-6" />
        </span>
        <h2 className="font-arabic mt-5 text-2xl font-extrabold text-charcoal">لوحة التحكم</h2>
        <p className="mt-1 text-sm text-charcoal/60">أدخل كلمة المرور لتعديل القائمة.</p>

        <div className="relative mt-5">
          <input
            type={show ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            autoComplete="current-password"
            placeholder="كلمة المرور"
            aria-label="كلمة المرور"
            dir="ltr"
            className={cn(INPUT, "h-12 pe-12 text-left")}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            className="absolute inset-y-0 end-1 flex w-10 items-center justify-center text-charcoal/50"
          >
            {show ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
          </button>
        </div>
        {error && (
          <p className="mt-2 text-sm font-semibold text-red-600" role="alert" data-testid="login-error">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy || !password}
          className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-bold text-white transition hover:bg-brand-dark disabled:opacity-50"
        >
          {busy && <Loader2 className="h-4.5 w-4.5 animate-spin" />}
          دخول
        </button>
        <p className="mt-4 text-center text-[11.5px] leading-5 text-charcoal/45">
          {cloud ? "متصل بالسحابة — التعديلات تظهر لكل الزبائن" : "الوضع المحلي — التعديلات على هذا الجهاز فقط"}
        </p>
      </motion.form>
    </motion.div>
  );
}
