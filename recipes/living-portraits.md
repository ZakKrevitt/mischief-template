# Living portraits for games

Character art to idle loops, five moods per character, ready to drop into a game or a character select screen.

Tier B, prompt only. Reference repo: [mischief-swarm](https://github.com/ZakKrevitt/mischief-swarm) (one image, many prompts, a contact sheet, starring favourites).

## Copy for AI

```text
Build a "living portraits" tool in this project using tbc/mischief-1 on OpenRouter: one piece
of character art becomes five idle loops, one per mood (calm, happy, angry, scared, thinking),
shown in a grid so the user can star the best take of each mood and export them.
Use https://github.com/ZakKrevitt/mischief-swarm as the reference implementation, especially
src/mischief.ts (copy it in as-is), src/app/swarm.ts and AGENTS.md.
Framing: character art is usually portrait. mischief outputs 16:9 only and center-crops other
shapes, which cuts off heads. Place the art on a 16:9 canvas first (extend the background with
an image model, or pad with a matching colour) and keep the face in the middle third.
Prompts: keep the camera still and describe only small motion for the mood: breathing, blinks,
hair and cloth movement, a glance, a small smile. Large motion breaks the loop.
Loops: mischief cannot end on its first frame (no last_frame), so make each loop by ping-pong or
a 0.5 s crossfade with ffmpeg. Export each starred loop as MP4 and WebM, plus a sprite-ready
PNG sequence on request, and a JSON manifest of character, mood, file, prompt and cost.
Make 2 takes per mood by default (10 clips per character), 3 s at 480p.
mischief limits: image to video only, every clip needs a start image AND a prompt. 16:9 only,
3 or 5 s, 480p (832x480) or 720p (1280x720), 16 fps, no audio, seed not repeatable.
The API is async: POST /api/v1/videos, poll the polling_url until completed, then download
/api/v1/videos/{id}/content?index=0 within 24 hours. Read the key from OPENROUTER_API_KEY in
.env and never hardcode it. Run at most 3 clips at once; estimate the batch, confirm above $5,
stop hard at $20. Show the cost and wall time of every clip and the total. Never retry a
submit automatically: each submit is a paid generation.
```

## Start frame idea

"1990s Japanese cel animation still, hand-painted gouache background, bold black ink outlines, hard cel shadows, slight film grain, saturated jewel tones. Wide 16:9. A small ecovillage repair robot with exposed copper wiring sits on an orchard ladder, centred, face in the middle third, plum trees and solar panels behind."

## Cost of a typical run

10 clips at 3 s 480p: $0.15 per character.

## Watch out

- Faces drift between takes. Star per mood rather than expecting one take to match the art exactly.
- Use only character art you own or have rights to.
