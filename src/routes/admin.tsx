import { createFileRoute } from "@tanstack/react-router";
import { vendors, products, reviews, getProduct } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldCheck, ShieldAlert, AlertTriangle, Users, Package, DollarSign, Activity, Bot, Check, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Control Center — Polymart" }] }),
  component: Admin,
});

// Mock fraud scoring (would be the governance agent)
const flaggedListings = [
  { productId: "p2", score: 0.82, reasons: ["Price 47% below category median", "New vendor account", "Stock-photo collision detected"] },
  { productId: "p5", score: 0.61, reasons: ["Pending vendor verification", "Brand-name keyword stuffing in tags"] },
];

function Admin() {
  const flaggedReviews = reviews.filter((r) => r.flagged);
  const pendingVendors = vendors.filter((v) => v.status === "pending");

  const [reviewStates, setReviewStates] = useState<Record<string, "pending" | "approved" | "removed">>(
    Object.fromEntries(flaggedReviews.map((r) => [r.id, "pending" as const])),
  );
  const [listingStates, setListingStates] = useState<Record<string, "pending" | "cleared" | "delisted">>(
    Object.fromEntries(flaggedListings.map((f) => [f.productId, "pending" as const])),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <header>
        <div className="text-xs uppercase tracking-wider text-muted-foreground">Admin Control Center</div>
        <h1 className="text-3xl font-semibold tracking-tight">Platform governance</h1>
        <p className="mt-1 text-sm text-muted-foreground">Autonomous moderation, vendor approvals, and platform health.</p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        <Stat icon={DollarSign} label="GMV (30d)" value="$284,910" />
        <Stat icon={Users} label="Active vendors" value={vendors.filter((v) => v.status === "active").length.toString()} />
        <Stat icon={Package} label="Live listings" value={products.length.toString()} />
        <Stat icon={Activity} label="Agent actions today" value="1,284" />
      </div>

      <div className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 p-5">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-primary">
          <Bot className="h-3.5 w-3.5" /> Governance Agent — autonomous activity
        </div>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          <div><strong>{flaggedListings.length}</strong> listings flagged for review in the past 24h</div>
          <div><strong>{flaggedReviews.length}</strong> reviews placed in the verification queue</div>
          <div><strong>3</strong> vendors auto-approved (low-risk signals)</div>
        </div>
      </div>

      <Tabs defaultValue="listings" className="mt-8">
        <TabsList>
          <TabsTrigger value="listings">Flagged listings ({flaggedListings.length})</TabsTrigger>
          <TabsTrigger value="reviews">Review queue ({flaggedReviews.length})</TabsTrigger>
          <TabsTrigger value="vendors">Vendor approvals ({pendingVendors.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="listings" className="mt-4 space-y-3">
          {flaggedListings.map((f) => {
            const p = getProduct(f.productId);
            if (!p) return null;
            const state = listingStates[f.productId];
            return (
              <div key={f.productId} className="flex gap-4 rounded-2xl border border-border bg-card p-4">
                <img src={p.images[0]} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{p.title}</span>
                    <RiskBadge score={f.score} />
                    {state !== "pending" && <Badge variant="outline">{state}</Badge>}
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                    {f.reasons.map((r) => (
                      <li key={r} className="flex items-center gap-1.5"><AlertTriangle className="h-3 w-3 text-accent" /> {r}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col gap-2">
                  <Button size="sm" variant="outline" disabled={state !== "pending"} onClick={() => { setListingStates((s) => ({ ...s, [f.productId]: "cleared" })); toast.success("Listing cleared"); }}>
                    <Check className="h-3.5 w-3.5" /> Clear
                  </Button>
                  <Button size="sm" variant="destructive" disabled={state !== "pending"} onClick={() => { setListingStates((s) => ({ ...s, [f.productId]: "delisted" })); toast.success("Listing delisted"); }}>
                    <X className="h-3.5 w-3.5" /> Delist
                  </Button>
                </div>
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="reviews" className="mt-4 space-y-3">
          {flaggedReviews.map((r) => {
            const state = reviewStates[r.id];
            return (
              <div key={r.id} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-destructive" />
                  <span className="text-sm font-medium">{r.title}</span>
                  <Badge variant="outline" className="ml-auto bg-destructive/10 text-destructive">{r.reason}</Badge>
                  {state !== "pending" && <Badge variant="outline">{state}</Badge>}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">"{r.body}"</p>
                <div className="mt-2 text-xs text-muted-foreground">by {r.author} · on {getProduct(r.productId)?.title}</div>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" disabled={state !== "pending"} onClick={() => { setReviewStates((s) => ({ ...s, [r.id]: "approved" })); toast.success("Review approved"); }}>
                    Approve
                  </Button>
                  <Button size="sm" variant="destructive" disabled={state !== "pending"} onClick={() => { setReviewStates((s) => ({ ...s, [r.id]: "removed" })); toast.success("Review removed"); }}>
                    Remove
                  </Button>
                </div>
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="vendors" className="mt-4 space-y-3">
          {pendingVendors.map((v) => (
            <div key={v.id} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 font-semibold text-primary">
                {v.name.slice(0, 1)}
              </div>
              <div className="flex-1">
                <div className="font-medium">{v.name}</div>
                <div className="text-xs text-muted-foreground">{v.tagline} · applied {v.joinedDate}</div>
              </div>
              <Badge variant="outline" className="gap-1 bg-success/10 text-success-foreground">
                <ShieldCheck className="h-3 w-3" /> Low risk
              </Badge>
              <Button size="sm">Approve</Button>
              <Button size="sm" variant="ghost">Reject</Button>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <div className="mt-2 text-2xl font-semibold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function RiskBadge({ score }: { score: number }) {
  const level = score > 0.75 ? "high" : score > 0.4 ? "medium" : "low";
  const cls = level === "high" ? "bg-destructive/15 text-destructive" : level === "medium" ? "bg-accent/30 text-accent-foreground" : "bg-success/15 text-success-foreground";
  return <Badge variant="outline" className={cls}>{level} risk · {Math.round(score * 100)}</Badge>;
}