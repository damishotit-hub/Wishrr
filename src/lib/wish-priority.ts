export type PrioritizedWish = { is_featured: boolean; urgency: string; created_at: string };

export function wishPriority(wish: Pick<PrioritizedWish, "is_featured" | "urgency">) {
  return (wish.is_featured ? 2 : 0) + (wish.urgency === "urgent" ? 1 : 0);
}

export function compareWishPriority(a: PrioritizedWish, b: PrioritizedWish) {
  return wishPriority(b) - wishPriority(a) || b.created_at.localeCompare(a.created_at);
}