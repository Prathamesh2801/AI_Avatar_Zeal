import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, RefreshCcw, ChevronRight, AlertCircle } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import PageShell from "../components/PageShell";
import BrandHeader from "../components/BrandHeader";
import PillButton from "../components/PillButton";
import LiveCamera from "../components/LiveCamera";
import { generate } from "../api/booth";
import { event } from "../event/event";

const { text } = event;

/**
 * capture → preview → submit → /result.
 *
 * Where the photo comes from is LiveCamera's business; this page only receives
 * a File. Unmounting LiveCamera (when the preview shows) is what stops the
 * camera, and remounting it (Retake) starts it again.
 */
export default function CameraPage() {
  const navigate = useNavigate();
  const templateId = useLocation().state?.templateId;

  const [photo, setPhoto] = useState(null); // { file, url } once captured
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Reload / deep link without a template: start over. An effect, because
  // navigating during render warns and can loop.
  useEffect(() => {
    if (!templateId) navigate("/", { replace: true });
  }, [templateId, navigate]);

  // Release the preview blob when it is replaced or the page unmounts.
  useEffect(() => () => photo && URL.revokeObjectURL(photo.url), [photo]);

  if (!templateId) return null;

  const retake = () => {
    setError(null);
    setPhoto(null);
  };

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    const res = await generate({ templateId, photo: photo.file });
    setSubmitting(false);

    if (!res.ok) {
      // Already guest-readable: the server's own message (e.g. NO_FACE →
      // "We couldn't see a face…") or booth.js's wording for offline/timeout.
      setError(res.message);
      return;
    }
    navigate("/result", {
      state: { templateId, resultImage: res.data.image_url },
    });
  };

  return (
    <PageShell showHeader={false} idle={!submitting}>
      {photo ? (
        <img
          src={photo.url}
          alt="Your photo"
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <LiveCamera
          onCapture={(file) => setPhoto({ file, url: URL.createObjectURL(file) })}
        />
      )}

      {/* Logo + back over the feed, on a fade so it reads on any background. */}
      <div className="absolute inset-x-0 top-0 pb-[6cqh] bg-linear-to-b from-black/70 to-transparent">
        <BrandHeader />
        {!submitting && (
          <button
            type="button"
            onClick={() => navigate("/template", { replace: true })}
            aria-label="Back"
            className="absolute left-[4cqw] top-[3cqh] size-[6cqh] min-w-11 min-h-11 rounded-full bg-black/50 flex items-center justify-center active:bg-black/70"
          >
            <ArrowLeft className="size-[3cqh]" />
          </button>
        )}
      </div>

      {photo && !submitting && (
        <div className="absolute inset-x-0 bottom-0 px-[8cqw] pb-[5cqh] pt-[10cqh] bg-linear-to-t from-black/85 to-transparent flex flex-col gap-[2cqh]">
          <p className="text-center font-extrabold italic text-[3cqh]">
            {text.previewTitle}
          </p>
          {error && (
            <div className="flex items-start gap-[1.5cqw] p-[1.6cqh] rounded-[1.5cqh] bg-brand/15 border border-brand/50">
              <AlertCircle className="size-[2.4cqh] text-brand shrink-0 mt-[0.2cqh]" />
              <p className="text-[1.8cqh]">{error}</p>
            </div>
          )}
          <div className="flex gap-[3cqw]">
            <PillButton variant="muted" onClick={retake}>
              <RefreshCcw />
              {text.retake}
            </PillButton>
            <PillButton onClick={submit}>
              {error ? "Try again" : text.submit}
              <ChevronRight />
            </PillButton>
          </div>
        </div>
      )}

      {submitting && (
        <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center gap-[2.5cqh] px-[12cqw]">
          <p className="font-extrabold italic text-[3.2cqh] text-center">
            {text.working}
          </p>
          {/* Indeterminate: the API reports no progress, so don't fake a %. */}
          <div className="w-full h-[1cqh] rounded-full bg-white/15 overflow-hidden">
            <motion.div
              className="h-full w-1/3 rounded-full bg-brand shadow-[0_0_2cqh_var(--color-brand-glow)]"
              animate={{ x: ["-100%", "300%"] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
          <p className="text-white/60 text-[1.8cqh]">{text.workingSub}</p>
        </div>
      )}
    </PageShell>
  );
}
