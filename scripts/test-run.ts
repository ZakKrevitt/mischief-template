/**
 * Runs one sample image through mischief and writes the clip to media/.
 *
 *   npm run test-run                                  first image in samples/, 3 s, 480p
 *   npm run test-run -- samples/orchard.jpg --resolution 720p --duration 3 --seed 7
 *   npm run test-run -- --prompt "slow push in, steam rising from the cup"
 *
 * The prompt comes from --prompt, else from samples/<name>.txt next to the image, else a default.
 * Writes media/<name>-<resolution>-<duration>s-<time>.mp4, a .gif preview when ffmpeg is installed,
 * and appends one line per run to media/runs.jsonl with cost and wall time.
 */

import { appendFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import {
  estimateCostUsd,
  generate,
  type Duration,
  type Resolution,
} from "../src/mischief.ts";

if (existsSync(".env")) process.loadEnvFile(".env");

const DEFAULT_PROMPT = "Slow cinematic push in, gentle natural motion in the scene, steady camera";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    prompt: { type: "string" },
    duration: { type: "string", default: "3" },
    resolution: { type: "string", default: "480p" },
    seed: { type: "string" },
  },
});

const image = positionals[0] ?? (await firstSample());
const name = basename(image, extname(image));
const promptFile = join("samples", `${name}.txt`);
const prompt = values.prompt ?? (existsSync(promptFile) ? (await readFile(promptFile, "utf8")).trim() : DEFAULT_PROMPT);
const duration = Number(values.duration) as Duration;
const resolution = values.resolution as Resolution;
const seed = values.seed === undefined ? undefined : Number(values.seed);

console.log(`mischief: ${image}, ${duration} s at ${resolution}, about $${estimateCostUsd(duration, resolution)}`);
console.log(`prompt: ${prompt}`);

const result = await generate(
  { image, prompt, duration, resolution, seed },
  {
    onUpdate: (job) => {
      const detail = job.status_detail ? ` (${job.status_detail})` : "";
      const progress = job.progress !== undefined ? ` ${Math.round(job.progress)}%` : "";
      process.stdout.write(`\r  ${job.status}${detail}${progress}            `);
    },
  },
);
process.stdout.write("\n");

await mkdir("media", { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const mp4 = join("media", `${name}-${resolution}-${duration}s-${stamp}.mp4`);
await writeFile(mp4, result.video);

const gif = mp4.replace(/\.mp4$/, ".gif");
const madeGif = makeGif(mp4, gif);

const cost = result.costUsd ?? result.estimatedCostUsd;
const seconds = (result.wallTimeMs / 1000).toFixed(1);
await appendFile(
  join("media", "runs.jsonl"),
  JSON.stringify({
    at: new Date().toISOString(),
    job: result.job.id,
    image,
    prompt,
    duration,
    resolution,
    seed: seed ?? null,
    cost_usd: result.costUsd,
    estimated_cost_usd: result.estimatedCostUsd,
    wall_time_s: Number(seconds),
    output: mp4,
  }) + "\n",
);

console.log(`saved ${mp4}${madeGif ? ` and ${gif}` : ""}`);
console.log(`cost $${cost}${result.costUsd === null ? " (estimated, not reported)" : ""}, wall time ${seconds} s`);

async function firstSample(): Promise<string> {
  const files = existsSync("samples") ? await readdir("samples") : [];
  const found = files.sort().find((f) => /\.(jpe?g|png|webp)$/i.test(f));
  if (!found) throw new Error("No image in samples/. Add a 16:9 .jpg or .png, or pass a path.");
  return join("samples", found);
}

/** A small looping GIF preview for READMEs. Skipped when ffmpeg is not installed. */
function makeGif(input: string, output: string): boolean {
  try {
    execFileSync("ffmpeg", [
      "-loglevel", "error", "-y", "-i", input,
      "-vf", "fps=12,scale=640:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=sierra2_4a",
      "-loop", "0", output,
    ]);
    return true;
  } catch {
    return false;
  }
}
