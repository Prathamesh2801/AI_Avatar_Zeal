import { useEffect } from "react";
import { useFlowNavigate } from "../hooks/useFlowNavigate";
import BrandHeader from "./BrandHeader";
import { event } from "../event/event";

/**
 * The frame every page shares: the stage, background, logo and idle reset.
 *
 * The stage: with `event.stageRatio` set (e.g. "9/16") the app is drawn in a
 * box of that shape, full height and centred — exactly the screen on a
 * 1080×1920 kiosk, letterboxed on a landscape laptop. `container-type: size`
 * makes it a size container, so children are sized in `cqh`/`cqw` (percent of
 * the stage) and the layout scales as one picture at any resolution, with no
 * breakpoints. With `stageRatio: null` the stage simply fills the screen.
 *
 * `h-dvh`, not `h-screen`: on mobile browsers 100vh includes the area behind
 * the collapsing URL bar.
 *
 * Idle reset: if nobody touches the screen for `event.idleSeconds`, go back to
 * the start — a kiosk has to recover on its own when a guest walks away.
 * Pages pass `idle={false}` where that must not happen (start screen, upload
 * in progress).
 *
 * `ratio` overrides the stage shape (the TV page has its own screen).
 *
 * `quiet` dims the background art, for screens whose content reaches the edges.
 */
export default function PageShell({
  children,
  showHeader = true,
  idle = true,
  quiet = false,
  ratio = event.stageRatio,
  className = "",
}) {
  const go = useFlowNavigate();

  useEffect(() => {
    if (!idle || !event.idleSeconds) return;
    let timer;
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(
        () => go("/", { back: true, replace: true }),
        event.idleSeconds * 1000
      );
    };
    arm();
    window.addEventListener("pointerdown", arm);
    window.addEventListener("keydown", arm);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", arm);
      window.removeEventListener("keydown", arm);
    };
    // `go` is a new function each render; re-arming on it would reset the
    // timer every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idle]);

  return (
    <div
      // The largest box of that shape that fits the screen, centred.
      style={ratio ? { aspectRatio: ratio, height: `min(100dvh, 100dvw / (${ratio}))` } : undefined}
      className={`relative mx-auto overflow-hidden app-bg ${quiet ? "app-bg-quiet" : ""} flex flex-col @container-[size] ${
        ratio ? "top-[50dvh] -translate-y-1/2" : "h-dvh w-full"
      }`}
    >
      {showHeader && <BrandHeader />}
      <div className={`relative flex-1 min-h-0 flex flex-col ${className}`}>
        {children}
      </div>
    </div>
  );
}
