# Product to ad

A product page in, a 15 second ad out: copy, product shots, mischief motion variants, a voiceover and music.

Tier C, prompt only. Reference: [mischief-store](https://github.com/ZakKrevitt/mischief-store) for reading products and framing product photos, [mischief-beat-cutter](https://github.com/ZakKrevitt/mischief-beat-cutter) for music and the cut.

## Copy for AI

```text
Build a "product to ad" tool in this project on OpenRouter: the user pastes a product page
URL from their own store, and gets a 15 s 16:9 ad with voiceover and music.
Use https://github.com/ZakKrevitt/mischief-store (src/mischief.ts, copy it in as-is, product
reading in src/app/shopify.ts, 16:9 framing in src/app/canvas.ts, AGENTS.md) and https://github.com/ZakKrevitt/mischief-beat-cutter
(Lyria music, the frame-exact ffmpeg cut) as reference implementations.
Steps:
1. Read the product title, description, price and images (Shopify products.json or the page's
   structured data). A chat model writes a 15 s script: 3 to 4 beats, a voiceover line per
   beat, and one closing line. Only use claims that appear on the page; list them for review.
2. Shots: use the store's own product photos padded to 16:9, or, if the user asks, generate a
   lifestyle still per beat with an image model, sending the real product photo as an input
   image. Image models still redraw products: show each still next to the photo for approval.
3. Motion: 3 mischief variants per beat at 5 s 720p, so the starred take is the one used (a
   redo at another resolution would be a new, unreviewed clip, since seeds do not repeat).
   The user stars one per beat after checking it against the product photo.
4. Voiceover with a speech model; a 30 s music clip trimmed to 15 s, ducked under the voice.
5. ffmpeg cuts beats to the voiceover timing, adds the closing card with the price and the
   product name as real text (not generated), and writes the MP4.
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

12 takes at 5 s 720p $0.60, voice a few cents, music $0.04. About $0.70, plus about $0.14 per generated lifestyle still. Prices from OpenRouter on 2026-12-01; check the current ones.

## Watch out

- A video model can change a product's shape, label or colour. Check every clip against the photo; ads must show the real product.
- Use only products and photos the user has rights to.
