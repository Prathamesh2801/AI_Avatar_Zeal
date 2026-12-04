import { event } from "../event/event";

/**
 * The top of every screen: the event logo centred, partner logos in the
 * top-right corner. Sized in container units so it is the same share of the
 * stage on every screen. `large` is the start screen.
 *
 * Partner logos sit top-right rather than in a footer: on a tall kiosk the
 * top is at eye level and the bottom is where the buttons are, so a footer
 * goes unseen. They stack downwards, so more sponsors never crowd the centre
 * logo.
 */
export default function BrandHeader({ large = false }) {
  return (
    // view-transition-name: the same name on every screen means the logo and
    // partner corner hold still (or shrink smoothly, Start → others) during
    // page transitions instead of wiping with the content.
    <div
      className="relative w-full shrink-0 flex flex-col items-center pt-[3.5cqh] pointer-events-none"
    >
      <img
        src={event.logo}
        alt={event.name}
        className={`h-auto select-none [view-transition-name:brand-logo] ${large ? "w-[50cqw]" : "w-[38cqw]"}`}
      />
      {large && (
        <p className="mt-[1cqh] text-brand font-extrabold italic uppercase tracking-wider text-[1.6cqh]">
          {event.text.tagline}
        </p>
      )}

      {event.partnerLogos.length > 0 && (
        <div className="absolute top-[2.5cqh] right-[3cqw] [view-transition-name:partners] flex flex-col items-end gap-[1.2cqh]">
          {event.partnerLogos.map((p) => (
            <img
              key={p.alt}
              src={p.src}
              alt={p.alt}
              className={`w-auto max-w-[14cqw] object-contain select-none ${
                large ? "h-[6cqh]" : "h-[5cqh]"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
