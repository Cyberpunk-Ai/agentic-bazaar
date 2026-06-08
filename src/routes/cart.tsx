import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart, cartTotals } from "@/lib/cart-store";
import { getProduct, getVendor } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { Trash2, ShoppingBag, Store } from "lucide-react";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — Polymart" }] }),
  component: CartPage,
});

function CartPage() {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const totals = cartTotals(items);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">Pick something from the shop, or ask Aria for recommendations.</p>
        <Link to="/shop"><Button className="mt-6">Browse products</Button></Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Your cart</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Splitting across <strong>{totals.vendorGroups.length}</strong> vendor{totals.vendorGroups.length > 1 ? "s" : ""} — each ships independently.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          {totals.vendorGroups.map((group) => {
            const v = getVendor(group.vendorId);
            return (
              <div key={group.vendorId} className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5 text-sm">
                  <Store className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{v?.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">${group.subtotal.toFixed(2)} subtotal</span>
                </div>
                <ul className="divide-y divide-border">
                  {group.items.map((it) => {
                    const p = getProduct(it.productId)!;
                    return (
                      <li key={it.productId} className="flex gap-4 p-4">
                        <img src={p.images[0]} alt={p.title} className="h-20 w-20 shrink-0 rounded-lg object-cover" />
                        <div className="flex flex-1 flex-col">
                          <Link to="/product/$id" params={{ id: p.id }} className="text-sm font-medium hover:text-primary">
                            {p.title}
                          </Link>
                          <div className="text-xs text-muted-foreground">${p.price} each</div>
                          <div className="mt-auto flex items-center gap-2">
                            <input
                              type="number"
                              min={1}
                              value={it.qty}
                              onChange={(e) => setQty(p.id, parseInt(e.target.value || "1", 10))}
                              className="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
                            />
                            <Button size="sm" variant="ghost" onClick={() => remove(p.id)} className="text-muted-foreground hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            <div className="ml-auto text-sm font-medium">${(p.price * it.qty).toFixed(2)}</div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>

        <aside className="space-y-4 rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-20 lg:self-start">
          <h2 className="text-sm font-medium">Order summary</h2>
          <dl className="space-y-1.5 text-sm">
            <Row label="Subtotal" value={`$${totals.subtotal.toFixed(2)}`} />
            <Row label={`Shipping (${totals.vendorGroups.length} vendor${totals.vendorGroups.length > 1 ? "s" : ""})`} value={`$${totals.shipping.toFixed(2)}`} />
            <Row label="Tax" value={`$${totals.tax.toFixed(2)}`} />
          </dl>
          <div className="flex items-baseline justify-between border-t border-border pt-3">
            <span className="text-sm">Total</span>
            <span className="text-xl font-semibold">${totals.total.toFixed(2)}</span>
          </div>
          <Link to="/checkout"><Button className="w-full" size="lg">Checkout</Button></Link>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-muted-foreground">
      <dt>{label}</dt>
      <dd className="text-foreground">{value}</dd>
    </div>
  );
}