import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, AlertCircle } from "lucide-react";
import PillButton from "./PillButton";
import { coverCrop } from "../utils/coverCrop";
import { event } from "../event/event";

/**
 * The photo source. Its whole contract: fill the parent, and call
 * `onCapture(file)` with a JPEG `File` when the guest takes a photo.
 *
 * This is the one place that knows the photo comes from a webcam. A tablet's
 * native camera (`<input type="file" capture="user">`) or a DSLR bridge would
 * be a different component with the same `onCapture(file)` prop — swap it in
 * CameraPage and nothing else changes.
 *
 * getUserMedia only works in a secure context: https:// or http://localhost.
 * On the kiosk the app is served from localhost, so that holds.
 */
export default function LiveCamera({ onCapture }) {
  const videoRef = useRef(null);
  const [ready, setReady] = useState(false);
  // No mediaDevices at all means an insecure context (plain http on a LAN IP).
  const [error, setError] = useState(() =>
    navigator.mediaDevices ? null : cameraMessage({ name: "InsecureContext" })
  );
  const [count, setCount] = useState(null); // countdown number, null = idle
  const [flash, setFlash] = useState(false);

  // Start the stream on mount; stop every track on unmount so the camera (and
  // its light) turns off once the photo is taken or the guest leaves.
  // `cancelled` covers the stream resolving after unmount — StrictMode mounts
  // twice in dev, and a leaked stream keeps the camera on.
  useEffect(() => {
    if (!navigator.mediaDevices) return;
    let stream;
    let cancelled = false;

    navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        videoRef.current.srcObject = s;
        // Explicit play(): `autoPlay` alone is unreliable because React
        // doesn't always set the `muted` attribute that autoplay policy needs.
        return videoRef.current.play();
      })
      .catch((err) => !cancelled && setError(cameraMessage(err)));

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Countdown: tick once a second, take the photo when it runs out.
  useEffect(() => {
    if (count === null) return;
    const t = setTimeout(() => {
      if (count > 1) return setCount(count - 1);
      setCount(null);
      capture();
    }, 1000);
    return () => clearTimeout(t);
    // capture only reads refs/props; re-running on its identity would restart
    // the countdown every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  function capture() {
    const video = videoRef.current;
    if (!video?.videoWidth) return;

    // Grab exactly the region the guest sees (object-cover trims the sides of
    // a landscape webcam on a portrait screen), mirrored like the preview.
    const { x, y, w, h } = coverCrop(
      video.videoWidth,
      video.videoHeight,
      video.clientWidth,
      video.clientHeight
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w);
    canvas.height = Math.round(h);
    const ctx = canvas.getContext("2d");
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, x, y, w, h, 0, 0, canvas.width, canvas.height);

    setFlash(true);
    canvas.toBlob(
      (blob) =>
        blob &&
        onCapture(new File([blob], "capture.jpg", { type: "image/jpeg" })),
      "image/jpeg",
      0.92
    );
  }

  return (
    // Transparent until the feed plays, so whatever the page puts behind
    // (CameraPage: the chosen template) shows while the webcam starts.
    <div className="absolute inset-0">
      {/* Mirrored: people expect a selfie to behave like a mirror. */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        onPlaying={() => setReady(true)}
        className={`absolute inset-0 w-full h-full object-cover -scale-x-100 transition-opacity duration-700 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-[2cqh] px-[10cqw] text-center">
          <AlertCircle className="size-[6cqh] text-brand" />
          <p className="font-semibold text-[2.4cqh]">{error}</p>
        </div>
      )}

      <AnimatePresence>
        {count !== null && count > 0 && (
          <motion.div
            key={count}
            initial={{ opacity: 0, scale: 1.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 flex items-center justify-center font-extrabold italic text-white text-[22cqh] drop-shadow-[0_0_4cqh_var(--color-brand-glow)]"
          >
            {count}
          </motion.div>
        )}
      </AnimatePresence>

      {flash && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0 bg-white pointer-events-none"
        />
      )}

      {!error && count === null && !flash && (
        <div className="absolute inset-x-0 bottom-0 px-[12cqw] pb-[5cqh] pt-[10cqh] bg-linear-to-t from-black/80 to-transparent flex flex-col items-center gap-[2cqh]">
          <p className="text-[2cqh] text-white/90">{event.text.captureHint}</p>
          <PillButton
            disabled={!ready}
            onClick={() =>
              event.countdownSeconds > 0
                ? setCount(event.countdownSeconds)
                : capture()
            }
          >
            <Camera />
            {event.text.capture}
          </PillButton>
        </div>
      )}
    </div>
  );
}

function cameraMessage(err) {
  switch (err?.name) {
    case "NotAllowedError":
      return "Camera permission is blocked. Allow the camera for this site and reload.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "No camera found. Check the camera is connected.";
    case "NotReadableError":
      return "The camera is in use by another app.";
    case "InsecureContext":
      return "The camera needs https:// or localhost.";
    default:
      return "Could not start the camera.";
  }
}
