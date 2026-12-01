# Character with a voice

A chat character with its own voice and a portrait that idles, talks and reacts. It is mood loops, not lip sync.

Tier C, prompt only. Reference: [mischief-swarm](https://github.com/ZakKrevitt/mischief-swarm) for making a set of loops from one image.

## Copy for AI

```text
Build a talking character in this project on OpenRouter: a chat agent with a fixed persona,
its replies spoken with a text-to-speech voice, and a portrait that switches between mischief
loops for idle, talking and reacting moods while it speaks.
Use https://github.com/ZakKrevitt/mischief-swarm as the reference implementation, especially
src/mischief.ts (copy it in as-is), src/app/swarm.ts and AGENTS.md.
Setup (paid, once per character): one 16:9 portrait from an image model (or the user's own art
padded to 16:9, face in the middle third), then mischief loops: idle (breathing, blinks),
talking (mouth and head moving, generic, not matched to words), happy, surprised, thinking.
2 takes each at 3 s 480p; the user stars one per mood. Make loops by ping-pong or a 0.5 s
crossfade with ffmpeg.
Runtime (cheap, per message): the chat model replies with the text and a mood tag; speak the
text with a speech model at a fixed voice id; play the talking loop while audio plays, then
the mood loop for a second, then idle. Cache speech by a hash of text and voice.
Be clear in the UI that the mouth is not synced to the words. If the user wants lip sync, point
them to a lip sync or avatar model in GET /api/v1/videos/models instead and check its price.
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

Setup: 1 portrait about $0.14, 10 loops at 3 s 480p $0.15. Per reply: the chat call plus speech, usually well under a cent for a short line. Prices from OpenRouter on 2026-12-01; check the current ones.

## Watch out

- Keep the talking loop's motion small, or the mismatch with the words shows.
- Do not clone a real person's voice without their consent.
