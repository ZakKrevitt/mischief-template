# Lesson builder

A topic in, a narrated lesson video out: script, diagrams drawn as code, mischief scenes, narration and captions.

Tier C, prompt only. Reference: [mischief-template](https://github.com/ZakKrevitt/mischief-template) for the client, [mischief-beat-cutter](https://github.com/ZakKrevitt/mischief-beat-cutter) for the ffmpeg assembly.

## Copy for AI

```text
Build a lesson builder in this project on OpenRouter: the user enters a topic and an
audience, and gets a 1 to 3 minute narrated lesson video with diagrams and captions.
Use https://github.com/ZakKrevitt/mischief-template (src/mischief.ts, copy it in as-is, and
AGENTS.md) and https://github.com/ZakKrevitt/mischief-beat-cutter (the ffmpeg assembly) as
reference implementations.
Steps:
1. A chat model writes the lesson as JSON: sections, each with narration, and a visual that is
   either a diagram or a scene.
2. Diagrams: have the chat model write SVG (or Mermaid) and render it to a 1280x720 PNG.
   Do not use an image or video model for anything with labels or numbers: they garble text.
   Animate diagrams with simple code (reveal parts in order), not with mischief.
3. Scenes: one 16:9 still per scene from an image model, then a mischief clip (5 s, 480p),
   held or looped to fit the narration.
4. Narration with a speech model, one file per section. Captions: transcribe the narration
   with verbose_json word timestamps (or align the script text to it) and write an SRT. If the model returns no
   timestamps, time captions from each section's narration file length, split by sentence.
5. ffmpeg assembles visuals to the narration timing, adds the captions, and writes the MP4.
Show the script and diagrams for review before any paid step.
Before writing code, check the current model ids, parameters and prices; do not trust
ids from memory. Stills: GET /api/v1/models?output_modalities=image. Speech: GET
/api/v1/audio/speech/models (POST /api/v1/audio/speech, OpenAI compatible). Transcription:
GET /api/v1/models?output_modalities=transcription (POST /api/v1/audio/transcriptions with
base64 input_audio). Video: GET /api/v1/videos/models.
Known to work on 2026-12-01: stills with google/gemini-3-pro-image through
/api/v1/chat/completions, modalities ["image","text"], image_config {"aspect_ratio":"16:9"}
(4K only on google/gemini-3-pro-image-preview); music with google/lyria-3-clip-preview
through /api/v1/chat/completions with stream: true, modalities ["text","audio"] and
audio {"format":"pcm16"}; base64 audio arrives in choices[0].delta.audio.data, so decode each
chunk on its own and join the bytes. It came back as MP3 despite asking for pcm16: check the
magic bytes, and wrap headerless PCM as 48 kHz stereo WAV. $0.04 per 30 s clip (the model list
shows its price as 0; the real price is in the description). Final takes with
bytedance/seedance-2.0: 4 to 15 s only (no 3 s), about $0.76 for 5 s at 720p, through the same
async video API.
Listed but not tested by the kit authors: elevenlabs/eleven-v4-turbo (speech) and
elevenlabs/scribe-v2 (transcription). The transcription request shape (base64 input_audio,
verbose_json with segment or word timestamps) is from the docs and also untested: if the
model returns no timestamps, fall back as the steps below say.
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

4 scene stills about $0.55, 4 clips at 5 s 480p $0.10, narration and transcription a few cents. Under $1 for a short lesson. Prices from OpenRouter on 2026-12-01; check the current ones.

## Watch out

- Check the facts in the script. A fluent narration of a wrong fact is worse than no lesson.
- Keep mischief for atmosphere. The diagrams carry the teaching.
