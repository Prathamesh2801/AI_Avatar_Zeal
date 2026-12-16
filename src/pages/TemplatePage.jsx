import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Check, ChevronRight } from "lucide-react";
import { useFlowNavigate } from "../hooks/useFlowNavigate";
import { templates } from "../event/templates";
import PageShell from "../components/PageShell";
import PillButton from "../components/PillButton";
import { event } from "../event/event";

// Select, then confirm with Next — a public touchscreen gets stray taps, so a
// single tap shouldn't start the camera.
export default function TemplatePage() {
  const navigate = useNavigate(); // guard redirect only
  const go = useFlowNavigate();
  const gender = useLocation().state?.gender;
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!gender) navigate("/", { replace: true });
  }, [gender, navigate]);

  if (!gender) return null;

  return (
    <PageShell quiet>
      <h2 className="headline mt-[1.5cqh] mb-[1cqh] text-center text-[3.4cqh]">
        {event.text.chooseTitle}
      </h2>

      {/* The art comes as 3:4 and 9:16; a 3:4 card trims only treetops and
          ground from the taller ones, and keeps the grid even. */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-[5cqw] py-[1.5cqh]">
        <div className="grid grid-cols-2 @2xl:grid-cols-3 @5xl:grid-cols-5 gap-[min(3cqw,2.5cqh)] max-w-[150cqh] mx-auto">
          {templates
            .filter((t) => t.gender === gender)
            .map((t) => {
              const isSelected = selected === t.id;
              return (
                <motion.button
                  key={t.id}
                  type="button"
                  onClick={() => setSelected(t.id)}
                  aria-pressed={isSelected}
                  aria-label={`${t.name}, template ${t.id}`}
                  whileTap={{ scale: 0.98 }}
                  className={`relative rounded-2xl overflow-hidden text-left transition-colors duration-200 ring-4 ${
                    isSelected
                      ? "bg-brand text-brand-on ring-brand"
                      : "bg-brand-surface text-brand-ink ring-transparent"
                  }`}
                >
                  {/* Only the chosen card is named: it expands into the camera
                      screen. Naming all would draw scrolled-off cards over
                      the buttons during the transition. */}
                  <img
                    src={t.image}
                    alt=""
                    decoding="async"
                    style={{ viewTransitionName: isSelected ? `tpl-${t.id}` : undefined }}
                    className="block w-full aspect-3/4 object-cover"
                  />
                  {isSelected && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-2.5 right-2.5 size-10 rounded-full bg-brand text-brand-on flex items-center justify-center"
                    >
                      <Check className="size-6" strokeWidth={3} />
                    </motion.span>
                  )}
                  {/* The id is what gets sent to the server; showing it makes
                      a wrong mapping obvious during setup. */}
                  <span className="flex items-baseline justify-between gap-2 px-3 py-2 leading-tight">
                    <span className="headline text-lg @2xl:text-xl">{t.name}</span>
                    <span className="text-sm opacity-75">{t.id}</span>
                  </span>
                </motion.button>
              );
            })}
        </div>
      </div>

      <div className="shrink-0 w-full max-w-[90cqh] mx-auto flex gap-[3cqw] px-[5cqw] pt-[1.5cqh] pb-[3cqh]">
        <PillButton
          variant="muted"
          onClick={() => go("/gender", { back: true })}
          aria-label="Back"
          className="w-auto! shrink-0"
        >
          <ArrowLeft />
        </PillButton>
        <PillButton
          disabled={!selected}
          onClick={() => go("/camera", { state: { gender, templateId: selected } })}
        >
          {event.text.next}
          <ChevronRight />
        </PillButton>
      </div>
    </PageShell>
  );
}
