// Run: node src/utils/coverCrop.check.js
import assert from "node:assert/strict";
import { coverCrop } from "./coverCrop.js";

// Landscape 1920×1080 webcam on a 9:16 portrait stage → keep full height,
// trim the sides to a 607.5px-wide centre strip.
assert.deepEqual(coverCrop(1920, 1080, 1080, 1920), {
  x: 656.25, y: 0, w: 607.5, h: 1080,
});
// Same shape as the box → nothing trimmed.
assert.deepEqual(coverCrop(1080, 1920, 540, 960), { x: 0, y: 0, w: 1080, h: 1920 });
// Portrait source on a landscape box → keep full width, trim top/bottom.
assert.deepEqual(coverCrop(1080, 1920, 1920, 1080), {
  x: 0, y: 656.25, w: 1080, h: 607.5,
});
console.log("coverCrop ok");
