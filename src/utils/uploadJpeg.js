const MAX_SIDE = 2000;

/**
 * Re-encode a camera photo as a plain JPEG of at most 2000px. Phone originals
 * can exceed the server's 10 MB limit, may be HEIC, and store their rotation in
 * EXIF, which PHP's GD ignores (sideways face → "no face found"). Drawing the
 * decoded <img> applies the rotation.
 *
 * Throws when the browser can't decode the file.
 *
 * @param {File} file
 * @returns {Promise<File>}
 */
export async function uploadJpeg(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.92));
    if (!blob) throw new Error("JPEG encoding failed");
    return new File([blob], "capture.jpg", { type: "image/jpeg" });
  } finally {
    URL.revokeObjectURL(url);
  }
}
