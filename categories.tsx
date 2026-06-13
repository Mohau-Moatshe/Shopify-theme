import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useMemo } from "react";
import { fetchProducts } from "@/lib/shopify/client";
import { ProductSearch } from "@/components/ProductSearch";
import { BackButton } from "@/components/BackButton";

const productsQuery = queryOptions({
  queryKey: ["products", "all"],
  queryFn: () => fetchProducts(100),
});

export const Route = createFileRoute("/categories")({
  head: () => ({
    meta: [
      { title: "Categories — Pawbond" },
      { name: "description", content: "Explore Pawbond categories — food, toys, accessories, grooming, and more." },
      { property: "og:title", content: "Categories — Pawbond" },
      { property: "og:description", content: "Explore Pawbond categories — food, toys, accessories, grooming, and more." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { data: products } = useSuspenseQuery(productsQuery);

  const categories = useMemo(() => {
    const map = new Map<string, { count: number; image: string | null }>();
    for (const p of products) {
      const type = p.node.productType || "Other";
      const entry = map.get(type) ?? { count: 0, image: null };
      entry.count += 1;
      if (!entry.image) entry.image = p.node.images.edges[0]?.node.url ?? null;
      map.set(type, entry);
    }
    return Array.from(map.entries())
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.count - a.count);
  }, [products]);

  return (
    <div className="container mx-auto px-4 py-6 md:py-16">
      <BackButton fallbackTo="/" label="Back" />

      <header className="mt-6 mb-12 max-w-2xl">
        <span className="text-sm font-medium text-primary">Shop by category</span>
        <h1 className="font-display text-5xl md:text-6xl mt-2">Find what they'll love</h1>
        <p className="mt-3 text-muted-foreground">From mealtime to playtime, find exactly what your pet needs.</p>
        <div className="mt-6"><ProductSearch products={products} /></div>
      </header>

      {categories.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card/50 p-12 text-center">
          <h3 className="font-display text-2xl">No categories yet</h3>
          <p className="mt-2 text-muted-foreground">Add product types in your Shopify admin to populate this page.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((c, i) => (
            <Link
              key={c.name}
              to="/shop"
              className={`group relative overflow-hidden rounded-3xl bg-card border border-border/60 transition-all hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 ${
                i % 5 === 0 ? "sm:col-span-2" : ""
              }`}
            >
              <div className={`relative ${i % 5 === 0 ? "aspect-[2/1]" : "aspect-[4/3]"} bg-muted overflow-hidden`}>
                {c.image && <img src={c.image} alt={c.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <h3 className="font-display text-3xl">{c.name}</h3>
                  <p className="text-sm opacity-90 mt-1">{c.count} product{c.count !== 1 ? "s" : ""}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
