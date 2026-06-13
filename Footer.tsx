import { PawPrint } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Footer() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setEmail("");
      toast.success("You're in!", { description: "Watch your inbox for new collections and exclusive offers." });
    }, 500);
  };

  return (
    <footer className="border-t border-border/60 mt-24">
      {/* Newsletter */}
      <div className="bg-muted/40 border-b border-border/60">
        <div className="container mx-auto px-4 py-14 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="text-sm font-medium text-primary">Stay in the loop</span>
            <h3 className="font-display text-3xl md:text-4xl mt-2">Subscribe to our emails</h3>
            <p className="mt-2 text-muted-foreground">Be the first to know about new collections and exclusive offers.</p>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full gap-2">
            <Input
              type="email"
              required
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 rounded-full px-5 bg-background"
            />
            <Button type="submit" size="lg" className="h-12 rounded-full px-6" disabled={submitting}>
              {submitting ? "Joining…" : "Join"}
            </Button>
          </form>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <PawPrint className="h-3.5 w-3.5" />
          </span>
          <span className="font-display text-lg">pawbond</span>
        </div>
        <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Pawbond. Made with love for pets.</p>
      </div>
    </footer>
  );
}
