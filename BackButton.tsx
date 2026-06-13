import { Link, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  fallbackTo?: string;
  label?: string;
}

export function BackButton({ fallbackTo = "/shop", label = "Back" }: BackButtonProps) {
  const router = useRouter();

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
    } else {
      router.navigate({ to: fallbackTo });
    }
  };

  return (
    <Link
      to={fallbackTo}
      onClick={handleBack}
      className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border hover:border-foreground/30 transition-colors">
        <ArrowLeft className="h-4 w-4" />
      </span>
      {label}
    </Link>
  );
}
