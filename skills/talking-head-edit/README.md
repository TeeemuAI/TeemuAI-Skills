# Talking head edit

A Claude skill that turns a clip of you talking into a finished vertical reel: big words behind your head, cards at your shoulders, one spoken word at a time, smooth camera pulls.

## What you need

- The Claude desktop app with a plan that includes the Code tab
- Node, free, from https://nodejs.org (the big LTS button)
- About 1.5 GB of free space
- Windows, Mac or Linux. It was tested on Windows 11 only.

## Set it up (once)

1. Download [talking-head-edit.zip](https://github.com/TeeemuAI/TeemuAI-Skills/raw/main/downloads/talking-head-edit.zip).
2. In the Claude app, open **Plugins**, click **Add**, then **Upload plugin**, and choose the ZIP file. If you see **Customize** instead: **Skills**, **+**, **Create skill**, **Upload a skill**.
3. Open the **Code** tab and check that it runs on **Local**.
4. Type: *Set up the talking head edit skill.* It downloads what it needs. This takes a few minutes.

## Make a video

Type something like: *Edit this video with the talking head skill:* and drop your clip in.

Claude shows you pictures of the edit first, then makes the video. Everything runs on your own computer; your clip isn't uploaded to a video service. Claude does see the words you say and still pictures from the video.

## Filming tips

- Vertical, eyes on the lens, light on your face
- Leave space above your head: that's where the big words go
- A plain or distant background, nothing sticking up behind your head
- One idea, under 45 seconds, and end with what people should do

## Good to know

- Only use photos, music and clips you're allowed to use.
- It uses free tools with their own licences. The main one, Remotion, is free for individuals and companies of up to three people; larger companies need a licence (https://remotion.dev/license). The person cut-out uses Robust Video Matting (GPL-3.0), and the speech recognition uses OpenAI's Whisper (MIT).
