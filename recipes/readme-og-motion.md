# README and OG motion

A build step that turns a post's hero image or a repo screenshot into a 3 s loop for READMEs and link previews.

Tier B, prompt only. Reference repo: [mischief-template](https://github.com/ZakKrevitt/mischief-template) (the client and the test-run script are the whole pattern).

## Copy for AI

```text
Add a build step to this project that turns hero images into short motion loops, using
tbc/mischief-1 on OpenRouter. Use https://github.com/ZakKrevitt/mischief-template as the
reference implementation, especially src/mischief.ts (copy it in as-is) and AGENTS.md.
Input: the hero image named in each post's front matter (or a list of images in a config
file) and an optional motion prompt per image, with a gentle default such as "subtle slow
push in, soft light shifts". Pad non-16:9 images to 16:9 first (mischief center-crops
anything else). Make a 3 s 480p clip, turn it into a seamless loop by ping-pong or a 0.5 s
crossfade (mischief has no last_frame), and write an MP4 and a GIF under 5 MB with ffmpeg.
Cache by a hash of the image bytes, prompt and settings, and commit the cache file, so a
rebuild never pays twice and CI never generates unless an image changed. Fail the build
step softly: if there is no key, keep the still.
Wire the outputs up honestly: the GIF goes in the README or post body. For link previews,
keep og:image as the still, and add og:video only where the target platform plays it; check
each platform you care about and list in a comment which ones showed motion.
mischief limits: image to video only, every clip needs a start image AND a prompt. 16:9 only,
3 or 5 s, 480p (832x480) or 720p (1280x720), 16 fps, no audio, seed not repeatable.
The API is async: POST /api/v1/videos, poll the polling_url until completed, then download
/api/v1/videos/{id}/content?index=0 within 24 hours. Read the key from OPENROUTER_API_KEY
in .env (or a CI secret), never hardcode it. Print the cost and wall time of each clip.
Never retry a submit automatically: each submit is a paid generation.
```

## Cost of a typical run

$0.015 per image at 3 s 480p. A blog with 40 posts: $0.60 once, then only new posts.

## Watch out

- Most link-preview crawlers show only the still. Treat motion in previews as a bonus.
- Screenshots with small text warp when animated. Use a prompt that moves the camera, not the content, or leave text-heavy images still.
