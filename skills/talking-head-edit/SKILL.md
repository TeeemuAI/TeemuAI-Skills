---
name: talking-head-edit
description: Edits a video of a person talking to camera into a scroll-stopping vertical reel, with a big slanted word behind the head, picture cards at the shoulders, one spoken word at a time on the chest and smooth camera pulls, all timed to what is said. Runs on the user's own computer (Windows, Mac or Linux) with no editing app and no paid tools. Use it whenever someone has a clip of themselves or someone else talking and wants it edited, captioned, made into a Reel, Short or TikTok, or made to "look like" a viral creator video, and also when they say "edit my video", "add text behind me", "make my talking video more engaging" or want a split-screen reaction with footage behind them, even if they never say the word "skill". Not for house tours without a speaker, slideshows or AI-generated video.
---

# Talking head edit

Turn a plain clip of someone talking into a finished vertical reel. The person films, you plan the edit, the scripts do the cut-out, the timing and the rendering.

People who use this are often not technical. Do the work for them, keep messages short, and never ask them to write code or JSON.

## How it works

Four scripts in `scripts/`, run with Node. The engine and all jobs live in `~/.talking-head-edit/`, so they survive between chats.

| Step | Command | What you get |
|---|---|---|
| Install (once) | `node scripts/setup.mjs` | Engine, models and browser, about 1.3 GB, 1 to 10 minutes |
| Prepare a clip | `node scripts/prep.mjs "<clip>" <job>` | Cut-out, word timings, `cutout-check.jpg` |
| Check the plan | `node scripts/render.mjs <job> check` | Clear errors if a word doesn't match |
| Look at frames | `node scripts/render.mjs <job> stills` | `stills.jpg`, a sheet of the whole video |
| Look closer | `node scripts/render.mjs <job> stills 4.2,7.5` | `stills-custom.jpg`, large pictures of up to four moments |
| Make the video | `node scripts/render.mjs <job> final` | The finished MP4 (`draft` is a fast half-size version) |

Use the full path to this skill's folder in the commands. Run setup, prep and final in the background: prep takes about 4 seconds per second of video with a graphics card and about 15 without, and final about 2. Tell the person roughly how long it takes.

If `node -v` fails or is below 20, ask the person to install Node from https://nodejs.org (the big LTS button), then start again.

This needs their own computer. In a chat without access to their files, say so and ask them to open the Code tab in the Claude app with Local selected.

## Steps

### 1. Get the clip and the point of the video

You need the clip. If it is missing, ask for it. Then look at the transcript before asking anything else: most answers are already in it. Ask at most two short questions, and only when you can't work it out:

- Any photos to show at the shoulders (products, places, results)? The edit works without them.
- Brand colours? Otherwise use the default yellow and pink. With one brand colour, use it for `main` and set `second` to the same or to white.

If they haven't filmed yet, give them these tips: vertical phone, chest up or further back, eyes on the lens, a hand's width or more of space above the head (that's where the big words go), light on the face, background a metre or two behind with nothing sticking up right behind the head, one idea, under 45 seconds.

### 2. Prepare it

Run `prep.mjs`. Use a short job name such as `lamp-test`. Options: `--from 3 --to 34` to use part of a clip, `--lang pl` for another language (two-letter code), `--x 0.6` to move the crop on a horizontal clip, `--cpu` if the graphics card causes trouble.

Then look at `cutout-check.jpg`. Pink should show cleanly around the person, and the big pictures at the bottom show the head up close. Small wobbles are fine. Something from the background stuck to the hair, or a missing chunk, comes from the footage: tell them, and suggest a plainer background or more light next time. It's usually still worth finishing, because on the real background it hardly shows. A table edge in the cut-out only matters with `soft` or `behind`.

Read the transcript for misheard words, especially names, numbers and brands. Fix them in `words.json` (change only the `w` text, never the times) and mention what you changed. If you're guessing from context, say which second they should listen to.

### 3. Plan the edit

Read `references/style.md` for what makes this look work, and `references/edit-file.md` for the file format. Then write `edit.json` in the job folder.

In short: pick the 3 to 6 words that carry the message, put one behind the head each time, and leave the lines between them to the small captions. A viewer with the sound off should understand the point from the big words alone. If the clip has no call to action, end on the result and mention that adding one line on camera would help.

Only put words on screen that the person says, or facts they gave you. A price, a result or a client name you made up can get them in real trouble.

### 4. Check, look, fix

Run `check`, then `stills`, and look at the sheet yourself. Look for: a big word that is hard to read because the head hides too much of it, two things in the same place, a stretch that feels empty, spelling. Use the closer look on anything you doubt. Fix `edit.json` and look again. This takes a minute and saves a full render.

Show the person `stills.jpg` before the final render if they want a say in it. Changes at this point are cheap.

### 5. Render and hand over

Run `final`. Give them the file and say in plain words what you did, what you corrected in the transcript, and that they should watch it once with sound before posting. You checked frames, not the video in real time, so say so.

Copy the MP4 next to their original clip unless they asked for another place.

## Footage behind the speaker (reactions)

For "react to this video" or "show the clip behind me", use `behind` in the edit file. The footage is sharp in a split screen while they point at it, and blurred behind them while they talk. See "Footage behind you" in `references/edit-file.md`.

The footage has to be theirs, free to use, or a short piece they comment on. If it's someone else's, add the creator's handle as `credit` and suggest asking for permission. Fair use depends on the case, so don't promise it.

## When something goes wrong

Read `references/troubleshooting.md`. The scripts stop with a plain error message that says what to change.

## Honest limits

- The look is fixed on purpose: that's why it stays tidy. Colours, font, slant, camera and content can change; other styles need another tool.
- It doesn't cut out mistakes or pauses. If the clip has retakes, use `--from` and `--to`, or ask them to trim it first.
- Without a graphics card on Windows, or on a Mac, the cut-out takes roughly half a second per frame: about 7 minutes for 30 seconds of video.
