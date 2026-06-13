import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { Fragment, useEffect, useMemo, useState } from "react";
import { fetchProductByHandle, type ShopifyProduct } from "@/lib/shopify/client";
import { useCartStore } from "@/stores/cartStore";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/BackButton";
import { getReturnTo, type ReturnTo } from "@/lib/returnTo";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Loader2, Minus, Plus, ShoppingBag, Check, Star, Truck, Shield, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";

const productQuery = (handle: string) =>
  queryOptions({
    queryKey: ["product", handle],
    queryFn: async (): Promise<ShopifyProduct> => {
      const p = await fetchProductByHandle(handle);
      if (!p) throw notFound();
      return p;
    },
  });

export const Route = createFileRoute("/product/$handle")({
  head: ({ loaderData }: { loaderData?: ShopifyProduct }) => {
    const node = loaderData?.node;
    const img = node?.images.edges[0]?.node.url;
    return {
      meta: [
        { title: node ? `${node.title} — Pawbond` : "Product — Pawbond" },
        { name: "description", content: node?.description?.slice(0, 160) ?? "Premium pet supplies from Pawbond." },
        { property: "og:title", content: node ? `${node.title} — Pawbond` : "Product — Pawbond" },
        { property: "og:description", content: node?.description?.slice(0, 160) ?? "Premium pet supplies from Pawbond." },
        ...(img ? [{ property: "og:image", content: img }, { name: "twitter:image", content: img }] : []),
      ],
    };
  },
  loader: ({ context, params }) => context.queryClient.ensureQueryData(productQuery(params.handle)),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="container mx-auto px-4 py-24 text-center">
      <h1 className="font-display text-4xl">Product not found</h1>
      <p className="mt-2 text-muted-foreground">It may have been moved or sold out.</p>
      <Link to="/shop" className="mt-6 inline-flex text-primary hover:underline">Back to shop</Link>
    </div>
  ),
  errorComponent: () => (
    <div className="container mx-auto px-4 py-24 text-center">
      <h1 className="font-display text-3xl">Couldn't load this product</h1>
      <Link to="/shop" className="mt-4 inline-flex text-primary hover:underline">Back to shop</Link>
    </div>
  ),
});

/** Pseudo-stable "reviews" derived from product id so it doesn't change between renders. */
function deriveReviewStats(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const count = 120 + (h % 380); // 120–499
  const ratingTenths = 45 + (h % 5); // 4.5–4.9
  return { count, rating: ratingTenths / 10 };
}

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

const SAMPLE_REVIEWS = [
  { name: "Tina", text: "I have two cats, and this has been a game changer. Easy to use and my pets stay calm. Highly recommend!" },
  { name: "Anna", text: "Works great on thick fur and the battery life is impressive — I can groom both my pets without recharging." },
  { name: "Tom", text: "Quiet operation made a big difference for my anxious dog. The sleek design is a nice bonus too!" },
];

function ProductPage() {
  const { handle } = Route.useParams();
  const { data } = useSuspenseQuery(productQuery(handle));
  const node = data.node;

  const [variantId, setVariantId] = useState(node.variants.edges[0]?.node.id ?? "");
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);

  const [returnTo, setReturnToState] = useState<ReturnTo | null>(null);
  useEffect(() => { setReturnToState(getReturnTo()); }, []);

  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const checkoutUrl = useCartStore((s) => s.checkoutUrl);

  const variant = node.variants.edges.find((v) => v.node.id === variantId)?.node ?? node.variants.edges[0]?.node;
  const images = node.images.edges;

  const price = parseFloat(variant?.price.amount ?? node.priceRange.minVariantPrice.amount);
  const compareAt = variant?.compareAtPrice ? parseFloat(variant.compareAtPrice.amount) : null;
  const hasSale = compareAt != null && compareAt > price;
  const savings = hasSale ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

  const reviews = useMemo(() => deriveReviewStats(node.id), [node.id]);

  const eta = useMemo(() => {
    const start = new Date();
    start.setDate(start.getDate() + 4);
    const end = new Date();
    end.setDate(end.getDate() + 9);
    return { start: formatDate(start), end: formatDate(end) };
  }, []);

  const handleAdd = async () => {
    if (!variant) return;
    await addItem({
      product: { node },
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: qty,
      selectedOptions: variant.selectedOptions || [],
    });
    toast.success("Added to bag", { description: node.title, position: "top-center" });
  };

  const handleBuyNow = async () => {
    await handleAdd();
    const url = useCartStore.getState().checkoutUrl ?? checkoutUrl;
    if (url) window.location.href = url;
  };

  const breadcrumbs = (() => {
    const items: { label: string; to?: string; search?: Record<string, string> }[] = [
      { label: "Home", to: "/" },
    ];
    if (returnTo) {
      try {
        const url = new URL(returnTo.path, "http://localhost");
        if (url.pathname.startsWith("/shop")) {
          items.push({ label: "Shop", to: "/shop" });
          const category = url.searchParams.get("category");
          if (category && category !== "All") {
            items.push({ label: category, to: "/shop", search: { category } });
          }
        } else if (url.pathname.startsWith("/categories")) {
          items.push({ label: "Categories", to: "/categories" });
        } else {
          items.push({ label: "Shop", to: "/shop" });
        }
      } catch {
        items.push({ label: "Shop", to: "/shop" });
      }
    } else {
      items.push({ label: "Shop", to: "/shop" });
      if (node.productType) {
        items.push({ label: node.productType, to: "/shop", search: { category: node.productType } });
      }
    }
    items.push({ label: node.title });
    return items;
  })();

  return (
    <div className="container mx-auto px-4 py-6 md:py-12">
      <BackButton fallbackTo={returnTo?.path ?? "/shop"} label={returnTo?.label ?? "Back to shop"} />

      <Breadcrumb className="mt-4">
        <BreadcrumbList>
          {breadcrumbs.map((item, i) => (
            <Fragment key={item.label + i}>
              {i > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                {item.to ? (
                  <BreadcrumbLink asChild>
                    <Link to={item.to} {...(item.search ? { search: item.search as any } : {})}>
                      {item.label}
                    </Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16 mt-6">
        {/* Gallery */}
        <div>
          <div className="aspect-square rounded-3xl overflow-hidden bg-muted relative">
            {hasSale && (
              <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold tracking-wide">
                Save {savings}%
              </span>
            )}
            {images[activeImg] && (
              <img src={images[activeImg].node.url} alt={images[activeImg].node.altText ?? node.title} className="h-full w-full object-cover" />
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-2">
              {images.slice(0, 5).map((img, i) => (
                <button
                  key={img.node.url}
                  onClick={() => setActiveImg(i)}
                  className={`aspect-square rounded-xl overflow-hidden bg-muted border-2 transition-colors ${i === activeImg ? "border-primary" : "border-transparent"}`}
                >
                  <img src={img.node.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="md:sticky md:top-24 md:self-start">
          {node.productType && (
            <span className="text-xs uppercase tracking-wider text-primary font-medium">{node.productType}</span>
          )}
          <h1 className="font-display text-4xl md:text-5xl mt-2 leading-tight">{node.title}</h1>

          {/* Rating */}
          <a href="#reviews" className="mt-3 flex items-center gap-2 group">
            <span className="flex items-center gap-0.5 text-primary">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-4 w-4 ${i < Math.round(reviews.rating) ? "fill-current" : ""}`} />
              ))}
            </span>
            <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
              {reviews.rating.toFixed(1)} · {reviews.count} reviews
            </span>
          </a>

          {/* Price */}
          <div className="mt-4 flex items-baseline gap-3 flex-wrap">
            <span className="font-display text-3xl tabular-nums">${price.toFixed(2)}</span>
            {hasSale && (
              <>
                <span className="text-lg text-muted-foreground line-through tabular-nums">${compareAt!.toFixed(2)}</span>
                <span className="text-xs font-semibold px-2 py-1 rounded-full bg-destructive/10 text-destructive">
                  −{savings}%
                </span>
              </>
            )}
          </div>

          {/* Feature badges */}
          <div className="mt-5 flex flex-wrap gap-2">
            {["⚡ Premium quality", "🐾 Pet-tested", "✨ Loved by 1000+"].map((b) => (
              <span key={b} className="text-xs font-medium px-3 py-1.5 rounded-full bg-muted text-foreground/80">
                {b}
              </span>
            ))}
          </div>

          {node.description && (
            <div className="prose prose-sm mt-6 text-muted-foreground max-w-none whitespace-pre-line leading-relaxed">
              {node.description}
            </div>
          )}

          {/* Variant options */}
          {node.options.map((opt) => {
            if (opt.values.length <= 1) return null;
            return (
              <div key={opt.name} className="mt-6">
                <h3 className="text-sm font-medium mb-2">{opt.name}</h3>
                <div className="flex flex-wrap gap-2">
                  {node.variants.edges.map((v) => {
                    const value = v.node.selectedOptions.find((o) => o.name === opt.name)?.value;
                    if (!value) return null;
                    const isSelected = v.node.id === variantId;
                    return (
                      <button
                        key={v.node.id}
                        onClick={() => setVariantId(v.node.id)}
                        className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                          isSelected ? "bg-foreground text-background border-foreground" : "bg-card border-border hover:border-foreground/40"
                        }`}
                      >
                        {value}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Qty + add */}
          <div className="mt-8 flex items-center gap-3">
            <div className="flex items-center border border-border rounded-full">
              <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full" onClick={() => setQty(Math.max(1, qty - 1))}>
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-10 text-center tabular-nums font-medium">{qty}</span>
              <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full" onClick={() => setQty(qty + 1)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <Button size="lg" variant="outline" className="flex-1 rounded-full h-11" onClick={handleAdd} disabled={isLoading || !variant?.availableForSale}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                <>
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  {variant?.availableForSale ? "Add to cart" : "Sold out"}
                </>
              )}
            </Button>
          </div>

          {/* Buy it now */}
          <Button
            size="lg"
            className="mt-3 w-full rounded-full h-11"
            onClick={handleBuyNow}
            disabled={isLoading || !variant?.availableForSale}
          >
            Buy it now
          </Button>

          {/* Delivery ETA */}
          <div className="mt-5 rounded-2xl border border-border/60 bg-card p-4 flex items-start gap-3">
            <Truck className="h-5 w-5 mt-0.5 text-primary shrink-0" />
            <p className="text-sm">
              Get it between <span className="font-semibold">{eta.start}</span> and{" "}
              <span className="font-semibold">{eta.end}</span>.
            </p>
          </div>

          <ul className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <li className="flex items-center gap-2 text-muted-foreground"><Truck className="h-4 w-4 text-primary" /> Free over $50</li>
            <li className="flex items-center gap-2 text-muted-foreground"><RotateCcw className="h-4 w-4 text-primary" /> 30-day returns</li>
            <li className="flex items-center gap-2 text-muted-foreground"><Shield className="h-4 w-4 text-primary" /> Secure checkout</li>
          </ul>

          {/* Payment methods */}
          <div className="mt-6">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Secure payment</p>
            <div className="flex flex-wrap gap-1.5">
              {["Visa", "Mastercard", "Amex", "PayPal", "Apple Pay", "Google Pay", "Shop Pay", "Klarna"].map((m) => (
                <span key={m} className="text-[10px] font-semibold px-2 py-1 rounded-md bg-muted text-foreground/70">{m}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Comparison table */}
      <section className="mt-20 md:mt-28">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-sm font-medium text-primary">Why Pawbond</span>
          <h2 className="font-display text-3xl md:text-4xl mt-2">The Pawbond difference</h2>
          <p className="mt-3 text-muted-foreground">
            We obsess over quality, safety, and joy — so you don't have to compromise.
          </p>
        </div>
        <div className="mt-10 max-w-3xl mx-auto rounded-3xl border border-border/60 bg-card overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto] text-sm">
            <div className="p-4 font-semibold border-b border-border/60">Feature</div>
            <div className="p-4 font-semibold border-b border-border/60 text-center min-w-24">Pawbond</div>
            <div className="p-4 font-semibold border-b border-border/60 text-center min-w-24 text-muted-foreground">Others</div>
            {[
              "Premium materials",
              "Quiet & easy to use",
              "Vet & pet-parent approved",
              "Free shipping over $50",
              "30-day happy-pet returns",
            ].map((feat, i, arr) => (
              <Fragment key={feat}>
                <div className={`p-4 ${i < arr.length - 1 ? "border-b border-border/40" : ""}`}>{feat}</div>
                <div className={`p-4 text-center ${i < arr.length - 1 ? "border-b border-border/40" : ""}`}>
                  <Check className="h-5 w-5 text-primary mx-auto" />
                </div>
                <div className={`p-4 text-center text-muted-foreground ${i < arr.length - 1 ? "border-b border-border/40" : ""}`}>
                  <X className="h-5 w-5 mx-auto opacity-50" />
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="mt-20 md:mt-28">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="text-sm font-medium text-primary">Loved by pet parents</span>
            <h2 className="font-display text-3xl md:text-4xl mt-2">{reviews.rating.toFixed(1)} out of 5</h2>
            <div className="mt-2 flex items-center gap-2 text-primary">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-4 w-4 ${i < Math.round(reviews.rating) ? "fill-current" : "opacity-30"}`} />
              ))}
              <span className="text-sm text-muted-foreground">Based on {reviews.count} reviews</span>
            </div>
          </div>
        </div>

        <div className="mt-8 grid md:grid-cols-3 gap-4">
          {SAMPLE_REVIEWS.map((r) => (
            <div key={r.name} className="rounded-2xl border border-border/60 bg-card p-5">
              <div className="flex items-center gap-1 text-primary">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-foreground/80">"{r.text}"</p>
              <p className="mt-4 text-sm font-medium">{r.name}</p>
              <p className="text-xs text-muted-foreground">Verified buyer</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-20 md:mt-28 max-w-3xl mx-auto">
        <div className="text-center">
          <span className="text-sm font-medium text-primary">Got questions?</span>
          <h2 className="font-display text-3xl md:text-4xl mt-2">Frequently asked</h2>
        </div>
        <Accordion type="single" collapsible className="mt-8">
          <AccordionItem value="q1">
            <AccordionTrigger>How long does shipping take?</AccordionTrigger>
            <AccordionContent>
              Most orders ship within 1–2 business days and arrive in 4–9 days. Orders over $50 ship free.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="q2">
            <AccordionTrigger>What's your return policy?</AccordionTrigger>
            <AccordionContent>
              We offer 30-day happy-pet returns. If your pet isn't smitten, send it back for a full refund — no questions asked.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="q3">
            <AccordionTrigger>Is this product safe for both cats and dogs?</AccordionTrigger>
            <AccordionContent>
              Yes. Every Pawbond product is designed and tested for both cats and dogs, with pet-safe materials throughout.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="q4">
            <AccordionTrigger>How do I track my order?</AccordionTrigger>
            <AccordionContent>
              You'll get a tracking link by email as soon as your order ships. Need help? Reply to that email and we'll jump on it.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
    </div>
  );
}
