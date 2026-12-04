import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useFlowNavigate } from "../hooks/useFlowNavigate";
import { motion } from "framer-motion";
import { Download, Home, AlertCircle, Check, Loader2 } from "lucide-react";
import PageShell from "../components/PageShell";
import PillButton from "../components/PillButton";
import { useAppFlags } from "../hooks/useAppFlags";
import { saveImage } from "../utils/saveImage";
import { event } from "../event/event";

// Shows final_image_url at its own aspect (object-contain, never cropped) —
// it is the print-ready composite. The idle reset in PageShell brings the
// kiosk back to the start screen when the guest walks off.
export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate(); // guard redirect only
  const go = useFlowNavigate();
  const { canDownload } = useAppFlags();

  const { resultImage, templateId } = location.state ?? {};
  const [imageFailed, setImageFailed] = useState(false);
  const [saveState, setSaveState] = useState("idle"); // idle|saving|done|error
  // How the save actually resolved: "saved" | "shared" | "opened".
  const [saveHow, setSaveHow] = useState(null);

  useEffect(() => {
    if (!location.state) navigate("/", { replace: true });
  }, [location.state, navigate]);

  if (!location.state) return null;

  const handleDownload = async () => {
    setSaveState("saving");
    try {
      const how = await saveImage(resultImage);
      setSaveHow(how);
      setSaveState("done");
      setTimeout(() => setSaveState("idle"), how === "saved" ? 2500 : 6000);
    } catch {
      setSaveState("error");
      setTimeout(() => setSaveState("idle"), 4000);
    }
  };

  const showImage = resultImage && !imageFailed;

  // Never claim "Saved" when the file only opened in a tab.
  const saveLabel = {
    idle: "Download",
    saving: "Saving…",
    done:
      saveHow === "opened" ? "Opened in new tab" : saveHow === "shared" ? "Shared" : "Saved",
    error: "Try again",
  }[saveState];

  return (
    <PageShell className="px-[7cqw] pb-[4cqh]">
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-[3cqh] text-center font-extrabold italic text-[4cqh]"
      >
        {event.text.resultTitle}
      </motion.h2>

      <div className="flex-1 min-h-0 flex items-center justify-center py-[3cqh]">
        {showImage ? (
          // "portrait": the camera's preview photo morphs into this.
          <img
            src={resultImage}
            alt="Your portrait"
            onError={() => setImageFailed(true)}
            className="max-h-full max-w-full object-contain rounded-[2cqh] ring-2 ring-brand/70 shadow-[0_0_6cqh_var(--color-brand-glow)] [view-transition-name:portrait]"
          />
        ) : (
          <div className="flex flex-col items-center gap-[1.5cqh] text-center">
            <AlertCircle className="size-[6cqh] text-brand" />
            <p className="font-semibold text-[2.4cqh]">Your portrait was generated</p>
            <p className="text-white/60 text-[1.8cqh]">
              {resultImage
                ? "The image could not be loaded on this device."
                : "The server did not return an image."}
            </p>
            {templateId && <p className="text-white/40 text-[1.4cqh]">Template #{templateId}</p>}
          </div>
        )}
      </div>

      <div className="shrink-0 flex flex-col gap-[2cqh]">
        {/* Printing goes here later: e.g. a Print button that prints the
            image, with Chrome started using --kiosk-printing for no dialog. */}
        {showImage && canDownload && (
          <PillButton
            variant={saveState === "error" ? "ghost" : "solid"}
            onClick={handleDownload}
            disabled={saveState === "saving"}
          >
            {saveState === "saving" ? (
              <Loader2 className="animate-spin" />
            ) : saveState === "done" ? (
              <Check strokeWidth={3} />
            ) : (
              <Download />
            )}
            {saveLabel}
          </PillButton>
        )}
        {saveState === "done" && saveHow === "opened" && (
          <p className="text-center text-white/60 text-[1.8cqh]">
            Press and hold the image, then choose <b>Save image</b>.
          </p>
        )}
        <PillButton variant="muted" onClick={() => go("/", { back: true, replace: true })}>
          <Home />
          {event.text.startOver}
        </PillButton>
      </div>
    </PageShell>
  );
}
