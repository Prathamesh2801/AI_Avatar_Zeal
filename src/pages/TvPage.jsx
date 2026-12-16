import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { Check, WifiOff } from "lucide-react";
import PageShell from "../components/PageShell";
import BrandHeader from "../components/BrandHeader";
import ProgressTrail from "../components/ProgressTrail";
import TemplateShowcase from "../components/TemplateShowcase";
import { watchJobs } from "../api/booth";
import { event } from "../event/event";
import { templates } from "../event/templates";

const { text } = event;
const FAILED_HOLD_S = 12;
const OFFLINE_AFTER_MS = 8000; // the stream's routine reconnect takes 3s

/**
 * The big screen (#/tv). Touch-free: it follows the server's progress stream
 * and shows whatever the booth is doing —
 *
 *   attract → processing → portrait + QR code → attract
 *
 * Drawn at `event.tvRatio` (the LED wall), sized to be read from a distance.
 */
export default function TvPage() {
  const [job, setJob] = useState(null);
  const [dismissed, setDismissed] = useState(null); // id of the job that timed out
  const [online, setOnline] = useState(true);
  const [offline, setOffline] = useState(false); // online=false for long enough to say so

  useEffect(() => watchJobs({ onJob: setJob, onConnection: setOnline }), []);

  useEffect(() => {
    if (online) return;
    const t = setTimeout(() => setOffline(true), OFFLINE_AFTER_MS);
    return () => {
      clearTimeout(t);
      setOffline(false);
    };
  }, [online]);

  const id = job?.id;
  const view =
    !job || dismissed === id
      ? "attract"
      : job.status === "failed"
        ? "failed"
        : job.image_url
          ? "ready" // done, or viewed
          : "processing";

  // Back to attract after a while, so a guest's face isn't left on the screen.
  // Keyed on id + view: "viewed" updates don't restart the clock.
  useEffect(() => {
    const seconds = { ready: event.tvHoldSeconds, failed: FAILED_HOLD_S }[view];
    if (!seconds) return;
    const t = setTimeout(() => setDismissed(id), seconds * 1000);
    return () => clearTimeout(t);
  }, [id, view]);

  return (
    <PageShell showHeader={false} idle={false} ratio={event.tvRatio}>
      <AnimatePresence mode="wait">
        <motion.div
          key={view === "attract" ? view : `${id}-${view}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="flex-1 min-h-0 flex flex-col"
        >
          {view === "attract" && <Attract />}
          {view === "processing" && <Processing job={job} />}
          {view === "ready" && <Ready job={job} />}
          {view === "failed" && <Failed job={job} />}
        </motion.div>
      </AnimatePresence>

      {offline && (
        <p role="status" className="absolute bottom-[2cqmin] inset-x-0 mx-auto w-fit flex items-center gap-[1cqmin] px-[2.5cqmin] py-[1cqmin] rounded-full bg-brand-bg text-[3cqmin]">
          <WifiOff className="size-[2.6cqmin] text-brand" />
          {text.tvOffline}
        </p>
      )}
    </PageShell>
  );
}

// Picture beside words. The picture may cover the animals at the edge of the
// background art; the words stay in its clear middle.
function Split({ picture, children }) {
  return (
    <div className="flex-1 min-h-0 flex items-center gap-[2.5cqw] pl-[3cqw] pr-[23.5cqw] py-[5cqh]">
      <div className="min-w-0 h-full flex-1 flex items-center justify-end">
        {picture}
      </div>
      <div className="shrink-0 w-[30cqw] flex flex-col items-center text-center">{children}</div>
    </div>
  );
}

function Attract() {
  return (
    <Split picture={<TemplateShowcase />}>
      <BrandHeader large />
      <div className="brand-strip w-[16cqh] my-[3cqh]" />
      <h1 className="headline leading-tight text-[5.5cqmin]">{text.tvAttractTitle}</h1>
      <p className="mt-[1.5cqmin] leading-snug text-[3.6cqmin]">{text.tvAttractSub}</p>
    </Split>
  );
}

function Processing({ job }) {
  const template = templates.find((t) => t.id === job.template_id);
  return (
    <Split picture={template && <Framed src={template.image} alt={template.name} />}>
      <h1 className="headline leading-tight text-[5.5cqmin]">{text.tvWorking}</h1>
      <ProgressTrail progress={job.progress} className="my-[7cqmin]" />
      <p className="text-[3.8cqmin] font-semibold">{text.steps[job.step] ?? text.workingSub}</p>
    </Split>
  );
}

function Ready({ job }) {
  return (
    <Split picture={<Framed src={job.image_url} alt="The finished portrait" />}>
      <h1 className="headline leading-tight text-[6.5cqmin]">{text.tvReadyTitle}</h1>
      <p className="mt-[1cqmin] leading-snug text-[3.4cqmin]">{text.tvReadySub}</p>
      {job.view_url && (
        // Dark on light with a quiet zone (marginSize): phones need both.
        <QRCodeSVG
          value={job.view_url}
          marginSize={3}
          fgColor="var(--color-brand-bg)"
          bgColor="var(--color-brand-ink)"
          title="QR code: open your portrait"
          className="mt-[3cqmin] size-[44cqmin] rounded-[2cqmin]"
        />
      )}
      <p
        className={`mt-[1.5cqmin] px-[2cqmin] py-[0.5cqmin] rounded-full bg-brand-bg flex items-center gap-[1cqmin] text-[3.4cqmin] font-semibold text-brand transition-opacity ${
          job.status === "viewed" ? "opacity-100" : "opacity-0"
        }`}
      >
        <Check className="size-[3.2cqmin]" strokeWidth={3} />
        {text.tvViewed}
      </p>
    </Split>
  );
}

function Failed({ job }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-[24cqw]">
      <h1 className="headline leading-tight text-[7cqmin]">{text.tvFailedTitle}</h1>
      <p className="mt-[2cqmin] text-[4cqmin]">{job.error?.message}</p>
      <p className="mt-[1cqmin] text-[4cqmin] text-brand">{text.tvFailedSub}</p>
    </div>
  );
}

function Framed(props) {
  return (
    <img
      {...props}
      // Unreachable image: no broken-picture icon, the QR code still works.
      onError={(e) => (e.currentTarget.style.display = "none")}
      className="max-h-full max-w-full min-h-0 object-contain rounded-[2cqmin] ring-[0.6cqmin] ring-brand"
    />
  );
}
