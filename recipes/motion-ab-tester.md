# Motion A/B tester

Ten motion variants per product image, served as an A/B test at the edge, with clicks counted per variant.

Tier B, prompt only. Reference repo: [mischief-store](https://github.com/ZakKrevitt/mischief-store) (reading a store's products, framing product photos for 16:9, walls of loops).

## Copy for AI

```text
Build a motion A/B tester for product pages in this project using tbc/mischief-1 on OpenRouter.
Use https://github.com/ZakKrevitt/mischief-store as the reference implementation, especially
src/mischief.ts (copy it in as-is), its 16:9 framing of product photos (src/app/canvas.ts), and AGENTS.md.
Step 1, generate: for each product image, make up to 10 motion variants from a list of short
prompts (slow push in, slow orbit, gentle turntable, light sweep, fabric breeze, and so on),
3 s at 480p, as loops (ping-pong or a 0.5 s crossfade with ffmpeg, because mischief has no
last_frame). Pad non-16:9 photos to 16:9 with a blurred copy or a colour backdrop first, since
mischief center-crops anything else. Run at most 3 clips at once. Estimate the batch before
starting: confirm above $5, stop hard at $20 (createBudget and createBatchGuard in
src/mischief.ts). Save each job id as soon as it is submitted.
Step 2, serve: an edge function (Vercel or Cloudflare) assigns each visitor a variant with a
sticky cookie, always including the plain still image as the control. Log impressions and
clicks per variant. Show a small results page with click rate per variant, the number of
impressions, and a note when there are too few impressions to call a winner (use a simple
two-proportion test and say which one).
mischief limits: image to video only, every clip needs a start image AND a prompt. 16:9 only,
3 or 5 s, 480p (832x480) or 720p (1280x720), 16 fps, no audio, seed not repeatable.
The API is async: POST /api/v1/videos, poll the polling_url until completed, then download
/api/v1/videos/{id}/content?index=0 within 24 hours, and serve your own copy (never the
signed OpenRouter URL). Read the key from OPENROUTER_API_KEY in .env, server side only.
Show the cost and wall time of every clip and the total. Never retry a submit automatically:
each submit is a paid generation.
```

## Cost of a typical run

10 variants of one product at 3 s 480p: $0.15. A 20-product catalogue: $3.

## Watch out

- Use only product photos you own or have the right to use.
- Ten variants split traffic ten ways. Most stores will not reach a clear winner on one product; start with 3 or 4 variants plus the still.
- Video weighs more than a still. Measure page load with and without the loop, or the test measures speed, not motion.
