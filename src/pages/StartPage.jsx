import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { useFlowNavigate } from "../hooks/useFlowNavigate";
import PageShell from "../components/PageShell";
import BrandHeader from "../components/BrandHeader";
import { health } from "../api/booth";
import { event } from "../event/event";
import { genders, templates } from "../event/templates";

const { text } = event;

// First screen: male or female, which decides the templates on the next one.
// One tap moves on — a wrong choice costs only a tap on Back.
export default function StartPage() {
  const go = useFlowNavigate();
  // Checked every time the booth comes back here, so staff see a dead server
  // before a guest has posed for a photo that can't be processed.
  const [serverIssue, setServerIssue] = useState(null);

  useEffect(() => {
    health().then((res) => {
      if (!res.ok) return setServerIssue(res.message);
      // A template the server doesn't have fails only after the guest has
      // taken a photo, so catch it here.
      const known = res.data.templates;
      const missing = known?.length
        ? templates.filter((t) => !known.includes(t.id)).map((t) => t.id)
        : [];
      setServerIssue(
        missing.length ? `Templates missing on the server: ${missing.join(", ")}` : null
      );
    });
  }, []);

  return (
    <PageShell showHeader={false} idle={false} className="items-center px-[6cqw] pb-[5cqh]">
      {serverIssue && (
        <div role="alert" className="self-stretch -mx-[6cqw] flex items-center justify-center gap-2 py-[0.8cqh] px-[4cqw] bg-red-800 text-white text-[1.7cqh]">
          <AlertCircle className="size-[2cqh] shrink-0" />
          {serverIssue}
        </div>
      )}

      <BrandHeader large />
      <div className="brand-strip w-[16cqh] mt-[1.5cqh]" />

      <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center gap-[3cqh]">
        <div className="text-center">
          <h1 className="headline leading-tight text-[4.4cqh]">{text.title}</h1>
          <p className="mt-[0.5cqh] text-brand-ink/85 text-[2.1cqh]">{text.subtitle}</p>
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
              className="w-[min(41cqw,36cqh)] rounded-[2cqh] overflow-hidden bg-brand text-brand-on ring-[0.4cqh] ring-brand active:bg-brand-dark"
            >
              <img src={g.image} alt="" className="block w-full aspect-3/4 object-cover" />
              <span className="headline block py-[1.4cqh] text-[3cqh] leading-none">{g.label}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
