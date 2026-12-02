import { Star } from "lucide-react";

export function FeaturedBadge({ featured }: { featured: boolean }) {
  if (!featured) return null;
  return <span className="inline-flex items-center gap-1 rounded-full border border-accent-foreground/20 bg-accent px-2.5 py-1 text-[10px] font-bold leading-none text-accent-foreground"><Star className="size-3" aria-hidden="true" />Featured</span>;
}