import { createFileRoute, Link } from "@tanstack/react-router";
import { orders, getProduct, getVendor } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Package, Heart, Bot } from "lucide-react";
import { useCart } from "@/lib/cart-store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Buyer Dashboard — Polymart" }] }),
  component: Dashboard,
});

function Dashboard() {
  const toggleAgent = useCart((s) => s.toggleAgent);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Welcome back, Alex</h1>
          <p className="mt-1 text-sm text-muted-foreground">Your orders, saved items, and agent preferences.</p>
        </div>
        <Button onClick={() => toggleAgent(true)} className="gap-2"><Bot className="h-4 w-4" /> Open Aria</Button>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Package} label="Orders" value={orders.length.toString()} />
        <StatCard icon={Heart} label="Saved items" value="12" />
        <StatCard icon={Bot} label="Agent actions this week" value="34" />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
        <section>
          <h2 className="mb-3 text-lg font-semibold">Recent orders</h2>
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <div className="font-medium">{o.id}</div>
                    <div className="text-xs text-muted-foreground">Placed {o.date}</div>
                  </div>
                  <Badge
                    className={
                      o.status === "delivered"
                        ? "ml-auto bg-success/15 text-success-foreground"
                        : o.status === "shipped"
                        ? "ml-auto bg-primary/15 text-primary"
                        : "ml-auto bg-muted text-muted-foreground"
                    }
                  >
                    {o.status}
                  </Badge>
                  <div className="text-sm font-semibold">${o.total.toFixed(2)}</div>
                </div>
                <ul className="mt-3 flex flex-wrap gap-3">
                  {o.items.map((it) => {
                    const p = getProduct(it.productId);
                    if (!p) return null;
                    return (
                      <Link key={it.productId} to="/product/$id" params={{ id: p.id }} className="flex items-center gap-2 rounded-lg border border-border bg-background p-2 text-xs">
                        <img src={p.images[0]} alt="" className="h-8 w-8 rounded object-cover" />
                        <div>
                          <div className="font-medium">{p.title}</div>
                          <div className="text-muted-foreground">from {getVendor(it.vendorId)?.name} · qty {it.qty}</div>
                        </div>
                      </Link>
                    );
                  })}
                </ul>
                {o.tracking && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg bg-muted/40 p-2 text-xs">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    Tracking: <span className="font-mono">{o.tracking}</span>
                    <span className="ml-auto text-muted-foreground">In transit · arrives Thu</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <aside className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
          <Bot className="h-5 w-5 text-primary" />
          <h2 className="mt-2 text-sm font-semibold">Aria preferences</h2>
          <p className="mt-1 text-xs text-muted-foreground">Tune your personal shopping agent.</p>
          <dl className="mt-4 space-y-2 text-xs">
            <Pref k="Budget bias" v="Value over premium" />
            <Pref k="Negotiation" v="Aggressive (15% off target)" />
            <Pref k="Brands" v="Independent vendors first" />
            <Pref k="Notify on" v="Price drops + restocks" />
          </dl>
          <Button variant="outline" className="mt-4 w-full" size="sm">Edit preferences</Button>
        </aside>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <Icon className="h-5 w-5 text-primary" />
      <div className="mt-3 text-2xl font-semibold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function Pref({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}