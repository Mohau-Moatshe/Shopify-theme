import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useMemo } from "react";
import { fetchProducts } from "@/lib/shopify/client";
import { ProductCard } from "@/components/ProductCard";
import { ProductSearch } from "@/components/ProductSearch";
import { BackButton } from "@/components/BackButton";

const allProductsQuery = queryOptions({
  queryKey: ["products", "all"],
  queryFn: () => fetchProducts(100),
});

type ShopSearch = { category?: string };

export const Route = createFileRoute("/shop")({
  validateSearch: (raw: Record<string, unknown>): ShopSearch => {
    const c = typeof raw.category === "string" ? raw.category : undefined;
    return c ? { category: c } : {};
  },
  head: () => ({
    meta: [
      { title: "Shop all products — Pawbond" },
      { name: "description", content: "Browse our full catalog of premium pet supplies — food, toys, accessories and more." },
      { property: "og:title", content: "Shop all products — Pawbond" },
      { property: "og:description", content: "Browse our full catalog of premium pet supplies." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(allProductsQuery),
  component: ShopPage,
});

function ShopPage() {
  const { data: products } = useSuspenseQuery(allProductsQuery);
  const { category } = Route.useSearch();
  const navigate = useNavigate({ from: "/shop" });
  const filter = category ?? "All";

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => { if (p.node.productType) set.add(p.node.productType); });
    return ["All", ...Array.from(set).sort()];
  }, [products]);

  const filtered = filter === "All" ? products : products.filter((p) => p.node.productType === filter);

  const setFilter = (c: string) => {
    navigate({
      search: c === "All" ? {} : { category: c },
      replace: true,
    });
  };

  return (
    <div className="container mx-auto px-4 py-6 md:py-16">
      <BackButton fallbackTo="/" label="Back" />

      <header className="mt-6 mb-10">
        <span className="text-sm font-medium text-primary">{products.length} products</span>
        <h1 className="font-display text-5xl md:text-6xl mt-2">Shop everything</h1>
        <p className="mt-3 text-muted-foreground max-w-xl">Every product is hand-picked for quality, safety, and the unmistakable joy it brings to a pet's day.</p>
        <div className="mt-6"><ProductSearch products={products} /></div>
      </header>

      {categories.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-4 mb-8 -mx-4 px-4">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                filter === c
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:border-primary/40"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card/50 p-12 text-center">
          <h3 className="font-display text-2xl">No products found</h3>
          <p className="mt-2 text-muted-foreground">Try a different category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {filtered.map((p) => <ProductCard key={p.node.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
