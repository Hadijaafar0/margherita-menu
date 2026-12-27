import React, { useMemo, useState } from "react";

type SizeKey = "small" | "medium" | "large";

export interface PizzaItem {
  id: string;
  nameAr: string;
  prices: Record<SizeKey, number>;
}

const DEFAULT_PIZZAS: PizzaItem[] = [
  { id: "mortadella", nameAr: "مرتديلا", prices: { small: 400000, medium: 700000, large: 900000 } },
  { id: "turkey", nameAr: "حبش", prices: { small: 400000, medium: 700000, large: 900000 } },
  { id: "sujuk", nameAr: "سجق", prices: { small: 450000, medium: 750000, large: 950000 } },
  { id: "pepperoni", nameAr: "بيبروني", prices: { small: 450000, medium: 750000, large: 950000 } },
  { id: "fajita", nameAr: "فاهيتا", prices: { small: 450000, medium: 750000, large: 950000 } },
  { id: "margherita", nameAr: "مارغريتا", prices: { small: 400000, medium: 700000, large: 900000 } },
  { id: "veg", nameAr: "خضار", prices: { small: 400000, medium: 700000, large: 900000 } },
  { id: "pesto", nameAr: "تشيكن بيستو", prices: { small: 500000, medium: 800000, large: 1000000 } },
];

export default function HalfHalfPizza({ pizzas = DEFAULT_PIZZAS }: { pizzas?: PizzaItem[] }) {
  const [size, setSize] = useState<SizeKey>("medium");
  const [leftId, setLeftId] = useState(pizzas[0]?.id || "mortadella");
  const [rightId, setRightId] = useState(pizzas[2]?.id || pizzas[1]?.id || "sujuk");

  const left = useMemo(() => pizzas.find((p) => p.id === leftId) || pizzas[0], [pizzas, leftId]);
  const right = useMemo(() => pizzas.find((p) => p.id === rightId) || pizzas[0], [pizzas, rightId]);
  const total = Math.max(left?.prices?.[size] || 0, right?.prices?.[size] || 0);

  const orderText = encodeURIComponent(
    `طلب بيتزا نص ونص (${size.toUpperCase()}): نص ${left?.nameAr} + نص ${right?.nameAr} — السعر: ${total.toLocaleString()}`
  );

  return (
    <div dir="rtl" style={{ border: "1px solid #333", borderRadius: 16, padding: 16, margin: "20px 0", background: "#141414", color: "#fff" }}>
      <h3 style={{ marginTop: 0 }}>بيتزا نص ونص (Half &amp; Half)</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        {(["small", "medium", "large"] as SizeKey[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSize(s)}
            style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #666", background: size === s ? "#e11d48" : "#222", color: "#fff" }}
          >
            {s === "small" ? "صغير S" : s === "medium" ? "وسط M" : "كبير L"}
          </button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
        <select value={left?.id} onChange={(e) => setLeftId(e.target.value)} style={{ padding: 8, borderRadius: 8, color: "#000" }}>
          {pizzas.map((p) => <option key={p.id} value={p.id}>نصف أول: {p.nameAr}</option>)}
        </select>
        <select value={right?.id} onChange={(e) => setRightId(e.target.value)} style={{ padding: 8, borderRadius: 8, color: "#000" }}>
          {pizzas.map((p) => <option key={p.id} value={p.id}>نصف ثاني: {p.nameAr}</option>)}
        </select>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <strong>السعر: {total.toLocaleString()}</strong>
        <a
          href={`https://wa.me/9613035766?text=${orderText}`}
          target="_blank"
          rel="noreferrer"
          style={{ padding: "8px 14px", borderRadius: 8, background: "#16a34a", color: "#fff", textDecoration: "none", fontWeight: "bold" }}
        >
          اطلب واتساب
        </a>
      </div>
    </div>
  );
}
