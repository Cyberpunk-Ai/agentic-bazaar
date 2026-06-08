import { createFileRoute } from "@tanstack/react-router";
import { products, vendors, getProduct } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Sparkles, TrendingUp, DollarSign, Package, Wand2, Bot, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, BarChart, Bar } from "recharts";
import { toast } from "sonner";

export const Route = createFileRoute("/vendor/dashboard")({
  head: () => ({ meta: [{ title: "Vendor Portal — Polymart" }] }),
  component: VendorDashboard,
});

const revenueSeries = Array.from({ length: 14 }).map((_, i) => ({
  day: `D${i + 1}`,
  revenue: 800 + Math.round(Math.sin(i / 1.7) * 240 + i * 35 + Math.random() * 120),
  orders: 12 + Math.round(Math.cos(i / 2) * 4 + i * 0.6),
}));

function VendorDashboard() {
  const vendor = vendors[0];
  const inventory = products.filter((p) => p.vendorId === vendor.id);

  const [optimizing, setOptimizing] = useState<string | null>(null);
  const [prices, setPrices] = useState<Record<string, number>>(() =>
    Object.fromEntries(inventory.map((p) => [p.id, p.price])),
  );
  const [draft, setDraft] = useState<{ title: string; description: string; tags: string } | null>(null);
  const [rawInput, setRawInput] = useState("Hand-built titanium watering can with brass spout, 1.2L, satin finish");
  const [generating, setGenerating] = useState(false);

  const [reply, setReply] = useState<string>("");
  const [drafting, setDrafting] = useState(false);
  const inquiry = "Hi! Does this ship to Australia and what's the lead time? Also, do you offer the matte black colorway?";

  const runOptimize = async (id: string) => {
    setOptimizing(id);
    await new Promise((r) => setTimeout(r, 1200));
    setPrices((cur) => {
      const p = getProduct(id)!;
      const delta = (Math.random() - 0.45) * 0.12;
      return { ...cur, [id]: +Math.max(p.price * 0.7, p.price * (1 + delta)).toFixed(2) };
    });
    setOptimizing(null);
    toast.success("Price re-optimized", { description: "Based on competitor data, stock, and demand" });
  };

  const runGenerate = async () => {
    setGenerating(true);
    setDraft(null);
    await new Promise((r) => setTimeout(r, 1500));
    setDraft({
      title: "Hand-Built Titanium Watering Can with Brass Spout — 1.2L Satin Finish",
      description:
        "A precision-spun titanium watering can paired with a hand-polished brass swan-neck spout. The 1.2L capacity is ideal for indoor collections, while the satin finish resists fingerprints and tarnish. Built to last a lifetime in a working studio or sunlit windowsill.",
      tags: "watering, titanium, brass, indoor plants, satin, hand-built, premium",
    });
    setGenerating(false);
  };

  const runReply = async () => {
    setDrafting(true);
    setReply("");
    await new Promise((r) => setTimeout(r, 1000));
    setReply(
      `Thanks for reaching out! Yes — we ship to Australia via DHL Express (4–6 business days, AUD $32 flat). The matte black colorway is back in stock next week; happy to reserve a unit if you'd like. Just reply with your shipping address and we'll handle it. — ${vendor.name}`,
    );
    setDrafting(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Vendor portal</div>
          <h1 className="text-3xl font-semibold tracking-tight">{vendor.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{vendor.tagline} · {vendor.totalSales.toLocaleString()} lifetime sales</p>
        </div>
        <Badge className="bg-success/15 text-success-foreground">Active vendor</Badge>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        <Stat icon={DollarSign} label="14d revenue" value="$14,820" delta="+12.4%" up />
        <Stat icon={Package} label="Open orders" value="23" delta="-2" />
        <Stat icon={TrendingUp} label="Conversion" value="3.8%" delta="+0.4%" up />
        <Stat icon={Bot} label="Copilot actions" value="48" delta="this week" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Panel title="Revenue (14 days)">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={revenueSeries}>
              <CartesianGrid stroke="hsl(0 0% 90%)" strokeDasharray="3 3" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(0 0% 90%)" }} />
              <Line type="monotone" dataKey="revenue" stroke="oklch(0.55 0.21 282)" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Orders / day">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueSeries}>
              <CartesianGrid stroke="hsl(0 0% 90%)" strokeDasharray="3 3" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(0 0% 90%)" }} />
              <Bar dataKey="orders" fill="oklch(0.78 0.17 75)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card">
          <header className="flex items-center justify-between border-b border-border p-4">
            <h2 className="text-sm font-semibold">Inventory & auto-pricing</h2>
            <Badge variant="outline" className="gap-1 bg-primary/5 text-primary">
              <Sparkles className="h-3 w-3" /> Copilot enabled
            </Badge>
          </header>
          <ul className="divide-y divide-border">
            {inventory.map((p) => {
              const newPrice = prices[p.id];
              const changed = Math.abs(newPrice - p.price) > 0.001;
              return (
                <li key={p.id} className="flex items-center gap-3 p-4">
                  <img src={p.images[0]} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{p.title}</div>
                    <div className="text-xs text-muted-foreground">Stock: {p.stock} · {p.rating}★</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">${newPrice.toFixed(2)}</div>
                    {changed && (
                      <div className={`text-[10px] ${newPrice > p.price ? "text-success-foreground" : "text-destructive"}`}>
                        was ${p.price.toFixed(2)}
                      </div>
                    )}
                  </div>
                  <Button size="sm" variant="outline" disabled={optimizing === p.id} onClick={() => runOptimize(p.id)} className="gap-1">
                    {optimizing === p.id ? (
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    ) : (
                      <Wand2 className="h-3.5 w-3.5" />
                    )}
                    Optimize
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <header className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Listing generator</h2>
          </header>
          <Label className="text-xs text-muted-foreground">Raw input (image alt, notes, scraped text)</Label>
          <Textarea value={rawInput} onChange={(e) => setRawInput(e.target.value)} rows={2} className="mt-1" />
          <Button size="sm" className="mt-3 gap-1" onClick={runGenerate} disabled={generating}>
            {generating ? <span className="h-3 w-3 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" /> : <Wand2 className="h-3.5 w-3.5" />}
            Generate listing
          </Button>
          {draft && (
            <div className="mt-4 space-y-3 rounded-lg border border-border bg-background p-3 text-sm">
              <div><strong className="text-xs text-muted-foreground">Title:</strong><div>{draft.title}</div></div>
              <div><strong className="text-xs text-muted-foreground">Description:</strong><p className="text-muted-foreground">{draft.description}</p></div>
              <div className="flex flex-wrap gap-1">
                {draft.tags.split(",").map((t) => (
                  <Badge key={t} variant="outline" className="text-[10px]">{t.trim()}</Badge>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5">
        <header className="mb-3 flex items-center gap-2">
          <Bot className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Customer inquiry — auto-draft reply</h2>
        </header>
        <div className="rounded-lg bg-muted/40 p-3 text-sm italic text-muted-foreground">"{inquiry}"</div>
        <Button size="sm" className="mt-3 gap-1" onClick={runReply} disabled={drafting}>
          {drafting ? <span className="h-3 w-3 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" /> : <Wand2 className="h-3.5 w-3.5" />}
          Draft reply in our brand voice
        </Button>
        {reply && (
          <div className="mt-4 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
            {reply}
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="default">Send</Button>
              <Button size="sm" variant="ghost">Edit</Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ icon: Icon, label, value, delta, up }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; delta: string; up?: boolean }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <span className={`inline-flex items-center gap-0.5 text-[11px] ${up ? "text-success-foreground" : "text-muted-foreground"}`}>
          {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {delta}
        </span>
      </div>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">{title}</div>
      {children}
    </div>
  );
}