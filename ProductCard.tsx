import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";
import { type ShopifyProduct } from "@/lib/shopify/client";
import { setReturnTo, deriveReturnLabel } from "@/lib/returnTo";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const { node } = product;
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const variant = node.variants.edges[0]?.node;
  const img = node.images.edges[0]?.node;
  const price = parseFloat(node.priceRange.minVariantPrice.amount);
  const compareAt = variant?.compareAtPrice ? parseFloat(variant.compareAtPrice.amount) : null;
  const hasSale = compareAt != null && compareAt > price;


  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!variant) return;
    await addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions || [],
    });
    toast.success("Added to bag", { description: node.title, position: "top-center" });
  };

  return (
    <Link
      to="/product/$handle"
      params={{ handle: node.handle }}
      onClick={() => {
        if (typeof window !== "undefined") {
          const { pathname, search } = window.location;
          if (pathname.startsWith("/shop") || pathname.startsWith("/categories")) {
            setReturnTo({ path: `${pathname}${search}`, label: deriveReturnLabel(pathname, search) });
          }
        }
      }}
      className="group block rounded-2xl overflow-hidden bg-card border border-border/60 transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
    >
      <div className="aspect-square overflow-hidden bg-muted relative">
        {img ? (
          <img
            src={img.url}
            alt={img.altText ?? node.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full bg-muted" />
        )}
        {variant && !variant.availableForSale && (
          <span className="absolute top-3 left-3 text-xs font-medium px-2 py-1 rounded-full bg-background/90 text-foreground">Sold out</span>
        )}
        {hasSale && variant?.availableForSale && (
          <span className="absolute top-3 left-3 text-xs font-semibold px-2 py-1 rounded-full bg-primary text-primary-foreground">
            Sale
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col gap-2">
        {node.productType && (
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">{node.productType}</span>
        )}
        <h3 className="font-medium leading-tight line-clamp-2 min-h-[2.5rem]">{node.title}</h3>
        <div className="flex items-center justify-between pt-1">
          <span className="flex items-baseline gap-2">
            <span className="font-display text-lg tabular-nums">${price.toFixed(2)}</span>
            {hasSale && (
              <span className="text-xs text-muted-foreground line-through tabular-nums">${compareAt!.toFixed(2)}</span>
            )}
          </span>

          <Button
            size="icon"
            variant="ghost"
            className="h-9 w-9 rounded-full bg-primary/10 hover:bg-primary hover:text-primary-foreground transition-colors"
            onClick={handleAdd}
            disabled={isLoading || !variant?.availableForSale}
            aria-label="Add to bag"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </Link>
  );
}
