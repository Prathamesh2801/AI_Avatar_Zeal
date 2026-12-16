import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { templates } from "../event/templates";

const HOLD_MS = 3200; // how long each template stays before the next wipe
const WIPE_S = 0.9;

// The visible area during a wipe: a slanted edge moving left → right, so the
// reveal matches the slant of the stripe that leads it.
const HIDDEN = "polygon(0% 0%, 0% 0%, -20% 100%, -20% 100%)";
const SHOWN = "polygon(0% 0%, 120% 0%, 100% 100%, -20% 100%)";

/**
 * Start-screen hero: shows every template in turn, so each guest sees the
 * look they can get. Each new one is revealed by a brand-coloured stripe
 * sweeping across (a car going past). Works for any number of templates.
 *
 * Layers: the previous template sits underneath, the current one wipes in
 * over it. The first image is also rendered invisibly in normal flow, purely
 * to give the box the art's own aspect ratio.
 */
export default function TemplateShowcase() {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const count = templates.length;

  useEffect(() => {
    if (count < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), HOLD_MS);
    return () => clearInterval(t);
  }, [count]);

  if (!count) return null;
  const current = templates[index];
  const previous = templates[(index - 1 + count) % count];
  const wipe = { duration: reduceMotion ? 0 : WIPE_S, ease: [0.7, 0, 0.3, 1] };

  return (
    <div className="relative max-h-full max-w-full rounded-[2cqh] overflow-hidden ring-2 ring-brand/70 shadow-[0_0_6cqh_var(--color-brand-glow)]">
      {/* Sizer: the first template's aspect; art of another shape is cropped to it. */}
      <img src={templates[0].image} alt="" className="invisible block max-h-full max-w-full" />

      <img src={previous.image} alt="" className="absolute inset-0 size-full object-cover" />

      <motion.img
        key={current.id}
        src={current.image}
        alt={current.name}
        initial={{ clipPath: index === 0 && !reduceMotion ? SHOWN : HIDDEN }}
        animate={{ clipPath: SHOWN }}
        transition={wipe}
        // Same name as this template's card on the next screen, so tapping
        // Start flies the driver on show into its card.
        style={{ viewTransitionName: `tpl-${current.id}` }}
        className="absolute inset-0 size-full object-cover"
      />

      {/* The stripe leading the wipe edge. */}
      <motion.div
        key={`stripe-${current.id}`}
        initial={{ left: "-25%" }}
        animate={{ left: "115%" }}
        transition={wipe}
        className="absolute -top-[10%] -bottom-[10%] w-[7%] -skew-x-[11deg] bg-brand shadow-[0_0_4cqh_var(--color-brand-glow)]"
      />

      {/* Which template is showing; a long row of dots says nothing. */}
      {count > 1 && count <= 8 && (
        <div className="absolute bottom-[1.5cqh] inset-x-0 flex justify-center gap-[1cqw]">
          {templates.map((t, i) => (
            <span
              key={t.id}
              className={`h-[0.6cqh] rounded-full transition-all duration-300 ${
                i === index ? "w-[6cqw] bg-brand" : "w-[2cqw] bg-white/50"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
