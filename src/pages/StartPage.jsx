import { useEffect, useState } from "react";
import { AlertCircle, ChevronRight } from "lucide-react";
import { useFlowNavigate } from "../hooks/useFlowNavigate";
import PageShell from "../components/PageShell";
import BrandHeader from "../components/BrandHeader";
import PillButton from "../components/PillButton";
import TemplateShowcase from "../components/TemplateShowcase";
import { health } from "../api/booth";
import { event } from "../event/event";
import { templates } from "../event/templates";
import { enterFullscreen } from "../utils/fullscreen";

const { text } = event;

// Attract screen, where every guest begins. The Start tap is also what lets the
// browser go full screen: it only allows that from a touch.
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

  const start = async () => {
    // Wait for the resize to finish: a page transition running meanwhile would
    // be cancelled. Full screen or not, the guest moves on.
    await enterFullscreen();
    go("/gender");
  };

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

      <h1 className="headline mt-[2cqh] text-center leading-tight text-[4.4cqh]">{text.title}</h1>
      <p className="mt-[0.5cqh] text-center text-brand-ink/85 text-[2.1cqh]">{text.subtitle}</p>

      <div className="flex-1 min-h-0 w-full flex items-center portrait:items-start justify-center py-[3cqh]">
        {/* 3:4 box: limited by height here, and the art must keep its shape.
            Portrait: capped, so the tiger and deer below stay in view. */}
        <div className="h-full portrait:max-h-[36cqh] max-w-full aspect-3/4">
          <TemplateShowcase />
        </div>
      </div>

      <div className="shrink-0 w-full max-w-[50cqh]">
        <PillButton onClick={start}>
          {text.start}
          <ChevronRight />
        </PillButton>
      </div>
    </PageShell>
  );
}
