# Track to visualizer

A generated or supplied track in, a music video out: beat detection, mischief clips, every cut on the beat.

Tier C, prompt only. Reference: [mischief-beat-cutter](https://github.com/ZakKrevitt/mischief-beat-cutter), which already does most of this.

## Copy for AI

```text
Build a track visualizer in this project on OpenRouter: the user brings a track or describes
one, and gets a 16:9 video whose clips cut on the beat.
Use https://github.com/ZakKrevitt/mischief-beat-cutter as the reference implementation,
especially src/beat_cutter/mischief.py (copy it in as-is), music.py, beats.py, render.py and
AGENTS.md.
The Python client has Budget (approve, reserve, settle) and map_with_concurrency, but no batch
guard: port createBatchGuard's rule from https://github.com/ZakKrevitt/mischief-template
AGENTS.md (stop on 401/402/403, after 3 submit failures in a row from 5xx, network or 429, or
after 5 possibly billed submit failures in the batch). Where the rules below name
createBudget and createBatchGuard in src/mischief.ts, use those Python equivalents.
Steps:
1. Track: the user uploads one, or a chat model turns their description into a music prompt
   (name the tempo and ask for the kick from the first bar, so the beat grid is clean) and
   Lyria makes a 30 s clip. Lyria returns MP3 (sometimes headerless PCM: check the bytes and
   the length before using it, as music.py does).
2. Beats: detect beats with librosa, tracking onsets below 250 Hz so the kick sets the grid,
   and pick a window of whole bars.
3. Visuals: a chat model reads the track's mood and writes 4 to 6 still prompts with one shared
   style line; make the stills with an image model, then plan clips across them with varied
   motion prompts, 3 s at 480p.
4. Cut: ffmpeg cuts on beats, rounding each cut to the output frame grid and trimming each
   segment to an exact frame count so the edit never drifts, then muxes the track.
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
model returns no timestamps, time things from the audio file lengths instead.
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

Track $0.04, 6 stills about $0.85, 20 clips at 3 s 480p $0.30. About $1.20 for a 30 s video. Prices from OpenRouter on 2026-12-01; check the current ones.

## Watch out

- Uploaded tracks must be the user's own or licensed.
- Generated music may have its own terms of use. Check them before publishing.
