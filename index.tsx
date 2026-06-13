import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { fetchProducts } from "@/lib/shopify/client";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, Truck, ShieldCheck, Heart } from "lucide-react";
import heroPets from "@/assets/hero-pets.jpg";

const productsQuery = queryOptions({
  queryKey: ["products", "featured"],
  queryFn: () => fetchProducts(8),
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pawbond — Premium supplies for pets you love" },
      { name: "description", content: "Thoughtfully curated food, toys, and gear for dogs and cats. Free shipping on orders over $50." },
      { property: "og:title", content: "Pawbond — Premium supplies for pets you love" },
      { property: "og:description", content: "Thoughtfully curated food, toys, and gear for dogs and cats." },
      { property: "og:image", content: heroPets },
      { name: "twitter:image", content: heroPets },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: HomePage,
});

function HomePage() {
  const { data: products } = useSuspenseQuery(productsQuery);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 pt-12 pb-16 md:pt-20 md:pb-24 grid md:grid-cols-2 gap-10 items-center">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Free shipping on $50+
            </span>
            <h1 className="font-display text-5xl md:text-7xl leading-[0.95] mt-5">
              Built on the <em className="italic text-primary">bond</em> between you and your pet.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-md">
              Carefully curated food, toys, and everyday essentials — for the furry, feathered, and finned members of your family.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full text-base">
                <Link to="/shop">Shop all products <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full text-base bg-background">
                <Link to="/categories">Browse categories</Link>
              </Button>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-8 bg-accent/40 rounded-[3rem] -rotate-2" aria-hidden />
            <img src={heroPets} alt="A puppy and kitten cuddled together" className="relative rounded-[2.5rem] aspect-[4/3] object-cover w-full shadow-2xl shadow-primary/10" />
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="border-y border-border/60 bg-card/50">
        <div className="container mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Truck, title: "Free shipping over $50", desc: "Fast delivery, no surprises." },
            { icon: ShieldCheck, title: "Vet-approved picks", desc: "Every product, thoughtfully vetted." },
            { icon: Heart, title: "Loved by 10k+ pets", desc: "Trusted by happy households." },
          ].map((v) => (
            <div key={v.title} className="flex items-start gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary flex-shrink-0">
                <v.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-medium">{v.title}</h3>
                <p className="text-sm text-muted-foreground">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="text-sm text-primary font-medium">Best sellers</span>
            <h2 className="font-display text-4xl md:text-5xl mt-2">Tail-wagging favorites</h2>
          </div>
          <Link to="/shop" className="hidden md:inline-flex items-center gap-1 text-sm font-medium hover:text-primary transition-colors">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {products.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((p) => <ProductCard key={p.node.id} product={p} />)}
          </div>
        )}
      </section>
    </>
  );
}

function EmptyState() {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card/50 p-12 text-center">
      <h3 className="font-display text-2xl">No products found</h3>
      <p className="mt-2 text-muted-foreground">Add products from your Shopify admin to see them here.</p>
    </div>
  );
}
