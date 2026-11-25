import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { fileURLToPath } from "node:url";

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const browserExecutable = process.env.KERN_RENDER_CHROME;
const serveUrl = await bundle({ entryPoint: path("./index.tsx"), publicDir: path("./assets") });
const composition = await selectComposition({ serveUrl, id: "KernShowreel", browserExecutable });
await renderStill({
  serveUrl,
  composition,
  browserExecutable,
  output: path("../public/media/kern-showreel-poster.webp"),
  imageFormat: "webp",
  frame: 0,
});
let lastPercent = -1;
await renderMedia({
  serveUrl,
  composition,
  browserExecutable,
  outputLocation: path("../public/media/kern-showreel.mp4"),
  codec: "h264",
  pixelFormat: "yuv420p",
  crf: 23,
  muted: true,
  concurrency: 4,
  onProgress: ({ progress }) => {
    const percent = Math.floor(progress * 10) * 10;
    if (percent !== lastPercent) {
      lastPercent = percent;
      process.stdout.write(`Render ${percent}%\n`);
    }
  },
});
