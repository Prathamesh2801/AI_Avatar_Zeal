const GIVE_UP_MS = 800;

/**
 * Try to fill the device's screen, hiding the browser and Android bars. Full
 * screen is a nicety: where it is unsupported (iPhone), blocked or slow, this
 * resolves all the same, so callers can await it and carry on. Never rejects.
 *
 * Call it directly from a tap. It uses up the tap's "user gesture", so never
 * from one that also opens the camera (Next, Retake, Open camera).
 *
 * @returns {Promise<void>} settled once the screen has its final size
 */
export async function enterFullscreen() {
  const root = document.documentElement;
  if (document.fullscreenElement || !root.requestFullscreen) return;
  try {
    await Promise.race([
      root.requestFullscreen({ navigationUI: "hide" }),
      new Promise((done) => setTimeout(done, GIVE_UP_MS)),
    ]);
  } catch {
    // Refused: stay in the normal browser view.
  }
}
