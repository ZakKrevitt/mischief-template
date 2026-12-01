# mischief-template

A small, dependency-free TypeScript client for [tbc/mischief-1](https://openrouter.ai/tbc/mischief-1) on OpenRouter, and the shared layout for the mischief starter kits. Give it a photo and a motion prompt; get back a 3 or 5 second clip, with the cost and time of the run.

![A hand-inked robot orchard: three robots harvest fruit between solar panels while a goat chews a plum](media/orchard-720p-5s-2026-12-01T00-12-04.gif)

5 s at 720p from `samples/orchard.jpg`, $0.05, 19.8 s wall time. Prompt and cost in `media/runs.jsonl`.

## Copy for AI

```text
Add image-to-video generation to this project using tbc/mischief-1 on OpenRouter.
Use https://github.com/ZakKrevitt/mischief-template as the reference implementation,
especially src/mischief.ts (copy it in as-is) and AGENTS.md (the API facts and limits).
mischief is image to video only: it needs one start image (first frame) and a prompt,
both required. Output is 16:9 only (other image shapes are center-cropped), 3 or 5 seconds,
480p (832x480) or 720p (1280x720), 16 fps, no audio. A seed is accepted but not repeatable.
The API is async: POST /api/v1/videos, poll the returned polling_url until status is
completed, then download /api/v1/videos/{id}/content?index=0.
Read the key from OPENROUTER_API_KEY in .env and never hardcode it.
Show the cost and wall time of each run (usage.cost on the completed job). A clip takes
about 16 to 27 s. Download it within 24 hours.
Never retry a submit automatically: each submit is a paid generation.
```

## Quickstart

Needs Node 20.12 or newer. ffmpeg is optional (for GIF previews).

```bash
git clone https://github.com/ZakKrevitt/mischief-template && cd mischief-template
npm install
cp .env.example .env        # then paste your key from openrouter.ai/settings/keys
npm run test-run            # animates the first image in samples/
```

Options:

```bash
npm run test-run -- samples/orchard.jpg --resolution 720p --duration 3 --seed 7
npm run test-run -- --prompt "slow push in, steam rising from the cup"
```

## Use the client

```ts
import { generate } from "./src/mischief.ts";

const clip = await generate({
  image: "samples/orchard.jpg",        // path, https URL, data URL or bytes
  prompt: "slow dolly left, people walking past",   // required
  duration: 5,                        // 3 or 5, default 3
  resolution: "480p",                 // 480p or 720p, default 480p
});
// clip.video is the MP4, clip.costUsd and clip.wallTimeMs are the bill
```

`submit`, `poll` and `download` are exported too, for apps that store the job id and check back later.

## What it costs

| Clip | Cost |
| --- | --- |
| 3 s at 480p | $0.015 |
| 5 s at 480p | $0.025 |
| 5 s at 720p | $0.05 |

Every run prints the cost reported by OpenRouter and the wall time, and appends them to `media/runs.jsonl`. A clip takes about 16 to 27 seconds.

## When not to use it

mischief is for fast, cheap drafts: trying many motions on one image, previews, loops. It does not do text to video, portrait output (other shapes are center-cropped to 16:9), audio, clips longer than 5 seconds, anything above 720p or repeatable results from a seed. For the final take, use [Seedance](https://openrouter.ai/bytedance/seedance-2.0) on OpenRouter with the same start frame and prompt.

## More recipes

[recipes/](recipes/README.md) has 15 Copy for AI prompts for apps built on the kits: previs to code, motion A/B tests, living portraits for games, a prompt to short film pipeline with narration and music, and more.

## Layout

```text
src/mischief.ts       the client: submit, poll, download, cost, batch guard, concurrency
scripts/test-run.ts   one sample through mischief, writes media/ and a cost log
scripts/probe.ts      test calls that confirm the API facts in AGENTS.md
scripts/check-keys.sh key check, also the pre-push hook
scripts/finish.sh     optional old-cartoon ffmpeg pass (npm run finish)
samples/              start images (16:9) and STYLE.md, the sample art direction
media/                clips and GIFs from test runs
AGENTS.md             API facts and rules for coding agents
PROMPT.md             the Copy for AI prompt
recipes/              prompt-only kits that build on the repos
```

## Keys

The key lives only in `.env`, which git ignores. `npm install` turns on a pre-push hook that refuses to push anything that looks like a key, in the files or in history. Run it by hand with `npm run check-keys`.

## License

MIT
