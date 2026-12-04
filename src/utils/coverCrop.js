/**
 * Which part of a source frame (sw×sh) is visible when it is shown with
 * `object-fit: cover` in a box (bw×bh)? Returns the source rectangle
 * { x, y, w, h } in source pixels.
 *
 * Cover scales the frame until it fills the box and trims the overflow evenly
 * from both sides, so the visible part has the box's aspect ratio and is
 * centred. Capturing exactly this rectangle means the photo sent to the API is
 * what the guest saw on screen.
 */
export function coverCrop(sw, sh, bw, bh) {
  const scale = Math.max(bw / sw, bh / sh);
  const w = Math.min(sw, bw / scale);
  const h = Math.min(sh, bh / scale);
  return { x: (sw - w) / 2, y: (sh - h) / 2, w, h };
}
