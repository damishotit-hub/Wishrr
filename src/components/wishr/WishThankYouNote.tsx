import { Heart, Quote } from "lucide-react";

export function WishThankYouNote({ note }: { note: string }) {
  return (
    <figure className="wish-card__thanks" aria-label="A thank-you from the wisher">
      <span className="wish-card__quote" aria-hidden="true">
        <Quote className="size-4" />
      </span>
      <div className="min-w-0">
        <figcaption className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink">
          A thank-you from the wisher
          <Heart className="size-3.5 fill-current" aria-hidden="true" />
        </figcaption>
        <blockquote className="mt-2 line-clamp-4 whitespace-pre-line text-sm font-medium leading-relaxed text-ink/85">
          “{note}”
        </blockquote>
      </div>
    </figure>
  );
}
