# Podcast to video

An audio episode in, a video out: transcription finds the key moments, each gets a generated still and a mischief cutaway, and a voiced intro opens it.

Tier C, prompt only. Reference: [mischief-beat-cutter](https://github.com/ZakKrevitt/mischief-beat-cutter) for the ffmpeg assembly, [mischief-template](https://github.com/ZakKrevitt/mischief-template) for the client.

## Copy for AI

```text
Build a "podcast to video" tool in this project on OpenRouter: the user gives an audio
episode (theirs, or one they have rights to) and gets a 16:9 video with cutaways on the key
moments, captions, and a short voiced intro.
Use https://github.com/ZakKrevitt/mischief-template (src/mischief.ts, copy it in as-is, and
AGENTS.md) and https://github.com/ZakKrevitt/mischief-beat-cutter (the ffmpeg assembly) as
reference implementations.
Steps:
1. Transcribe with a transcription model, response_format verbose_json with segment
   timestamps. Long files may hit the endpoint's size limit: check the docs and split the
   audio into chunks with ffmpeg if needed, then offset the timestamps. If the model returns no
   timestamps, transcribe in 60 s chunks and use each chunk's offset as its time.
2. A chat model reads the transcript and picks 6 to 10 key moments (start, end, a one-line
   summary, and an image prompt that illustrates the idea, not the speakers' faces).
3. One 16:9 still per moment with an image model, then a mischief cutaway (5 s, 480p) from
   each still. Between moments, show a simple title card with the episode art.
4. A 10 s intro script from the chat model, voiced with a text-to-speech model.
5. ffmpeg assembles intro, then the full episode audio with the cutaways placed at their
   timestamps (each cutaway looped or held to fill its moment) and burned-in or sidecar
   captions from the transcript.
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

Transcription of a 30 min episode: check the model's per-minute price. 8 stills about $1.10, 8 cutaways at 5 s 480p $0.20, intro voice a few cents. Around $1.50 plus transcription. Prices from OpenRouter on 2026-12-01; check the current ones.

## Watch out

- Do not generate images of the real hosts or guests. Illustrate ideas, not people.
- A 5 s cutaway over a two-minute moment looks thin. Hold it, slow it, or mix in the title card.
