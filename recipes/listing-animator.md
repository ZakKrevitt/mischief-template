# Listing animator

Property photos to slow push-ins and drifts, so a listing gallery feels like a walkthrough.

Tier B, prompt only. Reference repo: [mischief-store](https://github.com/ZakKrevitt/mischief-store) (batch animation of a set of photos, framing for 16:9, a wall of loops).

## Copy for AI

```text
Build a listing animator in this project using tbc/mischief-1 on OpenRouter: the user uploads
a set of property photos, each becomes a slow camera move, and the app shows them as a gallery
and exports a 30 s slideshow MP4 with crossfades.
Use https://github.com/ZakKrevitt/mischief-store as the reference implementation, especially
src/mischief.ts (copy it in as-is), its 16:9 framing (src/app/canvas.ts), and AGENTS.md.
Prompts: camera moves only, never changes to the property. Offer a short list (slow push in,
slow drift left, slow drift right, gentle crane up) and append to every prompt: "the room and
everything in it stay exactly the same; only the camera moves; no new objects".
Framing: interior photos are often 4:3 or 3:2. mischief center-crops to 16:9, so show the user
the crop before submitting and let them shift it, or pad with a blurred copy.
Label every output "AI camera motion" and keep the original photo beside it in the gallery.
Default 5 s at 720p. Run at most 3 clips at once; estimate the batch, confirm above $5, stop
hard at $20 (createBudget and createBatchGuard). Save each job id as soon as it is submitted.
mischief limits: image to video only, every clip needs a start image AND a prompt. 16:9 only,
3 or 5 s, 480p (832x480) or 720p (1280x720), 16 fps, no audio, seed not repeatable.
The API is async: POST /api/v1/videos, poll the polling_url until completed, then download
/api/v1/videos/{id}/content?index=0 within 24 hours. Read the key from OPENROUTER_API_KEY in
.env and never hardcode it. Show the cost and wall time of every clip and the total. Never
retry a submit automatically: each submit is a paid generation.
```

## Cost of a typical run

12 photos at 5 s 720p: $0.60.

## Watch out

- A video model can invent detail: a wider room, a window that is not there. Review every clip before it goes on a listing; misleading listing media can break advertising rules where you sell.
- Use only photos the user has the rights to.
