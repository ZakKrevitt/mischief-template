# Game NPC kit

For each character: a dialogue set, a voice and mood portraits, exported as files a game engine can load.

Tier C, prompt only. Reference: [mischief-swarm](https://github.com/ZakKrevitt/mischief-swarm) for loops from one image, [mischief-atlas](https://github.com/ZakKrevitt/mischief-atlas) for a labeled grid of clips.

## Copy for AI

```text
Build a game NPC kit generator in this project on OpenRouter: the user describes a cast of
characters (name, role, personality, look), and gets for each one a dialogue set, voiced lines
and mood portraits, plus a JSON manifest a game engine can load.
Use https://github.com/ZakKrevitt/mischief-swarm (src/mischief.ts, copy it in as-is,
src/app/swarm.ts, AGENTS.md) and https://github.com/ZakKrevitt/mischief-atlas (a static page of
labeled clips) as reference implementations.
Per character:
1. Dialogue: a chat model writes 20 to 40 lines tagged by situation (greet, trade, quest,
   farewell, hurt) and mood, in the character's voice, as JSON.
2. Voice: pick a voice id from GET /api/v1/audio/speech/models once per character and keep it
   fixed; render every line to OGG or MP3. Cache by a hash of text and voice.
3. Portrait: one 16:9 portrait from an image model with a shared style line for the whole
   cast (or the user's art padded to 16:9), then mischief loops for neutral, happy, angry,
   sad and surprised, 3 s at 480p, looped by ping-pong. The user stars one per mood.
4. Export: a folder per character with audio, loops (WebM and MP4) and a manifest mapping each
   line to its audio file and mood loop. Build a static preview page that plays a line with
   its loop.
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

Per character: 1 portrait about $0.14, 5 loops at 3 s 480p $0.08, 30 voiced lines usually under $0.20, dialogue a cent or two. About $0.40 per character. Prices from OpenRouter on 2026-12-01; check the current ones.

## Watch out

- The mood loops are not lip sync. Say so in the export notes.
- Run the whole cast at once only after one character looks right.
