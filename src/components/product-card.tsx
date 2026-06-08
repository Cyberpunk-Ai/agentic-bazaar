import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import type { Product } from "@/lib/mockData";
import { getVendor } from "@/lib/mockData";
import { Badge } from "@/components/ui/badge";

export function ProductCard({ p }: { p: Product }) {
  const vendor = getVendor(p.vendorId);
  const discount =
    p.originalPrice && p.originalPrice > p.price
      ? Math.round((1 - p.price / p.originalPrice) * 100)
      : null;
  return (
    <Link
      to="/product/$id"
      params={{ id: p.id }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={p.images[0]}
          alt={p.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {discount && (
          <Badge className="absolute left-3 top-3 bg-accent text-accent-foreground">−{discount}%</Badge>
        )}
        {p.stock < 10 && (
          <Badge className="absolute right-3 top-3 bg-destructive/90 text-destructive-foreground">
            Only {p.stock} left
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{vendor?.name}</div>
        <div className="line-clamp-2 text-sm font-medium leading-snug">{p.title}</div>
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-semibold">${p.price}</span>
            {p.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">${p.originalPrice}</span>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3.5 w-3.5 fill-accent text-accent" />
            {p.rating} <span className="opacity-60">({p.reviewCount})</span>
          </div>
        </div>
      </div>
    </Link>
  );
}