import { BadgeCheck } from "lucide-react";

export function VerifiedBadge({ verified }: { verified: boolean | undefined }) {
  if (!verified) return null;
  return <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-success" title="Member reviewed by the Wishr team. Not a guarantee of a wish or payment."><BadgeCheck className="size-4" aria-hidden="true" /><span className="sr-only">Verified member</span></span>;
}