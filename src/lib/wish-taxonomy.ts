export const URGENCY_OPTIONS = [
  { value: "urgent", label: "Urgent", description: "Needed now" },
  { value: "soon", label: "Soon", description: "In a few weeks" },
  { value: "flexible", label: "Flexible", description: "No fixed rush" },
] as const;

export type WishUrgency = (typeof URGENCY_OPTIONS)[number]["value"];

export const URGENCY_LABELS: Record<WishUrgency, string> = {
  urgent: "Urgent",
  soon: "Soon",
  flexible: "Flexible",
};

export function isWishUrgency(value: unknown): value is WishUrgency {
  return typeof value === "string" && URGENCY_OPTIONS.some((option) => option.value === value);
}
