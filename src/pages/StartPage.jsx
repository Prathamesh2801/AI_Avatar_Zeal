import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ChevronRight, AlertCircle } from "lucide-react";
import PageShell from "../components/PageShell";
import BrandHeader from "../components/BrandHeader";
import PillButton from "../components/PillButton";
import { health } from "../api/booth";
import { event } from "../event/event";

const { text } = event;

// Attract screen. No idle reset here — this *is* where idle returns to.
export default function StartPage() {
  const navigate = useNavigate();
  // Checked every time the booth comes back here, so staff see a dead server
  // before a guest has posed for a photo that can't be processed.
  const [serverIssue, setServerIssue] = useState(null);

  useEffect(() => {
    health().then((res) => setServerIssue(res.ok ? null : res.message));
  }, []);

  return (
    <PageShell showHeader={false} idle={false} className="items-center px-[7cqw] pb-[4cqh]">
      {serverIssue && (
        <div role="alert" className="absolute top-0 inset-x-0 z-30 flex items-center justify-center gap-[1.5cqw] py-[1cqh] px-[4cqw] bg-red-700 text-white text-[1.6cqh]">
          <AlertCircle className="size-[2cqh] shrink-0" />
          {serverIssue}
        </div>
      )}

      <BrandHeader large />

      <div className="brand-strip w-[30cqw] mt-[3cqh] opacity-90" />

      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="mt-[3cqh] text-center font-extrabold italic leading-[1.05] text-[6.2cqh]"
      >
        {text.titleLead} <span className="text-brand">{text.titleAccent}</span>
      </motion.h1>
      <p className="mt-[1.5cqh] text-center text-brand-ink/80 text-[2cqh]">
        {text.subtitle}
      </p>

      {/* Hero: the sample output, so guests see what they will get. */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="flex-1 min-h-0 w-full flex items-center justify-center py-[3cqh]"
      >
        <img
          src={event.hero}
          alt=""
          className="max-h-full max-w-full object-contain rounded-[2cqh] ring-2 ring-brand/70 shadow-[0_0_6cqh_var(--color-brand-glow)]"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="w-[70cqw] shrink-0"
      >
        <PillButton onClick={() => navigate("/template")}>
          {text.start}
          <ChevronRight />
        </PillButton>
      </motion.div>

      {event.partnerLogo && (
        <img
          src={event.partnerLogo}
          alt=""
          className="shrink-0 mt-[3.5cqh] h-[6cqh] w-auto opacity-90"
        />
      )}
    </PageShell>
  );
}
