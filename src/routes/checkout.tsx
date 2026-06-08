import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useCart, cartTotals } from "@/lib/cart-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check } from "lucide-react";
import { toast } from "sonner";

const STEPS = ["Shipping", "Billing", "Review"] as const;

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Polymart" }] }),
  component: Checkout,
});

function Checkout() {
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const totals = cartTotals(items);
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-muted-foreground">Your cart is empty.</p>
        <Link to="/shop"><Button className="mt-4">Go shopping</Button></Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Checkout</h1>

      <ol className="my-8 flex items-center gap-3">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-1 items-center gap-3">
            <div className={`grid h-8 w-8 place-items-center rounded-full text-xs font-medium ${i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className={`text-sm ${i === step ? "font-medium" : "text-muted-foreground"}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`h-px flex-1 ${i < step ? "bg-primary" : "bg-border"}`} />}
          </li>
        ))}
      </ol>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="rounded-2xl border border-border bg-card p-6">
          {step === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" defaultValue="Alex Buyer" />
              <Field label="Email" type="email" defaultValue="alex@example.com" />
              <Field label="Address" defaultValue="221B Baker Street" className="sm:col-span-2" />
              <Field label="City" defaultValue="London" />
              <Field label="ZIP" defaultValue="NW1 6XE" />
            </div>
          )}
          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Card number" defaultValue="4242 4242 4242 4242" className="sm:col-span-2" />
              <Field label="Expiry" defaultValue="12 / 28" />
              <Field label="CVC" defaultValue="123" />
            </div>
          )}
          {step === 2 && (
            <div className="space-y-3 text-sm">
              <p>Order will be split across <strong>{totals.vendorGroups.length}</strong> vendor shipments.</p>
              <ul className="divide-y divide-border rounded-lg border border-border">
                {totals.vendorGroups.map((g) => (
                  <li key={g.vendorId} className="flex justify-between p-3">
                    <span>Shipment from vendor</span>
                    <span className="font-medium">${g.subtotal.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6 flex justify-between">
            <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={() => setStep((s) => s + 1)}>Continue</Button>
            ) : (
              <Button
                onClick={() => {
                  toast.success("Order placed!", { description: `${totals.vendorGroups.length} shipments confirmed.` });
                  clear();
                  navigate({ to: "/dashboard" });
                }}
              >
                Place order
              </Button>
            )}
          </div>
        </div>

        <aside className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-medium">Summary</h2>
          <div className="space-y-1 text-sm text-muted-foreground">
            <div className="flex justify-between"><span>Subtotal</span><span className="text-foreground">${totals.subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span className="text-foreground">${totals.shipping.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span className="text-foreground">${totals.tax.toFixed(2)}</span></div>
          </div>
          <div className="flex justify-between border-t border-border pt-3 text-base">
            <span>Total</span><span className="font-semibold">${totals.total.toFixed(2)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, className = "", ...rest }: { label: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <Label className="mb-1.5 block text-xs text-muted-foreground">{label}</Label>
      <Input {...rest} />
    </div>
  );
}