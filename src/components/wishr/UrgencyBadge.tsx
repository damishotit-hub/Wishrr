import { CalendarClock, Clock3, Zap } from "lucide-react";
import { isWishUrgency, URGENCY_LABELS } from "@/lib/wish-taxonomy";

export function UrgencyBadge({ urgency }: { urgency: string | null | undefined }) {
  const value = isWishUrgency(urgency) ? urgency : "flexible";
  const Icon = value === "urgent" ? Zap : value === "soon" ? Clock3 : CalendarClock;
  const tone = value === "urgent"
    ? "border-destructive/20 bg-destructive/10 text-destructive"
    : value === "soon"
      ? "border-line bg-accent text-accent-foreground"
      : "border-line bg-secondary text-secondary-foreground";

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold leading-none ${tone}`}>
      <Icon aria-hidden="true" className="size-3" strokeWidth={2.2} />
      {URGENCY_LABELS[value]}
    </span>
  );
}
