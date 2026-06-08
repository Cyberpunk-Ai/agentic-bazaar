import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, Search, Bot, TrendingUp, ArrowRight } from "lucide-react";
import { categories, products } from "@/lib/mockData";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/lib/cart-store";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Polymart — Agentic Marketplace" },
      { name: "description", content: "A multi-vendor marketplace with autonomous AI agents for buyers, vendors, and admins." },
      { property: "og:title", content: "Polymart — Agentic Marketplace" },
      { property: "og:description", content: "Shop, sell, and govern with AI agents working alongside you." },
    ],
  }),
  component: Index,
});

function Index() {
  const toggleAgent = useCart((s) => s.toggleAgent);
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const trending = products.slice(0, 4);
  const personalized = products.slice(4, 8);

  return (
    <div className="flex flex-col gap-20 pb-24">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)", opacity: 0.08 }} />
        <div className="absolute inset-x-0 top-0 -z-10 h-[600px] bg-gradient-to-b from-primary/10 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 pt-20 pb-12 text-center">
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs text-primary">
            <Sparkles className="h-3 w-3" />
            Powered by autonomous AI agents
          </div>
          <h1 className="mx-auto max-w-3xl text-5xl font-semibold tracking-tight md:text-6xl">
            The marketplace where{" "}
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-hero)" }}>
              agents shop for you
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-balance text-base text-muted-foreground">
            Buyers get a personal shopping agent. Vendors get a pricing & listing copilot. Admins get autonomous moderation. All in one place.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              navigate({ to: "/shop", search: { q } });
            }}
            className="mx-auto mt-10 flex max-w-2xl items-center gap-2 rounded-2xl border border-border/60 bg-card p-2 shadow-[var(--shadow-soft)]"
          >
            <Search className="ml-3 h-5 w-5 shrink-0 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search 600+ products or describe what you need…"
              className="border-0 bg-transparent text-base focus-visible:ring-0"
            />
            <Button type="button" variant="ghost" size="sm" onClick={() => toggleAgent(true)} className="gap-1.5 text-primary">
              <Bot className="h-4 w-4" />
              Ask Aria
            </Button>
            <Button type="submit" size="sm">Search</Button>
          </form>

          <div className="mt-10 flex flex-wrap justify-center gap-2">
            {categories.map((c) => (
              <Link
                key={c.slug}
                to="/shop"
                search={{ category: c.label }}
                className="rounded-full border border-border bg-card px-4 py-1.5 text-sm transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                {c.label} <span className="text-muted-foreground">· {c.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="mx-auto w-full max-w-7xl px-4">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5" /> Trending now
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">What buyers are loving this week</h2>
          </div>
          <Link to="/shop" className="hidden items-center gap-1 text-sm text-primary hover:underline md:inline-flex">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {trending.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      {/* Personalized */}
      <section className="mx-auto w-full max-w-7xl px-4">
        <div className="mb-6 rounded-2xl border border-primary/20 bg-primary/5 p-5">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Picked for you by Aria
          </div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Live personalized feed</h2>
          <p className="mt-1 text-sm text-muted-foreground">Updated continuously based on your browsing patterns and stated preferences.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {personalized.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      {/* Agent showcase */}
      <section className="mx-auto w-full max-w-7xl px-4">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { title: "Aria — Buyer Agent", body: "Search by intent, build comparisons, negotiate prices with vendor agents.", icon: Bot, href: "/dashboard" },
            { title: "Vendor Copilot", body: "Auto-price listings, draft SEO descriptions, reply to customers in your brand voice.", icon: Sparkles, href: "/vendor/dashboard" },
            { title: "Governance Agent", body: "Flags fraud, detects fake reviews, queues edge cases for human review.", icon: TrendingUp, href: "/admin" },
          ].map((c) => (
            <Link
              key={c.title}
              to={c.href}
              className="group rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]"
            >
              <c.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 text-lg font-semibold">{c.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{c.body}</p>
              <div className="mt-4 inline-flex items-center gap-1 text-sm text-primary">
                Open <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
