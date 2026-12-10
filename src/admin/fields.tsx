import { useRef, useState, type ReactNode } from "react";
import { ImagePlus, Link2, Loader2, Trash2 } from "lucide-react";
import ProductImage from "../components/ProductImage";
import { formatPrice } from "../data/menu";
import { cn } from "../utils/cn";

export const INPUT =
  "w-full rounded-xl border border-champagne bg-white px-3.5 py-2.5 text-[16px] text-charcoal outline-none transition placeholder:text-charcoal/35 focus:border-brand focus:shadow-[0_0_0_3px_rgba(240,125,36,0.15)]";

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[13px] font-bold text-charcoal/80">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11.5px] leading-5 text-charcoal/50">{hint}</span>}
    </label>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  dir,
  inputMode,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  dir?: "ltr" | "rtl";
  inputMode?: "text" | "numeric" | "tel";
}) {
  return (
    <input
      type="text"
      value={value}
      dir={dir}
      inputMode={inputMode}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={cn(INPUT, dir === "ltr" && "text-left")}
    />
  );
}

export function TextArea({ value, onChange, placeholder, rows = 3 }: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <textarea
      value={value}
      rows={rows}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={cn(INPUT, "resize-y leading-7")}
    />
  );
}

/**
 * Numbers only, always shown as 250,000. Tapping selects the whole price so typing replaces it
 * (switching the display on focus used to break the selection and append digits).
 */
export function PriceInput({ value, onChange, placeholder }: { value: number | undefined; onChange: (n: number) => void; placeholder?: string }) {
  return (
    <input
      type="text"
      inputMode="numeric"
      dir="ltr"
      value={value ? formatPrice(value) : ""}
      placeholder={placeholder ?? "0"}
      onFocus={(e) => {
        const el = e.currentTarget;
        window.setTimeout(() => el.select(), 0);
      }}
      onChange={(e) => onChange(Math.min(999_999_999, Number(e.target.value.replace(/[^\d]/g, "")) || 0))}
      className={cn(INPUT, "font-latin text-left font-semibold tabular-nums", !value && "border-red-300")}
    />
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-champagne bg-white px-3.5 py-3 text-start transition hover:border-taupe"
    >
      <span>
        <span className="block text-[14px] font-bold text-charcoal">{label}</span>
        {hint && <span className="mt-0.5 block text-xs leading-5 text-charcoal/50">{hint}</span>}
      </span>
      <span className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", checked ? "bg-brand" : "bg-charcoal/20")}>
        <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "start-6" : "start-1")} />
      </span>
    </button>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl bg-cream p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-lg px-3.5 py-2 text-[13px] font-bold transition",
            value === o.value ? "bg-charcoal text-white shadow" : "text-charcoal/60 hover:text-charcoal"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SmallButton({
  children,
  onClick,
  tone = "default",
  disabled,
  label,
}: {
  children: ReactNode;
  onClick: () => void;
  tone?: "default" | "danger";
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border px-3 text-[13px] font-bold transition active:scale-95 disabled:pointer-events-none disabled:opacity-30",
        tone === "danger"
          ? "border-red-200 bg-white text-red-600 hover:bg-red-50"
          : "border-champagne bg-white text-charcoal/75 hover:border-taupe hover:text-charcoal"
      )}
    >
      {children}
    </button>
  );
}

/** Upload from the phone/computer (compressed automatically), paste a link, or remove. */
export function ImageInput({
  value,
  onChange,
  onUpload,
  label = "الصورة",
}: {
  value?: string;
  onChange: (v: string) => void;
  onUpload: (file: File) => Promise<string>;
  label?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showUrl, setShowUrl] = useState(false);

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await onUpload(file));
    } catch {
      setError("تعذّر رفع الصورة — تحقّق من الإنترنت أو جرّب صورة أخرى (JPG / PNG / WebP)");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div>
      <span className="mb-1.5 block text-[13px] font-bold text-charcoal/80">{label}</span>
      <div className="flex items-center gap-3">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-champagne bg-cream">
          <ProductImage src={value} alt="" className="h-full w-full object-cover [&_span]:text-lg" />
          {busy && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/75">
              <Loader2 className="h-5 w-5 animate-spin text-brand" />
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <SmallButton onClick={() => fileRef.current?.click()} disabled={busy}>
            <ImagePlus className="h-4 w-4" /> {value ? "تغيير الصورة" : "رفع صورة"}
          </SmallButton>
          <SmallButton onClick={() => setShowUrl((v) => !v)}>
            <Link2 className="h-4 w-4" /> رابط
          </SmallButton>
          {value && (
            <SmallButton onClick={() => onChange("")} tone="danger" label="إزالة الصورة">
              <Trash2 className="h-4 w-4" />
            </SmallButton>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} data-testid="image-file" />
      </div>
      {showUrl && (
        <input
          dir="ltr"
          value={value?.startsWith("data:") ? "" : (value ?? "")}
          onChange={(e) => onChange(e.target.value.trim())}
          placeholder="https://… رابط صورة"
          className={cn(INPUT, "mt-2 text-left text-[14px]")}
        />
      )}
      {error && <p className="mt-1.5 text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
}
