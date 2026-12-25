---
name: cinematic-film
description: Makes a short cinematic film out of pictures, a voice and words, like a launch video or a mini documentary, with face match cuts, highlighted headlines, pictures inside big numbers, counters, old-film looks and low trailer sounds, all timed to the narration. No filming and no editing app. Runs on the user's own computer (Windows, Mac or Linux), vertical, wide or square. Use it whenever someone wants a cinematic video, launch film, trailer, brand or company story, history or explainer film, documentary-style reel, or says "make a video like this about ...", "turn this script into a film" or "can Claude make a video", even if they never say "skill". Not for editing a clip of someone talking to camera, long videos or AI-generated video clips.
---

# Cinematic film

Turn an idea or a script into a finished 15 to 60 second film. You write or tidy the script, find the pictures and plan the scenes. The scripts do the voice timing, the motion, the sound and the rendering.

People who use this are often not technical. Do the work for them, keep messages short, and never ask them to write code or JSON.

## How it works

Scripts in `scripts/`, run with Node. The engine and all jobs live in `~/.cinematic-film/`, so they survive between chats.

| Step | Command | What you get |
|---|---|---|
| Install (once) | `node scripts/setup.mjs` | Engine and browser, about 1.3 GB, 1 to 10 minutes |
| Voice from a recording | `node scripts/voice.mjs <job> --file "<recording>"` | Narration and the time of every word |
| Voice made by AI | `node scripts/voice.mjs <job> --say script.txt` | The same, with a free AI voice (English) |
| No voice | `node scripts/voice.mjs <job> --silent 20` | An empty 20 second track |
| Find pictures | `node scripts/pictures.mjs <job> find "<words>"` | `find.jpg`, a sheet of free pictures, and their ids |
| Save a picture | `node scripts/pictures.mjs <job> get <id> <short-name>` | `<short-name>.jpg`, and its credit in `CREDITS.txt` |
| Find the eyes | `node scripts/pictures.mjs <job> grid <picture.jpg>` | `grid.jpg`, the picture with a measuring grid |
| Check the plan | `node scripts/render.mjs <job> check` | Scene list with times, clear errors and notes |
| Look at frames | `node scripts/render.mjs <job> stills` | `stills.jpg`, a sheet of the whole film |
| Look closer | `node scripts/render.mjs <job> stills 4.2,7.5` | `stills-custom.jpg`, large pictures of those moments |
| Make the film | `node scripts/render.mjs <job> final` | The finished MP4 (`draft` is a fast half-size version) |

Use the full path to this skill's folder in the commands. Run setup and final in the background: a final render takes about 2 to 4 seconds per second of film. If `node -v` fails or is below 20, ask the person to install Node from https://nodejs.org (the big LTS button).

This needs their own computer. In a chat without access to their files, say so and ask them to open the Code tab in the Claude app with Local selected.

## Steps

### 1. Agree on the story

You need the subject and the shape (vertical for Reels, Shorts and TikTok, wide for YouTube and websites). Ask for what is missing, at most two short questions. Useful things they may have: a script, a voice recording, photos, clips, a logo, a colour, music they may use.

Read `references/style.md` before writing. Write 8 to 14 short lines, about two spoken words per second of film, and show the script before going on. Everything after it is timed to these words, so changes are cheap now and expensive later.

Every fact, number, date, quote and headline has to be true. Look it up or ask. A made-up headline looks exactly like a real one in this style, so never write one.

### 2. Make the voice

Their own recording is best: a quiet room, close to the phone, with a real pause between lines. The AI voice is a good second choice; say in the end that it is AI. In the script file, one sentence per line; an empty line makes a longer pause. Voices that suit this: `am_michael` (default), `am_fenrir`, `af_heart`, `bm_george`, `bf_emma`, with `--voice`. For other languages use a recording and `--lang` (two-letter code).

Read the transcript. Fix misheard names and numbers in `words.json` (change only the `w` text, never the times).

### 3. Collect the pictures

Plan the scenes roughly first, then collect one strong picture for each. Their own pictures go first: copy them into the job folder. For the rest use `pictures.mjs`. Look at `find.jpg` before choosing, and look at every saved picture at full size:

- Watermarks and stock-site logos mean the picture isn't really free. Drop it.
- Check that it shows what the title claims. Search results are often mislabelled.
- Prefer at least 1,000 pixels on the short side.
- `CREDITS.txt` holds what the source says about the licence. Open the page for anything that matters.

Never put real people next to words they didn't say or views they don't hold.

### 4. Plan the scenes

Read `references/film-file.md` for the format. Write `film.json` in the job folder. Run `check` until there are no errors and the notes make sense.

### 5. Look, fix

Run `stills` and look at the sheet yourself: eyes in the same place in the face cuts, text readable and not over a face, nothing cut off, no two scenes in a row that look the same, spelling. Use the closer look on anything you doubt. Fix and look again. Show the person `stills.jpg` before the final render if they want a say.

### 6. Render and hand over

Run `final` and copy the MP4 to where they want it. Say in plain words what you made, which parts are AI, which facts you checked and where, and give them the credits from `CREDITS.txt` to paste into the caption. You checked frames, not the film in real time, so ask them to watch it once with sound before posting.

## When something goes wrong

Read `references/troubleshooting.md`. The scripts stop with a plain error message that says what to change.

## Honest limits

- It animates pictures, words and short clips. It doesn't generate new footage.
- It doesn't write music. Without a music file the film has low hits and a quiet drone.
- Pictures of people need eye positions you read off a grid. That takes a minute each.
