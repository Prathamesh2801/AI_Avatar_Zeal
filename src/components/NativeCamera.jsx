import { useEffect, useRef, useState } from "react";
import { Camera, AlertCircle, Loader2 } from "lucide-react";
import PillButton from "./PillButton";
import { uploadJpeg } from "../utils/uploadJpeg";
import { event } from "../event/event";

/**
 * Photo source: the device's own camera app, through a file input. Same
 * contract as LiveCamera — fill the parent, call `onCapture(file)` with a JPEG
 * `File`. Unlike getUserMedia it also works on plain http over the LAN.
 *
 * On a computer `capture` is ignored and a file picker opens instead.
 */
export default function NativeCamera({ onCapture }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // Open the camera straight away: the tap on Next (or Retake) that led here
  // still counts as the user gesture. Where the browser disagrees nothing
  // happens, and the button below does it. Deferred so StrictMode's double
  // mount opens it once.
  useEffect(() => {
    const t = setTimeout(() => {
      if (navigator.userActivation?.isActive) inputRef.current?.click();
    });
    return () => clearTimeout(t);
  }, []);

  const onChange = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // picking the same file again must fire change
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onCapture(await uploadJpeg(file));
    } catch {
      setError("That photo couldn't be read. Please take another one.");
      setBusy(false);
    }
  };

  return (
    <div className="absolute inset-x-0 bottom-0 px-[8cqw] pb-[4cqh] pt-[8cqh] bg-linear-to-t from-brand-bg to-transparent">
      <div className="w-full max-w-[70cqh] mx-auto flex flex-col items-center gap-[2cqh]">
        <p role={error ? "alert" : undefined} className="flex items-center gap-2 text-center text-[2cqh]">
          {error && <AlertCircle className="size-[2.6cqh] text-brand shrink-0" />}
          {error ?? event.text.captureHint}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="user"
          onChange={onChange}
          className="hidden"
        />
        <PillButton disabled={busy} onClick={() => inputRef.current.click()}>
          {busy ? <Loader2 className="animate-spin" /> : <Camera />}
          {event.text.capture}
        </PillButton>
      </div>
    </div>
  );
}
