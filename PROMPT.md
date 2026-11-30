# Copy for AI

Paste this into your coding agent.

```text
Add image-to-video generation to this project using tbc/mischief-1 on OpenRouter.
Use https://github.com/ZakKrevitt/mischief-template as the reference implementation,
especially src/mischief.ts (copy it in as-is) and AGENTS.md (the API facts and limits).
mischief is image to video only: it needs one start image (first frame), is 16:9 only,
and returns 3 or 5 second clips at 480p or 720p with no audio.
The API is async: POST /api/v1/videos, poll the returned polling_url until status is
completed, then download /api/v1/videos/{id}/content?index=0.
Read the key from OPENROUTER_API_KEY in .env and never hardcode it.
Show the cost and wall time of each run (usage.cost on the completed job).
Never retry a submit automatically: each submit is a paid generation.
```
