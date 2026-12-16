import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCcw, ChevronRight, AlertCircle } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useFlowNavigate } from "../hooks/useFlowNavigate";
import PageShell from "../components/PageShell";
import BrandHeader from "../components/BrandHeader";
import PillButton from "../components/PillButton";
import ProgressTrail from "../components/ProgressTrail";
import PhotoSource from "../components/NativeCamera";
import { generate, watchJobs } from "../api/booth";
import { enterFullscreen } from "../utils/fullscreen";
import { event } from "../event/event";
import { templates } from "../event/templates";

const { text } = event;

/**
 * capture → preview → submit → /result.
 *
 * Where the photo comes from is PhotoSource's business (NativeCamera here,
 * LiveCamera on a webcam kiosk); this page only receives a File. Remounting it
 * (Retake) starts it again.
 */
export default function CameraPage() {
  const navigate = useNavigate(); // guard redirect only
  const go = useFlowNavigate();
  const { templateId, gender } = useLocation().state ?? {};

  const [photo, setPhoto] = useState(null); // { file, url } once captured
  // While uploading: the tag that marks this device's job in the stream.
  const [jobRef, setJobRef] = useState(null);
  const [job, setJob] = useState(null); // its latest state from the stream
  const [error, setError] = useState(null);
  const submitting = jobRef !== null;

  // Reload / deep link without a template: start over. An effect, because
  // navigating during render warns and can loop.
  useEffect(() => {
    if (!templateId) navigate("/", { replace: true });
  }, [templateId, navigate]);

  // Release the preview blob when it is replaced or the page unmounts.
  useEffect(() => () => photo && URL.revokeObjectURL(photo.url), [photo]);

  // Progress only. The reply of generate() decides success or failure, so a
  // lost stream costs the percentage and nothing else.
  useEffect(() => {
    if (!jobRef) return;
    return watchJobs({ onJob: (j) => j.data?.ref === jobRef && setJob(j) });
  }, [jobRef]);

  if (!templateId) return null;

  const template = templates.find((t) => t.id === templateId);

  const retake = () => {
    setError(null);
    setPhoto(null);
  };

  const submit = async () => {
    enterFullscreen(); // the camera app may have ended it; not worth waiting for
    // Not crypto.randomUUID: it needs https, and the tablet is on LAN http.
    const ref = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    setJob(null);
    setError(null);
    setJobRef(ref);
    const res = await generate({ templateId, photo: photo.file, ref });
    setJobRef(null);

    if (!res.ok) {
      // Already guest-readable: the server's own message (e.g. NO_FACE →
      // "We couldn't see a face…") or booth.js's wording for offline/timeout.
      setError(res.message);
      return;
    }
    go("/result", {
      replace: true, // browser Back must not return to a photo already sent
      state: { templateId, resultImage: res.data.image_url, viewUrl: res.data.view_url },
    });
  };

  return (
    <PageShell showHeader={false} idle={!submitting}>
      {/* Named after the chosen template: its card on the previous screen
          expands into this screen. */}
      <div
        style={{ viewTransitionName: `tpl-${templateId}` }}
        className="absolute inset-0 bg-brand-bg overflow-hidden"
      >
        <img
          src={template?.image}
          alt=""
          className="absolute inset-0 size-full object-cover scale-110 blur-md brightness-[0.4]"
        />
        {/* The chosen template, then the guest's photo in its place. Contained,
            not cropped: the whole photo is what gets sent. "portrait": it
            morphs into the finished portrait on /result. */}
        <div className="absolute inset-x-[6cqw] top-[13cqh] bottom-[20cqh] flex items-center justify-center">
          <img
            src={photo?.url ?? template?.image}
            alt={photo ? "Your photo" : template?.name}
            className={`max-w-full max-h-full object-contain rounded-[2cqh] ${
              photo ? "[view-transition-name:portrait]" : ""
            }`}
          />
        </div>
      </div>

      {!photo && (
        <PhotoSource
          onCapture={(file) => setPhoto({ file, url: URL.createObjectURL(file) })}
        />
      )}

      <div className="absolute inset-x-0 top-0 pb-[5cqh] bg-linear-to-b from-brand-bg to-transparent">
        <BrandHeader />
        {!submitting && (
          <button
            type="button"
            onClick={() => go("/template", { back: true, replace: true, state: { gender } })}
            aria-label="Back"
            className="absolute left-[4cqw] top-[2.5cqh] size-[6cqh] min-w-11 min-h-11 rounded-full bg-brand-bg/70 flex items-center justify-center active:bg-brand-bg"
          >
            <ArrowLeft className="size-[3cqh]" />
          </button>
        )}
      </div>

      {photo && !submitting && (
        <div className="absolute inset-x-0 bottom-0 px-[6cqw] pb-[4cqh] pt-[8cqh] bg-linear-to-t from-brand-bg to-transparent">
          <div className="w-full max-w-[80cqh] mx-auto flex flex-col gap-[1.8cqh]">
            {error ? (
              <div role="alert" className="flex items-start gap-2 p-[1.6cqh] rounded-[1.5cqh] bg-brand-bg border-2 border-brand">
                <AlertCircle className="size-[2.6cqh] text-brand shrink-0" />
                <p className="text-[2cqh] leading-snug">{error}</p>
              </div>
            ) : (
              <p className="headline text-center text-[3cqh]">{text.previewTitle}</p>
            )}
            <div className="flex gap-[3cqw]">
              <PillButton variant="muted" onClick={retake} className="px-[3cqw]!">
                <RefreshCcw />
                {text.retake}
              </PillButton>
              <PillButton onClick={submit} className="px-[3cqw]!">
                {error ? "Try again" : text.submit}
                <ChevronRight />
              </PillButton>
            </div>
          </div>
        </div>
      )}

      {submitting && (
        <div className="absolute inset-0 bg-brand-bg/85 flex flex-col items-center justify-center px-[12cqw] text-center">
          <p className="headline text-[3.6cqh] leading-tight">{text.working}</p>
          <ProgressTrail progress={job?.progress ?? null} className="max-w-[60cqh] my-[6cqh]" />
          <p aria-live="polite" className="text-[2.2cqh] font-semibold">
            {text.steps[job?.step] ?? "Sending your photo"}
          </p>
          <p className="mt-[0.5cqh] text-brand-ink/80 text-[2cqh]">{text.workingSub}</p>
        </div>
      )}
    </PageShell>
  );
}
