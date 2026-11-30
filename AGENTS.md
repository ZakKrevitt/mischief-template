# AGENTS.md

Notes for coding agents working in this repo or copying its client into another project.

## What this repo is

The shared base for the mischief starter kits. It has no app of its own. It holds:

- `src/mischief.ts`: the client. Copy it unchanged into each kit so every kit calls mischief the same way. No runtime dependencies.
- `scripts/test-run.ts`: runs one sample image through mischief, writes `media/`, logs cost and wall time to `media/runs.jsonl`.
- `scripts/probe.ts`: the test calls that confirm the API facts below. Run it again when OpenRouter changes something.
- `scripts/check-keys.sh`: the key check, also run as the pre-push hook.

## The model

| Fact | Value | Source |
| --- | --- | --- |
| Model id | `tbc/mischief-1` (canonical `tbc/mischief-1-20261023`) | `GET /api/v1/videos/models` |
| Provider | Ambient | `GET /api/v1/models/tbc/mischief-1/endpoints` |
| Input | One image as `first_frame`, plus an optional text prompt | models API: `supported_frame_images: ["first_frame"]` |
| Aspect ratio | 16:9 only | models API: `supported_aspect_ratios: ["16:9"]` |
| Resolution | `480p` (854x480) or `720p` (1280x720) | models API |
| Duration | 3 or 5 seconds | models API |
| Audio | None | models API: `generate_audio: false` |
| Seed | Supported | models API: `seed: true` |
| Passthrough options | None | models API: `allowed_passthrough_parameters: []` |
| Price | 0.5 cents per output second at 480p, 1 cent at 720p | models API `pricing_skus` |

So a 5 second clip costs $0.025 at 480p and $0.05 at 720p. A 3 second 480p draft costs $0.015.

Probe results (pending the first real run of `npm run probe`):

- [ ] Out-of-range duration, aspect ratio and resolution are rejected at submit with a 400, at no cost.
- [ ] Portrait input without `aspect_ratio`: output size and whether it crops or pads.
- [ ] `data:` URL images accepted (the client sends local files this way).
- [ ] Defaults when `duration` and `resolution` are omitted.
- [ ] Prompt optional.
- [ ] Same seed gives the same clip.
- [ ] Typical wall time per clip, and whether `usage.cost` is reported on the completed job.

## The API flow

The video API is async. Three calls:

```text
POST /api/v1/videos                         -> { id, polling_url, status: "pending" }
GET  <polling_url>   (repeat every ~5 s)    -> status: pending -> in_progress -> completed
GET  /api/v1/videos/{id}/content?index=0    -> MP4 bytes
```

Request body the client sends:

```json
{
  "model": "tbc/mischief-1",
  "prompt": "Slow push in, steam rising from the cup",
  "duration": 5,
  "resolution": "480p",
  "aspect_ratio": "16:9",
  "seed": 7,
  "frame_images": [
    { "type": "image_url", "image_url": { "url": "data:image/jpeg;base64,..." }, "frame_type": "first_frame" }
  ]
}
```

Job fields worth knowing: `status_detail` (`submitting`, `queued_at_provider`, `generating`, `finalizing`), `progress` (0 to 100, only some providers), `unsigned_urls` (need the API key), `urls` (signed, no key needed, valid until `expires_at`: treat them like secrets), `usage.cost` in USD once completed. Terminal states are `completed`, `failed`, `cancelled` and `expired`.

## Rules for code that calls mischief

- Every submit is a paid generation. Never retry a submit automatically. Retry only polls and downloads, and only on 429 or 5xx (the client does this).
- Validate duration and resolution before submitting (`validateRequest`). The API would reject them anyway, but a local error is clearer.
- Show cost and wall time for every run. Use `usage.cost` when present, the price table otherwise.
- Kits that run many clips use `createBudget` (confirm above $5, hard stop at $20) and `mapWithConcurrency` with a limit of 3.
- The key comes from `OPENROUTER_API_KEY` in `.env`. The client sends it only to openrouter.ai.
- For a vertical or square result, generate 16:9 and crop afterwards with ffmpeg; mischief cannot output portrait.
- No start image yet? Make a still with a cheap image model first, then animate it.

## Extending

- A new kit copies `src/mischief.ts` as-is. Put kit code in `src/app/`. If the client needs a change, make it here first and copy it out, so the kits stay in step.
- Keep the request builder in `submit()` the only place that knows the body shape.
- Run `npm test` (offline, fetch is faked) and `npm run typecheck` before pushing.

## What broke or surprised

- OpenRouter's general model list (`/api/v1/models`) shows mischief pricing as 0. The real prices are only in `/api/v1/videos/models` under `pricing_skus`.
