# Event booth

Guest photos to 3 s loops on a big screen, with every guest present and opted in.

Tier B, prompt only. Reference repo: [mischief-swarm](https://github.com/ZakKrevitt/mischief-swarm) (one photo, a set of motion prompts, a grid that fills in as clips arrive).

## Copy for AI

```text
Build an event booth in this project using tbc/mischief-1 on OpenRouter: a guest takes a photo
at a kiosk, picks one of a few motion styles, and a 3 s loop of their photo appears on a big
screen wall a few seconds later.
Use https://github.com/ZakKrevitt/mischief-swarm as the reference implementation, especially
src/mischief.ts (copy it in as-is), src/app/swarm.ts and AGENTS.md.
Consent first: the kiosk shows what happens to the photo (sent to OpenRouter and its video
provider, shown on the wall, deleted after the event) and needs a tap to agree before the
camera opens. Only the person in front of the kiosk can be photographed; no uploads from a
camera roll. Give each guest a code to remove their loop from the wall at any time.
Framing: capture the camera at 16:9 landscape (mischief center-crops anything else), with an
on-screen guide that keeps faces in the middle.
Prompts: 4 to 6 friendly styles chosen by the operator (wave and smile, confetti falls, slow
orbit, wind in the hair). Keep motion small around faces.
Wall: a grid of loops (ping-pong, since mischief has no last_frame) that adds each new one as
it lands, with a placeholder while it renders (about 20 s).
Operator page: session spend, a hard cap set before the event (default $20), clips in flight
(at most 3), and a pause button. Use createBudget and createBatchGuard from src/mischief.ts: create the budget with
hardStopUsd set to the operator's cap (approve() alone is not a limit), call approve(cap) once
so reserve() does not stop at the $5 confirm line, pass that approval to every reserve(), and
persist spend to disk so a server restart mid-event does not reset it.
Storage: keep photos and clips only for the event, then delete them; never keep the signed
OpenRouter URLs.
mischief limits: image to video only, every clip needs a start image AND a prompt. 16:9 only,
3 or 5 s, 480p (832x480) or 720p (1280x720), 16 fps, no audio, seed not repeatable.
The API is async: POST /api/v1/videos, poll the polling_url until completed, then download
/api/v1/videos/{id}/content?index=0. Read the key from OPENROUTER_API_KEY in .env, server side
only. Show the cost and wall time of every clip. Never retry a submit automatically: each
submit is a paid generation.
```

## Cost of a typical run

300 guests at 3 s 480p: $4.50.

## Watch out

- Real faces: get consent, follow the venue's rules, and check the provider's terms for images of people.
- Faces can drift in a clip. Keep motion small, and let guests skip the wall if they do not like theirs.
- Plan for the network: a booth on venue wifi needs a queue that survives a dropped connection (store job ids, resume polls).
