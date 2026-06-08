import { Link, useRouterState } from "@tanstack/react-router";
import { Sparkles, ShoppingBag, LayoutDashboard, Store, ShieldCheck, Bot } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const nav = [
  { to: "/shop", label: "Shop", icon: ShoppingBag },
  { to: "/dashboard", label: "Buyer", icon: LayoutDashboard },
  { to: "/vendor/dashboard", label: "Vendor", icon: Store },
  { to: "/admin", label: "Admin", icon: ShieldCheck },
] as const;

export function SiteHeader() {
  const items = useCart((s) => s.items);
  const toggleAgent = useCart((s) => s.toggleAgent);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const count = items.reduce((n, i) => n + i.qty, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4">
        <Link to="/" className="group flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl shadow-[var(--shadow-glow)]" style={{ background: "var(--gradient-hero)" }}>
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <div className="text-base font-semibold tracking-tight">Polymart</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Agentic Marketplace</div>
          </div>
        </Link>

        <nav className="hidden flex-1 items-center gap-1 md:flex">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = pathname === to || (to !== "/" && pathname.startsWith(to));
            return (
              <Link
                key={to}
                to={to}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  active ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 border-primary/30 bg-primary/5 text-primary hover:bg-primary/10"
            onClick={() => toggleAgent(true)}
          >
            <Bot className="h-4 w-4" />
            <span className="hidden sm:inline">Ask Aria</span>
          </Button>
          <Link to="/cart">
            <Button variant="ghost" size="sm" className="relative gap-2">
              <ShoppingBag className="h-4 w-4" />
              Cart
              {count > 0 && (
                <Badge className="absolute -right-1 -top-1 h-5 min-w-5 justify-center rounded-full bg-accent px-1 text-[10px] text-accent-foreground">
                  {count}
                </Badge>
              )}
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}