import React, { useMemo, useState } from 'react';

type SizeKey = 'small' | 'medium' | 'large';

export interface PizzaProduct {
  id: string;
  nameAr: string;
  image?: string;
  prices: Partial<Record<SizeKey, number>>;
}

interface Props {
  products: PizzaProduct[];
  onAddToOrder?: (payload: {
    label: string;
    size: SizeKey;
    price: number;
    leftId: string;
    rightId: string;
  }) => void;
}

export function HalfHalfPizza({ products, onAddToOrder }: Props) {
  const [size, setSize] = useState<SizeKey>('medium');
  const [leftId, setLeftId] = useState<string>(products[0]?.id ?? '');
  const [rightId, setRightId] = useState<string>(products[1]?.id ?? products[0]?.id ?? '');

  const left = useMemo(() => products.find((p) => p.id === leftId) ?? products[0], [products, leftId]);
  const right = useMemo(() => products.find((p) => p.id === rightId) ?? products[0], [products, rightId]);

  if (!left || !right) return null;

  const price = Math.max(left.prices[size] ?? 0, right.prices[size] ?? 0);
  const label = `بيتزا نص ونص (${size.toUpperCase()}) — ${left.nameAr} / ${right.nameAr}`;

  return (
    <div className="rounded-xl border p-4 space-y-3" dir="rtl">
      <div className="font-bold">Half &amp; Half للبيتزا</div>
      <div className="flex gap-2">
        {(['small', 'medium', 'large'] as SizeKey[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSize(s)}
            className={size === s ? 'font-bold underline' : ''}
          >
            {s.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select value={left.id} onChange={(e) => setLeftId(e.target.value)}>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.nameAr}</option>
          ))}
        </select>
        <select value={right.id} onChange={(e) => setRightId(e.target.value)}>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.nameAr}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center justify-between">
        <span>السعر: {price.toLocaleString()}</span>
        <button
          type="button"
          onClick={() => onAddToOrder?.({ label, size, price, leftId: left.id, rightId: right.id })}
        >
          إضافة للطلب
        </button>
      </div>
    </div>
  );
}