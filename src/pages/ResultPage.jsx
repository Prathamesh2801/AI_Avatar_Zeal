import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useFlowNavigate } from "../hooks/useFlowNavigate";
import { motion } from "framer-motion";
import { Download, ChevronRight, AlertCircle, Check, Loader2 } from "lucide-react";
import PageShell from "../components/PageShell";
import PillButton from "../components/PillButton";
import QrCode from "../components/QrCode";
import { useAppFlags } from "../hooks/useAppFlags";
import { saveImage } from "../utils/saveImage";
import { event } from "../event/event";

// The tablet's last screen. The guest takes the portrait home by QR code (here or
// on the TV), so the main action is handing over to the next guest. Shown at
// its own aspect (object-contain, never cropped).
export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate(); // guard redirect only
  const go = useFlowNavigate();
  const { canDownload } = useAppFlags();

  const { resultImage, viewUrl, templateId } = location.state ?? {};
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
    <PageShell quiet className="px-[7cqw] pb-[4cqh]">
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="headline mt-[2cqh] text-center leading-tight text-[3.6cqh]"
      >
        {event.text.resultTitle}
      </motion.h2>
      <p className="mt-[0.5cqh] text-center text-brand-ink/85 text-[2.1cqh]">{event.text.resultSub}</p>

      <div className="flex-1 min-h-0 flex flex-col landscape:flex-row items-center justify-center gap-[2cqh] landscape:gap-[6cqh] py-[2cqh]">
        {showImage ? (
          // "portrait": the camera's preview photo morphs into this.
          <img
            src={resultImage}
            alt="Your portrait"
            onError={() => setImageFailed(true)}
            className="min-h-0 max-h-full max-w-full object-contain rounded-[2cqh] ring-[0.4cqh] ring-brand [view-transition-name:portrait]"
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
        {viewUrl && <QrCode url={viewUrl} className="size-[22cqh] landscape:size-[38cqh]" />}
      </div>

      <div className="shrink-0 w-full max-w-[80cqh] mx-auto flex flex-col-reverse gap-[1.5cqh]">
        {/* Printing goes here later: e.g. a Print button that prints the
            image, with Chrome started using --kiosk-printing for no dialog. */}
        {showImage && canDownload && (
          <PillButton
            variant="muted"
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
        <PillButton onClick={() => go("/", { back: true, replace: true })}>
          {event.text.startOver}
          <ChevronRight />
        </PillButton>
      </div>
    </PageShell>
  );
}
