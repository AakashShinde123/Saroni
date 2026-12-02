/** Currency + shipping display helpers (UI only — checkout totals come from the backend). */
export const inr = (n: number) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

/** Verified discount: only when MRP is genuinely higher than the selling price. */
export const discountPct = (price: number, mrp?: number | null) =>
  mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

/** Configurable display placeholders — the backend remains the source of truth for real charges. */
export const FREE_SHIPPING_THRESHOLD = 999;
export const SHIPPING_FEE = 59;

export const shippingFor = (subtotal: number) =>
  subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
