import { event } from "../event/event";

const MARKS = 9;

/**
 * Progress as a trail of event icons (paw prints): marks light up with the
 * server's real percentage, and the ones still ahead ripple so a long step
 * never looks frozen. `progress` null = not known yet, all ripple.
 */
export default function ProgressTrail({ progress, className = "" }) {
  const Icon = event.progressIcon;
  const lit = Math.round(((progress ?? 0) / 100) * MARKS);

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress ?? undefined}
      aria-label="Making your portrait"
      className={`flex items-center justify-between w-full ${className}`}
    >
      {Array.from({ length: MARKS }, (_, i) => (
        // Left foot, right foot.
        <span key={i} className={i % 2 ? "translate-y-[45%]" : "-translate-y-[45%]"}>
          <Icon
            style={{ animationDelay: `${i * 0.16}s` }}
            className={`size-[min(7cqw,4.2cqh)] rotate-45 ${
              i < lit ? "text-brand fill-brand" : "text-brand-ink trail-ahead"
            }`}
          />
        </span>
      ))}
    </div>
  );
}
