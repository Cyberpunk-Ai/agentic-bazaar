import { createFileRoute } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { useState, useMemo } from "react";
import { searchProducts, categories, vendors } from "@/lib/mockData";
import { ProductCard } from "@/components/product-card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { SlidersHorizontal } from "lucide-react";

const shopSearch = z.object({
  q: fallback(z.string(), "").default(""),
  category: fallback(z.string(), "").default(""),
});

export const Route = createFileRoute("/shop")({
  validateSearch: zodValidator(shopSearch),
  head: () => ({
    meta: [
      { title: "Shop — Polymart" },
      { name: "description", content: "Browse curated multi-vendor catalog with faceted filtering and AI-powered search." },
    ],
  }),
  component: Shop,
});

function Shop() {
  const { q: initialQ, category: initialCategory } = Route.useSearch();
  const [q, setQ] = useState(initialQ);
  const [category, setCategory] = useState(initialCategory);
  const [price, setPrice] = useState<[number]>([600]);
  const [minRating, setMinRating] = useState(0);
  const [activeVendors, setActiveVendors] = useState<string[]>([]);

  const results = useMemo(
    () =>
      searchProducts({ query: q, category, maxPrice: price[0], minRating })
        .filter((p) => activeVendors.length === 0 || activeVendors.includes(p.vendorId)),
    [q, category, price, minRating, activeVendors],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Shop the catalog</h1>
        <p className="mt-1 text-sm text-muted-foreground">{results.length} products from {vendors.length} verified vendors</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <div>
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" />
          </div>

          <FilterGroup title="Category">
            <button
              onClick={() => setCategory("")}
              className={`block w-full rounded-md px-2 py-1.5 text-left text-sm transition-colors ${category === "" ? "bg-secondary" : "hover:bg-muted"}`}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                onClick={() => setCategory(c.label)}
                className={`block w-full rounded-md px-2 py-1.5 text-left text-sm transition-colors ${category === c.label ? "bg-secondary" : "hover:bg-muted"}`}
              >
                {c.label}
              </button>
            ))}
          </FilterGroup>

          <FilterGroup title={`Max price · $${price[0]}`}>
            <Slider value={price} onValueChange={(v) => setPrice([v[0]])} min={20} max={600} step={10} />
          </FilterGroup>

          <FilterGroup title="Minimum rating">
            <div className="flex gap-1">
              {[0, 3, 4, 4.5].map((r) => (
                <button
                  key={r}
                  onClick={() => setMinRating(r)}
                  className={`flex-1 rounded-md border px-2 py-1 text-xs transition-colors ${minRating === r ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted"}`}
                >
                  {r === 0 ? "Any" : `${r}+`}
                </button>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup title="Vendor">
            <div className="space-y-1.5">
              {vendors.map((v) => (
                <label key={v.id} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={activeVendors.includes(v.id)}
                    onCheckedChange={(c) =>
                      setActiveVendors((cur) => (c ? [...cur, v.id] : cur.filter((x) => x !== v.id)))
                    }
                  />
                  <span className="truncate">{v.name}</span>
                </label>
              ))}
            </div>
          </FilterGroup>
        </aside>

        <div>
          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center">
              <SlidersHorizontal className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">No products match these filters.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground">{title}</Label>
      <div className="space-y-1">{children}</div>
    </div>
  );
}