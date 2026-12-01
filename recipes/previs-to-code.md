# Previs to code

Draft a shot in mischief, then have a coding model rebuild it as a Three.js scene that uses mischief loops as moving textures.

Tier B, prompt only. Reference repo: [mischief-draft-to-final](https://github.com/ZakKrevitt/mischief-draft-to-final) (shots, takes, starring a favourite).

## Copy for AI

```text
Build a "previs to code" tool in this project using tbc/mischief-1 on OpenRouter.
Use https://github.com/ZakKrevitt/mischief-draft-to-final as the reference implementation,
especially src/mischief.ts (copy it in as-is) and AGENTS.md.
Flow: the user gives one 16:9 start image and a motion prompt. Make 3 draft takes with
mischief (3 s, 480p) and let the user star one. Extract 4 frames from the starred take with
ffmpeg and send them with the prompt to a vision chat model on OpenRouter, asking for a JSON
scene plan: camera position and path, a few planes or boxes for the main layers (foreground,
subject, background) with their depth, and which layer gets which texture. Then generate a
Three.js page from that plan: each layer is a plane with a VideoTexture from a mischief loop
(or the still), the camera follows the planned path, and the scene is a plain HTML page with
no build step, served by a static server (for example npx serve): opened as a file:// page,
the browser treats the videos as cross-origin and WebGL refuses the textures. Say so in the
README. The result is a blockout to iterate on, not a match of the clip: say so in
the UI.
mischief limits: image to video only, every clip needs a start image AND a prompt. Output is
16:9 only (other shapes are center-cropped), 3 or 5 s, 480p (832x480) or 720p (1280x720),
16 fps, no audio, and it does not accept a last_frame. A seed is accepted but not repeatable.
The API is async: POST /api/v1/videos, poll the returned polling_url until status is completed,
then download /api/v1/videos/{id}/content?index=0 within 24 hours.
Loops for textures: mischief cannot end on its first frame, so make loops by ping-pong
(the clip, then the clip reversed) or by crossfading the last 0.5 s into the first with ffmpeg.
Read the key from OPENROUTER_API_KEY in .env and never hardcode it. Check the vision model id
in GET /api/v1/models before using it. Show the cost and wall time of every call and the total.
Save each job id as soon as it is submitted. Never retry a submit automatically: each submit
is a paid generation.
```

## Start frame idea

A layered scene reads best, because the coding model has clear planes to rebuild. For example, made with `google/gemini-3-pro-image` at 16:9: "A photoreal CG cinematic still of a solarpunk ecovillage gate: weathered chalk-white carved stone fused with verdigris bronze, a robot gardener walking through the arch, terraced orchards behind, soft overcast light, shallow depth of field, 35mm anamorphic film still."

## Cost of a typical run

3 takes at 3 s 480p: $0.045. One vision call: a few cents. Total under $0.10.

## Watch out

- The rebuild is a rough layout. Depth from four frames is a guess; let the user nudge planes.
- Browsers block autoplaying video with sound; mischief has none, but set `muted` and `playsinline` on the video elements anyway.
