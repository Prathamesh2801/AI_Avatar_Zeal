import { motion } from "framer-motion";
import { event } from "../event/event";

/**
 * Event logo plus a checkered strip. Sized in container units so it is the
 * same share of the stage on every screen. `large` is the start screen.
 */
export default function BrandHeader({ large = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="shrink-0 flex flex-col items-center pt-[3.5cqh] pointer-events-none"
    >
      <img
        src={event.logo}
        alt={event.name}
        className={`h-auto select-none ${large ? "w-[62cqw]" : "w-[38cqw]"}`}
      />
      {large && (
        <p className="mt-[1cqh] text-brand font-extrabold italic uppercase tracking-wider text-[1.6cqh]">
          {event.text.tagline}
        </p>
      )}
    </motion.div>
  );
}
