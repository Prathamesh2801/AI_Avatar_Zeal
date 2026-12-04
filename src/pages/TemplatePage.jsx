import { useState } from "react";
import { useFlowNavigate } from "../hooks/useFlowNavigate";
import { motion } from "framer-motion";
import { ArrowLeft, Check, ChevronRight } from "lucide-react";
import { templates } from "../event/templates";
import PageShell from "../components/PageShell";
import PillButton from "../components/PillButton";
import { event } from "../event/event";

// Select, then confirm with Next — a public touchscreen gets stray taps, so a
// single tap shouldn't start the camera.
export default function TemplatePage() {
  const go = useFlowNavigate();
  const [selected, setSelected] = useState(null);

  return (
    <PageShell className="px-[7cqw] pb-[4cqh]">
      <h2 className="mt-[3cqh] text-center font-extrabold italic text-[4cqh]">
        {event.text.chooseTitle}
      </h2>

      {/* Cards stack vertically: the art is landscape, and a portrait stage
          is tall, so a column fills it. object-contain — never crop what the
          guest is choosing. */}
      <div className="flex-1 min-h-0 flex flex-col justify-center gap-[3cqh] py-[3cqh]">
        {templates.map((model) => {
          const isSelected = selected === model.id;
          return (
            <motion.button
              key={model.id}
              type="button"
              onClick={() => setSelected(model.id)}
              aria-pressed={isSelected}
              aria-label={model.name}
              whileTap={{ scale: 0.98 }}
              className={`relative min-h-0 flex-1 flex items-center justify-center rounded-[2cqh] p-[0.8cqh] transition-all duration-200 ${
                isSelected
                  ? "bg-brand shadow-[0_0_5cqh_var(--color-brand-glow)]"
                  : "bg-white/10"
              }`}
            >
              {/* Named after the template: it morphs from the Start hero
                  and into the camera. The class lets the card with no match
                  on the previous screen rise in (index.css). */}
              <img
                src={model.image}
                alt=""
                decoding="async"
                style={{ viewTransitionName: `tpl-${model.id}` }}
                className="max-h-full max-w-full object-contain rounded-[1.5cqh] [view-transition-class:card]"
              />
              {isSelected && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-[2cqh] right-[2cqh] size-[5cqh] rounded-full bg-brand flex items-center justify-center shadow-lg"
                >
                  <Check className="size-[3cqh] text-white" strokeWidth={3} />
                </motion.span>
              )}
              {/* The id is what gets sent to the backend; showing it makes a
                  wrong mapping obvious during setup. */}
              <span className="absolute bottom-[1.6cqh] left-[1.6cqh] px-[1.2cqh] py-[0.3cqh] rounded-full bg-black/60 text-[1.3cqh] text-white/80">
                #{model.id}
              </span>
            </motion.button>
          );
        })}
      </div>

      <div className="shrink-0 flex gap-[3cqw]">
        <PillButton
          variant="muted"
          onClick={() => go("/", { back: true })}
          aria-label="Back"
          className="w-auto! shrink-0"
        >
          <ArrowLeft />
        </PillButton>
        <PillButton
          disabled={!selected}
          onClick={() => go("/camera", { state: { templateId: selected } })}
        >
          Next
          <ChevronRight />
        </PillButton>
      </div>
    </PageShell>
  );
}
