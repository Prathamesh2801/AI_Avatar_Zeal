import { motion } from "framer-motion";
import { useFlowNavigate } from "../hooks/useFlowNavigate";
import PageShell from "../components/PageShell";
import BrandHeader from "../components/BrandHeader";
import { event } from "../event/event";
import { genders } from "../event/templates";

const { text } = event;

// Male or female decides the templates on the next screen. One tap moves on:
// a wrong choice costs only a tap on Back.
export default function GenderPage() {
  const go = useFlowNavigate();

  return (
    <PageShell showHeader={false} className="items-center px-[6cqw] pb-[5cqh]">
      <BrandHeader large />
      <div className="brand-strip w-[16cqh] mt-[1.5cqh]" />

      {/* Portrait: kept high, so the tiger and deer at the bottom stay in view. */}
      <div className="flex-1 min-h-0 w-full flex flex-col items-center portrait:pt-[2cqh] landscape:justify-center gap-[2.5cqh]">
        <div className="text-center">
          <h1 className="headline leading-tight text-[4cqh]">{text.genderTitle}</h1>
          <p className="mt-[0.5cqh] text-brand-ink/85 text-[2.1cqh]">{text.genderSub}</p>
        </div>

        <div className="flex justify-center gap-[4cqw] landscape:gap-[3cqh]">
          {genders.map((g, i) => (
            <motion.button
              key={g.id}
              type="button"
              onClick={() => go("/template", { state: { gender: g.id } })}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.1, duration: 0.45 }}
              whileTap={{ scale: 0.97 }}
              className="w-[min(40cqw,36cqh)] portrait:w-[min(40cqw,19cqh)] rounded-[2cqh] overflow-hidden bg-brand text-brand-on ring-[0.4cqh] ring-brand active:bg-brand-dark"
            >
              <img src={g.image} alt="" className="block w-full aspect-3/4 object-cover object-top" />
              <span className="headline block py-[1.4cqh] text-[3cqh] leading-none">{g.label}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
