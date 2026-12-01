# Recipes

Prompt-only kits: paste one into your coding agent and it builds the app in your project, using a working mischief repo as the reference. Each file has the Copy for AI prompt, a start frame idea where one helps, the cost of a typical run, and what to watch out for.

The full kits with code and real output are the repos at the top of each prompt. These recipes have not been built or run by us yet; the prompts state the API facts we tested and point at code that has run.

## Tier B: one app on mischief

| Recipe | What it builds | Reference repo |
| --- | --- | --- |
| [Previs to code](previs-to-code.md) | Draft a shot, rebuild it as a Three.js scene with mischief loops as textures | draft-to-final |
| [Motion A/B tester](motion-ab-tester.md) | Motion variants per product image, served as an edge A/B test | store |
| [README and OG motion](readme-og-motion.md) | A build step that turns hero images into 3 s loops | template |
| [Living portraits for games](living-portraits.md) | Character art to idle loops, five moods each | swarm |
| [Listing animator](listing-animator.md) | Property photos to slow camera moves | store |
| [Motion comic](motion-comic.md) | Comic panels animated one by one, lettering kept as text | atlas |
| [Data-driven scenes](data-driven-scenes.md) | The weather picks the motion for a city photo | template |
| [Event booth](event-booth.md) | Guest photos to loops on a screen, opt-in only | swarm |

## Tier C: multimodal pipelines on one OpenRouter key

A chat model plans, an image model makes start frames, mischief previews the motion, a speech model narrates, Lyria scores it, and Seedance finishes only the hero shots. Each prompt tells the agent to check the current model ids before writing code.

| Recipe | What it builds | Reference repos |
| --- | --- | --- |
| [Prompt to short film](prompt-to-short-film.md) | One idea to a narrated, scored short with Seedance hero shots | draft-to-final, beat-cutter |
| [Podcast to video](podcast-to-video.md) | Transcript, key moments, cutaways and a voiced intro | template, beat-cutter |
| [Character with a voice](character-with-a-voice.md) | A chat character that speaks, with mood loops (not lip sync) | swarm |
| [Product to ad](product-to-ad.md) | A product page to a 15 s ad with voiceover and music | store, beat-cutter |
| [Lesson builder](lesson-builder.md) | A narrated lesson with code-drawn diagrams and captions | template, beat-cutter |
| [Game NPC kit](game-npc-kit.md) | Dialogue, a voice and mood portraits per character | swarm, atlas |
| [Track to visualizer](track-to-visualizer.md) | A generated or supplied track cut to the beat | beat-cutter |

## What every recipe assumes

- `tbc/mischief-1` is image to video only. Every clip needs a start image and a prompt.
- Output is 16:9 only (other shapes are center-cropped), 3 or 5 seconds, 480p (832x480) or 720p (1280x720), 16 fps, no audio. There is no `last_frame`, so loops are made by ping-pong or a short crossfade.
- The API is async: submit, poll, download within 24 hours.
- The key comes from `OPENROUTER_API_KEY` in `.env`, never from the code.
- Every run shows its cost and wall time. Batches ask above $5 and stop at $20.
- Use only images, art, audio and products you own or have rights to. Get consent before animating anyone's face.
