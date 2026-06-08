import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { getProduct, getReviewsFor, getVendor, products } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { useCart } from "@/lib/cart-store";
import { toast } from "sonner";
import { Star, ShieldCheck, Truck, Sparkles, ThumbsUp, ThumbsDown, Send } from "lucide-react";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const product = getProduct(params.id);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) =>
    loaderData
      ? {
          meta: [
            { title: `${loaderData.product.title} — Polymart` },
            { name: "description", content: loaderData.product.description.slice(0, 150) },
            { property: "og:title", content: loaderData.product.title },
            { property: "og:image", content: loaderData.product.images[0] },
          ],
        }
      : {},
  component: ProductPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">Product not found</h1>
      <Link to="/shop" className="mt-4 inline-block text-primary hover:underline">Back to shop</Link>
    </div>
  ),
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  const vendor = getVendor(product.vendorId);
  const reviews = getReviewsFor(product.id);
  const add = useCart((s) => s.add);
  const [activeImg, setActiveImg] = useState(0);
  const [question, setQuestion] = useState("");
  const [qa, setQa] = useState<{ q: string; a: string }[]>([]);

  const positives = reviews.filter((r) => r.sentiment === "positive").length;
  const negatives = reviews.filter((r) => r.sentiment === "negative").length;

  const askAI = () => {
    if (!question.trim()) return;
    const a = generateMockAnswer(product, question);
    setQa([...qa, { q: question, a }]);
    setQuestion("");
  };

  const related = products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="group relative aspect-square overflow-hidden rounded-2xl bg-muted">
            <img src={product.images[activeImg]} alt={product.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110" />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {product.images.map((src: string, i: number) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={`aspect-square overflow-hidden rounded-lg border-2 transition-colors ${i === activeImg ? "border-primary" : "border-transparent"}`}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">{vendor?.name}</div>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{product.title}</h1>

          <div className="mt-3 flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-accent text-accent" />
              <span className="font-medium">{product.rating}</span>
              <span className="text-muted-foreground">({product.reviewCount} reviews)</span>
            </div>
            <Badge variant="outline" className="bg-success/10 text-success-foreground">
              {product.stock > 10 ? "In stock" : `Only ${product.stock} left`}
            </Badge>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-4xl font-semibold">${product.price}</span>
            {product.originalPrice && (
              <span className="text-lg text-muted-foreground line-through">${product.originalPrice}</span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{product.description}</p>

          <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-card p-3">
              <Truck className="h-4 w-4 text-primary" />
              Free shipping over $75
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-card p-3">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Vendor verified
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <Button
              size="lg"
              className="flex-1"
              onClick={() => {
                add(product.id, 1);
                toast.success("Added to cart", { description: product.title });
              }}
            >
              Add to cart
            </Button>
            <Button size="lg" variant="outline">Save</Button>
          </div>

          <Tabs defaultValue="specs" className="mt-10">
            <TabsList>
              <TabsTrigger value="specs">Specs</TabsTrigger>
              <TabsTrigger value="reviews">AI Summary</TabsTrigger>
              <TabsTrigger value="qa">Ask AI</TabsTrigger>
            </TabsList>

            <TabsContent value="specs" className="mt-4">
              <dl className="divide-y divide-border rounded-xl border border-border bg-card">
                {Object.entries(product.specs as Record<string, string>).map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[1fr_2fr] gap-4 p-3 text-sm">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </TabsContent>

            <TabsContent value="reviews" className="mt-4 space-y-4">
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-primary">
                  <Sparkles className="h-3.5 w-3.5" /> AI-generated review summary
                </div>
                <p className="mt-2 text-sm leading-relaxed">
                  Based on {reviews.length} verified reviews, buyers consistently praise the {product.title.toLowerCase()} for its build quality and value. {negatives > 0 && "A small minority report durability or connectivity concerns."}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-success/10 p-3">
                    <div className="flex items-center gap-1 font-medium text-success-foreground"><ThumbsUp className="h-3.5 w-3.5" /> Pros</div>
                    <ul className="mt-1 list-disc pl-4 text-foreground/80">
                      <li>Excellent build quality ({positives} mentions)</li>
                      <li>Strong value for the price tier</li>
                      <li>Vendor backs it with a real warranty</li>
                    </ul>
                  </div>
                  <div className="rounded-lg bg-destructive/10 p-3">
                    <div className="flex items-center gap-1 font-medium text-destructive"><ThumbsDown className="h-3.5 w-3.5" /> Cons</div>
                    <ul className="mt-1 list-disc pl-4 text-foreground/80">
                      <li>Occasional firmware/quality nits</li>
                      <li>{negatives} negative reviews mention long-term issues</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {reviews.filter((r) => !r.flagged).map((r) => (
                  <div key={r.id} className="rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{r.author}</span>
                      <span>{r.date}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-3 w-3 ${i < r.rating ? "fill-accent text-accent" : "text-muted"}`} />
                      ))}
                    </div>
                    <div className="mt-1 text-sm font-medium">{r.title}</div>
                    <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="qa" className="mt-4 space-y-3">
              <div className="flex gap-2">
                <Input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask anything about this product…" />
                <Button onClick={askAI} size="icon"><Send className="h-4 w-4" /></Button>
              </div>
              <div className="space-y-2">
                {qa.map((entry, i) => (
                  <div key={i} className="rounded-xl border border-border bg-card p-3 text-sm">
                    <div className="font-medium">{entry.q}</div>
                    <div className="mt-1.5 flex gap-2 text-muted-foreground">
                      <Sparkles className="h-4 w-4 shrink-0 text-primary" />
                      <span>{entry.a}</span>
                    </div>
                  </div>
                ))}
                {qa.length === 0 && (
                  <p className="text-xs text-muted-foreground">The product agent answers from specs, reviews, and vendor docs.</p>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-xl font-semibold">Related in {product.category}</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {related.map((p) => (
              <Link key={p.id} to="/product/$id" params={{ id: p.id }} className="group rounded-xl border border-border bg-card p-3 transition-colors hover:border-primary/40">
                <img src={p.images[0]} alt={p.title} className="aspect-square w-full rounded-lg object-cover" />
                <div className="mt-2 text-sm font-medium">{p.title}</div>
                <div className="text-xs text-muted-foreground">${p.price}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function generateMockAnswer(product: { specs: Record<string, string>; title: string }, q: string) {
  const lower = q.toLowerCase();
  for (const [k, v] of Object.entries(product.specs)) {
    if (lower.includes(k.toLowerCase())) return `${k}: ${v}.`;
  }
  if (lower.includes("ship")) return "Ships within 1–2 business days from the vendor. Free shipping on orders over $75.";
  if (lower.includes("warranty") || lower.includes("guarantee")) return product.specs.Warranty ? `Backed by a ${product.specs.Warranty} warranty.` : "Vendor provides a standard 1-year warranty.";
  return `Based on the product specs, the ${product.title} is built to handle that use case. Check the Specs tab for full details.`;
}