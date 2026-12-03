/**
 * Probes tbc/mischief-1 with real calls to confirm what the API accepts. Costs about $0.15.
 * Last run 2026-11-30: results are summarized in AGENTS.md.
 * Findings are written to media/probe/results.json (git-ignored); the summary lives in AGENTS.md.
 *
 *   npm run probe -- <landscape image path or https URL>
 *
 * Invalid requests (wrong duration, aspect ratio, resolution, missing image) should be
 * rejected at submit with a 400 and cost nothing. Valid ones each make one short clip.
 */

import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { publicJob, runProbeCases } from "./probe-results.ts";
import {
  MISCHIEF_MODEL,
  MischiefError,
  OPENROUTER_BASE_URL,
  download,
  poll,
  toImageUrl,
  type VideoJob,
} from "../src/mischief.ts";

if (existsSync(".env")) process.loadEnvFile(".env");

const source = process.argv[2];
if (!source) throw new Error("Usage: npm run probe -- <landscape image path or https URL>");

const out = join("media", "probe");
await mkdir(out, { recursive: true });

// A local copy, plus a 9:16 portrait crop of it to see what portrait input does.
const landscape = join(out, "landscape.jpg");
const portrait = join(out, "portrait.jpg");
if (/^https?:/.test(source)) {
  const res = await fetch(source);
  if (!res.ok) throw new Error(`Could not fetch ${source}: ${res.status}`);
  await writeFile(landscape, new Uint8Array(await res.arrayBuffer()));
} else {
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", source, "-q:v", "3", landscape]);
}
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", landscape, "-vf", "crop=ih*9/16:ih,scale=720:1280", "-q:v", "3", portrait]);

const landscapeData = await toImageUrl(landscape);
const portraitData = await toImageUrl(portrait);
const frame = (url: string) => [{ type: "image_url", image_url: { url }, frame_type: "first_frame" }];
const base = { model: MISCHIEF_MODEL, prompt: process.env.PROBE_PROMPT ?? "Slow push in, gentle natural motion, steady camera" };

interface Case { name: string; paid: boolean; body: Record<string, unknown> }
const cases: Case[] = [
  // Expected 400s, free.
  { name: "reject duration 4", paid: false, body: { ...base, duration: 4, resolution: "480p", frame_images: frame(landscapeData) } },
  { name: "reject aspect 9:16", paid: false, body: { ...base, duration: 3, resolution: "480p", aspect_ratio: "9:16", frame_images: frame(landscapeData) } },
  { name: "reject 1080p", paid: false, body: { ...base, duration: 3, resolution: "1080p", frame_images: frame(landscapeData) } },
  { name: "reject no image", paid: false, body: { ...base, duration: 3, resolution: "480p" } },
  { name: "reject no prompt", paid: false, body: { model: MISCHIEF_MODEL, duration: 3, resolution: "480p", frame_images: frame(landscapeData) } },
  { name: "reject last_frame", paid: false, body: { ...base, duration: 3, resolution: "480p", frame_images: [...frame(landscapeData), { type: "image_url", image_url: { url: landscapeData }, frame_type: "last_frame" }] } },
  // Paid, about $0.015 each at 480p 3 s, $0.05 at 720p 5 s. The seed pair checks determinism (it was not).
  { name: "480p 3s data URL", paid: true, body: { ...base, duration: 3, resolution: "480p", frame_images: frame(landscapeData) } },
  { name: "480p 3s https URL", paid: true, body: { ...base, duration: 3, resolution: "480p", frame_images: frame(/^https?:/.test(source) ? source : landscapeData) } },
  { name: "720p 5s data URL", paid: true, body: { ...base, duration: 5, resolution: "720p", frame_images: frame(landscapeData) } },
  { name: "portrait input, no aspect", paid: true, body: { ...base, duration: 3, resolution: "480p", frame_images: frame(portraitData) } },
  { name: "no duration or resolution", paid: true, body: { ...base, frame_images: frame(landscapeData) } },
  { name: "seed 42 run A", paid: true, body: { ...base, duration: 3, resolution: "480p", seed: 42, frame_images: frame(landscapeData) } },
  { name: "seed 42 run B", paid: true, body: { ...base, duration: 3, resolution: "480p", seed: 42, frame_images: frame(landscapeData) } },
];

const results = await runProbeCases(cases, runCase);
await writeFile(join(out, "results.json"), JSON.stringify(results, null, 2));
console.table(results.map(({ name, outcome, http, cost_usd, wall_s, video }) => ({ name, outcome, http, cost_usd, wall_s, video: video ? `${video.width}x${video.height} ${video.duration_s}s ${video.fps}fps` : "" })));
const total = results.reduce((sum, r) => sum + (r.cost_usd ?? 0), 0);
console.log(`total reported cost $${total.toFixed(4)}`);

async function runCase(c: Case) {
  const started = Date.now();
  const slug = c.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  try {
    const res = await fetch(new URL("/api/v1/videos", OPENROUTER_BASE_URL), {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(c.body),
    });
    const text = await res.text();
    if (!res.ok) return { name: c.name, outcome: "rejected", http: res.status, error: text.slice(0, 400), cost_usd: 0, wall_s: secs(started) };
    const submitted = JSON.parse(text) as VideoJob;
    const statuses: string[] = [];
    const done = await poll(submitted, {
      pollIntervalMs: 3_000,
      onUpdate: (j) => statuses.push(`${((Date.now() - started) / 1000).toFixed(0)}s ${j.status}${j.status_detail ? `/${j.status_detail}` : ""}`),
    });
    const bytes = await download(done);
    const file = join(out, `${slug}.mp4`);
    await writeFile(file, bytes);
    return {
      name: c.name, outcome: "completed", http: res.status, job: done.id, submit_response: publicJob(submitted),
      final_keys: Object.keys(done), has_signed_urls: Boolean(done.urls?.length), expires_at: done.expires_at ?? null,
      cost_usd: done.usage?.cost ?? null, wall_s: secs(started), statuses: dedupe(statuses),
      bytes: bytes.length, md5: execFileSync("md5sum", [file]).toString().split(" ")[0], video: probeVideo(file),
    };
  } catch (err) {
    const e = err as MischiefError;
    return { name: c.name, outcome: "failed", http: e.status ?? null, error: String(e.message).replace(/https?:\/\/\S+/g, "[URL redacted]").slice(0, 400), job_state: publicJob(e.job), cost_usd: e.job?.usage?.cost ?? null, wall_s: secs(started) };
  }
}

function probeVideo(file: string) {
  const json = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", file]).toString());
  const v = json.streams.find((s: { codec_type: string }) => s.codec_type === "video");
  const [n, d] = String(v.r_frame_rate).split("/").map(Number);
  return {
    width: v.width, height: v.height, codec: v.codec_name, fps: Math.round((n! / (d || 1)) * 100) / 100,
    duration_s: Math.round(Number(json.format.duration) * 100) / 100,
    has_audio: json.streams.some((s: { codec_type: string }) => s.codec_type === "audio"),
  };
}

function secs(start: number) { return Math.round((Date.now() - start) / 100) / 10; }
function dedupe(list: string[]) { return list.filter((s, i) => s.split(" ")[1] !== list[i - 1]?.split(" ")[1]); }
