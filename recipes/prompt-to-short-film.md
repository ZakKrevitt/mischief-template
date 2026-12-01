# Prompt to short film

One idea in, a 30 to 60 second short out: script, start frames, mischief previews, narration, a score, an ffmpeg cut, and Seedance only on the hero shots.

Tier C, prompt only. Reference: [mischief-draft-to-final](https://github.com/ZakKrevitt/mischief-draft-to-final) for drafts and Seedance finals, [mischief-beat-cutter](https://github.com/ZakKrevitt/mischief-beat-cutter) for music and the ffmpeg cut.

## Copy for AI

```text
Build a "prompt to short film" pipeline in this project on OpenRouter: the user types one idea,
and the app makes a 30 to 60 second short with narration and music.
Use https://github.com/ZakKrevitt/mischief-draft-to-final (src/mischief.ts, src/app/seedance.ts,
AGENTS.md) and https://github.com/ZakKrevitt/mischief-beat-cutter (Lyria music, the frame-exact
ffmpeg cut) as reference implementations. Copy src/mischief.ts in as-is.
Steps, each one a separate command or button so the user can stop and edit between them:
1. Plan: a chat model writes a script and a shot list as JSON (8 to 12 shots, each with a
   still prompt, a motion prompt, a duration of 3 or 5 s, and a narration line), plus one style
   line used in every still prompt so the shots match.
2. Stills: one 16:9 start frame per shot with an image model. Show them as a storyboard; the
   user can regenerate any one before going on.
3. Previews: 2 mischief takes per shot at 480p. The user stars one per shot.
4. Voice: narration with a text-to-speech model, one file per line, and measure each line's
   length so the shot timing follows the voice.
5. Score: a 30 s music clip (or the user's own track), looped or trimmed under the cut.
6. Cut: ffmpeg joins the starred takes in order, lays narration and music underneath (duck the
   music under speech), and writes an MP4.
7. Finals: the user marks up to 3 hero shots; send each one's start frame and exact motion
   prompt to Seedance at 720p, ask before every final, and swap the finals into the cut.
Before writing code, check the current model ids, parameters and prices; do not trust
ids from memory. Stills: GET /api/v1/models?output_modalities=image. Speech: GET
/api/v1/audio/speech/models (POST /api/v1/audio/speech, OpenAI compatible). Transcription:
GET /api/v1/models?output_modalities=transcription (POST /api/v1/audio/transcriptions with
base64 input_audio). Video: GET /api/v1/videos/models.
Known to work on 2026-12-01: stills with google/gemini-3-pro-image through
/api/v1/chat/completions, modalities ["image","text"], image_config {"aspect_ratio":"16:9"}
(4K only on google/gemini-3-pro-image-preview); music with google/lyria-3-clip-preview
through /api/v1/chat/completions, streamed, modalities ["text","audio"], $0.04 per 30 s clip
(the model list shows its price as 0; the real price is in the description); final takes with
bytedance/seedance-2.0, about $0.76 for 5 s at 720p, through the same async video API.
Listed but not tested by the kit authors: elevenlabs/eleven-v4-turbo (speech) and
elevenlabs/scribe-v2 (transcription).
mischief limits: image to video only, every clip needs a start image AND a prompt.
16:9 only (other shapes are center-cropped), 3 or 5 s, 480p (832x480) or 720p (1280x720),
16 fps, no audio, no last_frame, seed not repeatable. The async video API: POST
/api/v1/videos, poll the returned polling_url until status is completed, then download
/api/v1/videos/{id}/content?index=0 within 24 hours.
Read the key from OPENROUTER_API_KEY in .env and never hardcode it. Before spending,
show an estimate for the whole run, broken down by step; confirm above $5 and stop hard at
$20 (createBudget and createBatchGuard in src/mischief.ts), with at most 3 video jobs at once.
Save each job id as soon as it is submitted, and cache every paid output by a hash of its
inputs so a rerun never pays twice. Show the cost and wall time of every call and the total.
Never retry a paid submit automatically.
```

## Cost of a typical run

8 stills about $1.10, 16 drafts at 5 s 480p $0.40, narration a few cents, music $0.04, 2 Seedance finals about $1.52. About $3.10 in all. Prices from OpenRouter on 2026-12-01; check the current ones.

## Watch out

- The plan step decides everything else. Let the user edit the shot list JSON before any paid step.
- Seedance is the expensive step by far. Keep it opt-in, per shot.
