import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition, getCompositions } from "@remotion/renderer";
import { fileURLToPath } from "node:url";

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const browserExecutable = process.env.KERN_RENDER_CHROME;
const only = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path("./work.tsx"), publicDir: path("./work-assets") });
const all = await getCompositions(serveUrl, { browserExecutable });

const frames = process.env.FRAMES?.split(",").map(Number);
for (const { id } of all) {
  const name = id.replace("work-", "");
  if (only.length && !only.includes(name)) continue;
  const composition = await selectComposition({ serveUrl, id, browserExecutable });
  if (frames) {
    for (const frame of frames) await renderStill({ serveUrl, composition, browserExecutable, output: path(`../../out-stills/${name}-${frame}.png`), frame });
    continue;
  }
  await renderStill({ serveUrl, composition, browserExecutable, output: path(`../public/media/work/${name}.webp`), imageFormat: "webp", frame: ["automation", "systems"].includes(name) ? 230 : 20 });
  await renderMedia({
    serveUrl, composition, browserExecutable,
    outputLocation: path(`../public/media/work/${name}.mp4`),
    codec: "h264", pixelFormat: "yuv420p", crf: 24, muted: true, concurrency: 6,
    x264Preset: "slow",
  });
  process.stdout.write(`rendered ${name} (${(composition.durationInFrames / composition.fps).toFixed(1)}s)\n`);
}
