import React, { useState } from "react";

export default function HalfHalfPizza({ products = [], onAddToOrder }) {
  const [size, setSize] = useState("medium");
  const [leftId, setLeftId] = useState(products[0]?.id || "");
  const [rightId, setRightId] = useState(products[1]?.id || products[0]?.id || "");

  const left = products.find((p) => p.id === leftId) || products[0];
  const right = products.find((p) => p.id === rightId) || products[0];
  if (!left || !right) return null;

  const price = Math.max(left.prices?.[size] || 0, right.prices?.[size] || 0);
  const label = `بيتزا نص ونص (${size.toUpperCase()}) — ${left.nameAr} / ${right.nameAr}`;

  return (
    <div dir="rtl" style={{ border: "1px solid #ddd", borderRadius: 12, padding: 14, marginTop: 12 }}>
      <b>Half &amp; Half للبيتزا</b>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        {["small", "medium", "large"].map((s) => (
          <button key={s} type="button" onClick={() => setSize(s)}>
            {s.toUpperCase()}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <select value={left.id} onChange={(e) => setLeftId(e.target.value)}>
          {products.map((p) => <option key={p.id} value={p.id}>{p.nameAr}</option>)}
        </select>
        <select value={right.id} onChange={(e) => setRightId(e.target.value)}>
          {products.map((p) => <option key={p.id} value={p.id}>{p.nameAr}</option>)}
        </select>
      </div>
      <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>السعر: {price.toLocaleString()}</span>
        <button type="button" onClick={() => onAddToOrder && onAddToOrder({ label, size, price })}>
          إضافة للطلب
        </button>
      </div>
    </div>
  );
}
