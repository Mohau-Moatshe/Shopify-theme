import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/BackButton";
import { Heart, Sparkles, Leaf } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Pawbond — Our story" },
      { name: "description", content: "Pawbond was built on a simple idea: every pet deserves products as thoughtful as the bond they share with you." },
      { property: "og:title", content: "About Pawbond — Our story" },
      { property: "og:description", content: "Pawbond was built on a simple idea: every pet deserves products as thoughtful as the bond they share with you." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-6 md:py-24 max-w-3xl">
      <BackButton fallbackTo="/" label="Back" />

      <div className="mt-6">
      <span className="text-sm font-medium text-primary">Our story</span>
      <h1 className="font-display text-5xl md:text-6xl mt-2 leading-[1]">Made for the bond between you and your best friend.</h1>
      <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
        Pawbond started where most great things do — at home, surrounded by the pets who became family.
        We were tired of generic, over-marketed pet aisles, so we built the store we wished existed: a tightly
        curated selection of food, toys, and gear that we'd genuinely give to our own.
      </p>

      <div className="mt-12 grid sm:grid-cols-3 gap-6">
        {[
          { icon: Heart, title: "Pet-first", desc: "Every product earns its place through real-world testing." },
          { icon: Sparkles, title: "Quality, always", desc: "Premium materials and trusted brands only." },
          { icon: Leaf, title: "Thoughtful", desc: "Better for pets, kinder to the planet." },
        ].map((v) => (
          <div key={v.title} className="rounded-2xl border border-border/60 bg-card p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary mb-3">
              <v.icon className="h-5 w-5" />
            </span>
            <h3 className="font-display text-xl">{v.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{v.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-14">
        <Button asChild size="lg" className="rounded-full">
          <Link to="/shop">Explore the shop</Link>
        </Button>
      </div>
      </div>
    </div>
  );
}
