# Motion comic

Comic panels animated one by one, then played in reading order with the lettering laid back on top.

Tier B, prompt only. Reference repo: [mischief-atlas](https://github.com/ZakKrevitt/mischief-atlas) (many short prompts on images, a static page that shows each clip with its prompt).

## Copy for AI

```text
Build a motion comic maker in this project using tbc/mischief-1 on OpenRouter: the user gives
a comic page or a set of panels, each panel becomes a short clip, and a static HTML reader
plays them in order with click or swipe to advance.
Use https://github.com/ZakKrevitt/mischief-atlas as the reference implementation, especially
src/mischief.ts (copy it in as-is), src/app/atlas.ts and AGENTS.md.
Steps: split a page into panels (let the user draw or adjust boxes; offer an automatic guess
from gutters). For each panel, ask the user for the text in it, then make a clean copy with
the speech balloons and captions removed (an image model edit, or let the user upload clean
art), because a video model warps lettering. Pad each panel to 16:9 (mischief center-crops
other shapes) and animate it with a short prompt for that panel (default: a gentle push in plus
one small action). In the reader, show the clip at the panel's own shape and draw the balloons
and captions as HTML on top, appearing after a short delay.
Default 3 s at 480p. Run at most 3 clips at once; estimate the batch, confirm above $5, stop
hard at $20. Save each job id as soon as it is submitted, so a rerun polls instead of paying.
mischief limits: image to video only, every clip needs a start image AND a prompt. 16:9 only,
3 or 5 s, 480p (832x480) or 720p (1280x720), 16 fps, no audio, seed not repeatable.
The API is async: POST /api/v1/videos, poll the polling_url until completed, then download
/api/v1/videos/{id}/content?index=0 within 24 hours. Read the key from OPENROUTER_API_KEY in
.env and never hardcode it. Show the cost and wall time of every clip and the total. Never
retry a submit automatically: each submit is a paid generation.
```

## Start frame idea

"Ligne claire European sci-fi comic panel, fine black ink linework, flat colour, bleached cream megastructures and terracotta cloth, clean cerulean sky. Wide 16:9. Two ecovillage robots carry a solar panel across a rope bridge between orchard terraces, a goat watching from the far side."

## Cost of a typical run

A 6-panel page at 3 s 480p: $0.09.

## Watch out

- Tall or very wide panels lose a lot when padded to 16:9. Split them, or accept a small clip inside the panel.
- Use only comics the user made or has rights to.
