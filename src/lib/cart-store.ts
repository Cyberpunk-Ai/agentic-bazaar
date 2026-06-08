import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProduct } from "./mockData";

export type CartItem = { productId: string; qty: number };

type CartState = {
  items: CartItem[];
  agentOpen: boolean;
  add: (productId: string, qty?: number) => void;
  remove: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  clear: () => void;
  toggleAgent: (open?: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      agentOpen: false,
      add: (productId, qty = 1) =>
        set((s) => {
          const existing = s.items.find((i) => i.productId === productId);
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.productId === productId ? { ...i, qty: i.qty + qty } : i,
              ),
            };
          }
          return { items: [...s.items, { productId, qty }] };
        }),
      remove: (productId) =>
        set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
      setQty: (productId, qty) =>
        set((s) => ({
          items: s.items
            .map((i) => (i.productId === productId ? { ...i, qty } : i))
            .filter((i) => i.qty > 0),
        })),
      clear: () => set({ items: [] }),
      toggleAgent: (open) =>
        set((s) => ({ agentOpen: open ?? !s.agentOpen })),
    }),
    { name: "marketplace-cart" },
  ),
);

export function cartTotals(items: CartItem[]) {
  let subtotal = 0;
  const byVendor = new Map<string, { vendorId: string; items: { productId: string; qty: number; price: number; title: string }[]; subtotal: number }>();
  for (const it of items) {
    const p = getProduct(it.productId);
    if (!p) continue;
    const line = p.price * it.qty;
    subtotal += line;
    const group = byVendor.get(p.vendorId) ?? { vendorId: p.vendorId, items: [], subtotal: 0 };
    group.items.push({ productId: p.id, qty: it.qty, price: p.price, title: p.title });
    group.subtotal += line;
    byVendor.set(p.vendorId, group);
  }
  const shipping = byVendor.size === 0 ? 0 : byVendor.size * 6.5;
  const tax = +(subtotal * 0.085).toFixed(2);
  const total = +(subtotal + shipping + tax).toFixed(2);
  return { subtotal: +subtotal.toFixed(2), shipping: +shipping.toFixed(2), tax, total, vendorGroups: Array.from(byVendor.values()) };
}