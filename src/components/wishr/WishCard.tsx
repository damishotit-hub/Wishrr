import { Link } from "@tanstack/react-router";
import { daysLeft, initials, naira, timeAgo, wishCategoryLabel } from "@/lib/format";
import { ProgressMeter } from "./ProgressMeter";
import { WishVideoPlayer } from "./WishVideoPlayer";
import { MemberBadge } from "./MemberBadge";
import { UrgencyBadge } from "./UrgencyBadge";
import { FeaturedBadge } from "./FeaturedBadge";
import { VerifiedBadge } from "./VerifiedBadge";
import { WishThankYouNote } from "./WishThankYouNote";
import type { Wish } from "@/lib/queries";

export function WishCard({ wish, index = 0 }: { wish: Wish; index?: number }) {
  const raised = Number(wish.amount_raised);
  const goal = Number(wish.goal_amount);
  const remaining = Math.max(0, goal - raised);
  const left = daysLeft(wish.deadline);
  const fulfilled = wish.status === "fulfilled" || remaining === 0;

  return (
    <article
      className="wish-card card-frame reveal lift overflow-hidden"
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
    >
      {wish.image_url ? (
        <figure className="border-b border-line">
          <Link to="/wish/$id" params={{ id: wish.id }} className="block">
            <img
              src={wish.image_url}
              alt={wish.image_caption ?? wish.title}
              loading="lazy"
              className="aspect-[16/10] w-full object-cover"
            />
          </Link>
          {wish.image_caption ? (
            <figcaption className="border-t border-line bg-accent/60 px-4 py-2 text-[12px] font-semibold text-ink">
              {wish.image_caption}
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      <div className="relative p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="pill">{wishCategoryLabel(wish)}</span>
            <UrgencyBadge urgency={wish.urgency} />
            <FeaturedBadge featured={wish.is_featured} />
          </div>
          <span className="flex min-w-0 items-center gap-2 text-xs font-medium text-mute">
            {wish.is_anonymous ? (
              <span className="size-4 rounded-full bg-primary" />
            ) : (
              <span className="grid size-4 place-items-center rounded-full bg-ink text-[8px] font-semibold text-card">
                {initials(wish.creator_display_name)}
              </span>
            )}
            <span className="truncate">
              {wish.is_anonymous ? "Anonymous" : wish.creator_display_name}
            </span>
            <MemberBadge kind="receiver" />
            {!wish.is_anonymous ? <VerifiedBadge verified={wish.wisher_is_verified} /> : null}
          </span>
        </div>

        <h3 className="mt-4 font-display text-xl leading-snug">
          <Link to="/wish/$id" params={{ id: wish.id }} className="transition-colors hover:text-primary">
            {wish.title}
          </Link>
        </h3>

        {wish.summary ? (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-mute">{wish.summary}</p>
        ) : null}

        {fulfilled && wish.thank_you_note ? (
          <div className="mt-4">
            <WishThankYouNote note={wish.thank_you_note} />
          </div>
        ) : null}

        <div className="mt-4">
          <ProgressMeter raised={raised} goal={goal} />
        </div>
        <WishVideoPlayer path={wish.video_path} />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <span className="text-xs font-medium text-mute">
            {fulfilled ? "Fulfilled" : `${naira(remaining)} to go`}
            {left ? ` · ${left}` : ` · ${timeAgo(wish.created_at)}`}
          </span>
          <Link
            to="/wish/$id"
            params={{ id: wish.id }}
            className={
              fulfilled
                ? "press shrink-0 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground"
                : "press shrink-0 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
            }
          >
            {fulfilled ? "View wish" : "Help fulfill"}
          </Link>
        </div>
      </div>
    </article>
  );
}

export function WishCardSkeleton() {
  return (
    <div className="card-frame reveal p-5">
      <div className="h-5 w-24 shimmer rounded-full" />
      <div className="mt-4 h-5 w-3/4 shimmer rounded" />
      <div className="mt-2 h-4 w-full shimmer rounded" />
      <div className="mt-4 h-1.5 w-full shimmer rounded-full" />
      <div className="mt-4 h-8 w-full shimmer rounded" />
    </div>
  );
}
